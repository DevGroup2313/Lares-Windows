# LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. See LICENCE.txt.
#
# Lares for Mac and Windows: a hardware key, for the one who has chosen to use
# one (from 0.14). It is never needed: without it Lares works as it did.
#
# What the key does: it holds one half of a pair of keys (ECDH on P-256) that
# was made inside it and cannot leave it. Lares keeps the open half. To open a
# space, Lares gives the key a fresh open half, and the key, once its PIN is
# given (and it is touched, if it asks for that), answers with a value that
# only it can work out. The page makes that value and the stretched passkey
# into one key; neither opens anything alone.
#
# What it speaks: the smart card part of a YubiKey 5 (PIV, NIST SP 800-73),
# slot 9d, "Key Management", through the computer's own smart card service
# (PC/SC: winscard.dll on Windows, PCSC.framework on a Mac). Nothing is
# installed, and no other library is used. The commands beyond the standard
# (GET METADATA, GET VERSION, GET SERIAL) are Yubico's, as its documents and
# its own library, yubikit, give them.
#
# What it never does: it makes no key, changes nothing on a hardware key, and
# keeps no PIN and no answer. A PIN is given to the hardware key once each
# time, never tried again by itself; the hardware key counts wrong ones.
import base64
import ctypes
import hmac
import os
import sys
import threading
import time

NAMES = "yubico yubikey"                       # what a YubiKey's reader is called on every system
PIV = bytes.fromhex("a000000308000010000100")  # the PIV application, in full
SLOT, P256 = 0x9D, 0x11
MADE_INSIDE = 1
PIN_NEVER, TOUCH_NEVER = 1, 1

# PC/SC's own numbers, the same on every system
SCOPE_USER, SHARED, T0, T1, LEAVE, RESET = 0, 2, 1, 2, 0, 1
E_TIMEOUT, E_NO_READERS, E_SHARING = 0x8010000A, 0x8010002E, 0x8010000B
E_NO_CARD, W_REMOVED, W_RESET = 0x8010000C, 0x80100069, 0x80100068
W_UNPOWERED, W_MUTE, E_READER_GONE, E_UNKNOWN_READER = 0x80100067, 0x80100066, 0x80100017, 0x80100009
STATE_UNKNOWN, STATE_UNAVAILABLE, STATE_EMPTY, STATE_PRESENT, STATE_MUTE = 0x4, 0x8, 0x10, 0x20, 0x200


class Why(Exception):
    """A reason the page can put into words: one short code, and what goes with it. Never a PIN, never an answer."""

    def __init__(self, code, **more):
        Exception.__init__(self, code)
        self.code, self.more = code, more


class Pcsc:
    """The computer's own smart card service, by the few of its functions Lares needs."""

    def __init__(self):
        if sys.platform == "darwin":
            lib = ctypes.CDLL("/System/Library/Frameworks/PCSC.framework/PCSC")
            LONG, DWORD, CTX, CARD, atr, tail = ctypes.c_int32, ctypes.c_uint32, ctypes.c_int32, ctypes.c_int32, 33, ""
        elif os.name == "nt":
            # 0x800: from the system's own folder and nowhere else
            lib = ctypes.WinDLL("winscard.dll", winmode=0x800)
            LONG, DWORD, CTX, CARD, atr, tail = ctypes.c_long, ctypes.c_uint32, ctypes.c_size_t, ctypes.c_size_t, 36, "A"
        else:
            lib = ctypes.CDLL("libpcsclite.so.1")
            LONG, DWORD, CTX, CARD, atr, tail = ctypes.c_long, ctypes.c_ulong, ctypes.c_long, ctypes.c_long, 33, ""
        self.DWORD, self.CTX, self.CARD = DWORD, CTX, CARD

        class State(ctypes.Structure):
            if sys.platform == "darwin":
                _pack_ = 1          # as Apple's own header has it (tests/card_layout.py reads it again on a Mac)
            _fields_ = [("szReader", ctypes.c_char_p), ("pvUserData", ctypes.c_void_p), ("dwCurrentState", DWORD),
                        ("dwEventState", DWORD), ("cbAtr", DWORD), ("rgbAtr", ctypes.c_ubyte * atr)]

        class Pci(ctypes.Structure):
            _fields_ = [("dwProtocol", DWORD), ("cbPciLength", DWORD)]

        self.State, self.Pci = State, Pci
        P = ctypes.POINTER

        def fn(name, *args):
            f = getattr(lib, name)
            f.restype, f.argtypes = LONG, list(args)
            return lambda *a: f(*a) & 0xFFFFFFFF

        self.establish = fn("SCardEstablishContext", DWORD, ctypes.c_void_p, ctypes.c_void_p, P(CTX))
        self.release = fn("SCardReleaseContext", CTX)
        self.list = fn("SCardListReaders" + tail, CTX, ctypes.c_char_p, ctypes.c_char_p, P(DWORD))
        self.connect = fn("SCardConnect" + tail, CTX, ctypes.c_char_p, DWORD, DWORD, P(CARD), P(DWORD))
        self.disconnect = fn("SCardDisconnect", CARD, DWORD)
        self.begin = fn("SCardBeginTransaction", CARD)
        self.end = fn("SCardEndTransaction", CARD, DWORD)
        self.transmit = fn("SCardTransmit", CARD, P(Pci), ctypes.c_char_p, DWORD, ctypes.c_void_p, ctypes.c_char_p, P(DWORD))
        self.change = fn("SCardGetStatusChange" + tail, CTX, DWORD, P(State), DWORD)


_LIB = None


def pcsc():
    global _LIB
    if _LIB is None:
        try:
            _LIB = Pcsc()
        except Exception:
            raise Why("service")
    return _LIB


class Context:
    """One conversation with the smart card service, closed whatever happens."""

    def __enter__(self):
        self.p = pcsc()
        self.h = self.p.CTX()
        rv = self.p.establish(SCOPE_USER, None, None, ctypes.byref(self.h))
        if rv:
            # Windows starts the service with the first reader, and stops it with the last: no reader has been in
            raise Why("none" if os.name == "nt" and rv in (0x8010001D, 0x8010001E) else "service")
        return self

    def __exit__(self, *a):
        self.p.release(self.h)

    def readers(self):
        n = self.p.DWORD(0)
        rv = self.p.list(self.h, None, None, ctypes.byref(n))
        if rv == E_NO_READERS or (not rv and not n.value):
            return []
        if rv:
            raise Why("service")
        buf = ctypes.create_string_buffer(int(n.value))
        rv = self.p.list(self.h, None, buf, ctypes.byref(n))
        if rv == E_NO_READERS:
            return []
        if rv:
            raise Why("service")
        return [r for r in buf.raw[:int(n.value)].split(b"\0") if r]

    def keys(self):
        return [r for r in self.readers() if NAMES in r.decode("utf-8", "replace").lower()]

    def state(self, reader, known=0, wait=0):
        s = self.p.State()
        s.szReader, s.pvUserData, s.dwCurrentState, s.dwEventState, s.cbAtr = reader, None, known, 0, 0
        rv = self.p.change(self.h, wait, ctypes.byref(s), 1)
        return rv, int(s.dwEventState)


def tlv(data):
    """The parts of a card's answer, by their marks: {tag: value}."""
    out, i, n = {}, 0, len(data)
    while i < n:
        tag = data[i]
        i += 1
        if tag & 0x1F == 0x1F:
            tag = tag << 8 | data[i]
            i += 1
        ln = data[i]
        i += 1
        if ln > 0x80:
            k = ln & 0x7F
            ln = int.from_bytes(data[i:i + k], "big")
            i += k
        if i + ln > n:
            raise ValueError("cut short")
        out[tag] = data[i:i + ln]
        i += ln
    return out


class Card:
    """A hardware key in this computer, held for as long as it is needed and no longer."""

    def __init__(self, ctx, reader):
        self.ctx, self.p, self.reader, self.secret = ctx, ctx.p, reader, False
        self.h, self.proto = self.p.CARD(), self.p.DWORD(0)

    def __enter__(self):
        for turn in range(6):
            rv = self.p.connect(self.ctx.h, self.reader, SHARED, T0 | T1, ctypes.byref(self.h), ctypes.byref(self.proto))
            if not rv:
                rv = self.p.begin(self.h)
                if not rv:
                    break
                self.p.disconnect(self.h, LEAVE)
            if rv not in (E_SHARING, W_RESET, W_UNPOWERED, W_MUTE):
                break
            time.sleep(0.25)            # another program had it for a moment, or has just started it again
        if rv in (E_NO_CARD, W_REMOVED, E_READER_GONE, E_UNKNOWN_READER):
            raise Why("none")
        self._see(rv)
        try:
            code, _ = self.send(0x00, 0xA4, 0x04, 0x00, PIV)
            if code != 0x9000:
                raise Why("nopiv")
        except BaseException:
            self.p.end(self.h, LEAVE)
            self.p.disconnect(self.h, LEAVE)
            raise
        return self

    def __exit__(self, *a):
        # after a PIN the key is started again, so that no other program finds it open
        how = RESET if self.secret else LEAVE
        self.p.end(self.h, how)
        self.p.disconnect(self.h, how)

    @staticmethod
    def _see(rv):
        if not rv:
            return
        if rv == E_SHARING:
            raise Why("busy")
        if rv in (E_NO_CARD, W_REMOVED, E_READER_GONE, E_UNKNOWN_READER):
            raise Why("gone")
        raise Why("service", rv="%08X" % rv)

    def send(self, cla, ins, p1, p2, data=b""):
        """One command, and its whole answer: (status, data)."""
        cmd = bytes([cla, ins, p1, p2]) + (bytes([len(data)]) + bytes(data) if data else b"") + b"\0"
        out = b""
        while True:
            pci = self.p.Pci(self.proto.value, ctypes.sizeof(self.p.Pci))
            buf, n = ctypes.create_string_buffer(600), self.p.DWORD(600)
            self._see(self.p.transmit(self.h, ctypes.byref(pci), cmd, len(cmd), None, buf, ctypes.byref(n)))
            got = buf.raw[:int(n.value)]
            ctypes.memset(buf, 0, 600)
            if len(got) < 2:
                raise Why("service")
            out += got[:-2]
            sw = got[-2] << 8 | got[-1]
            if sw >> 8 != 0x61:
                return sw, out
            cmd = bytes([0x00, 0xC0, 0x00, 0x00, got[-1]])

    def about(self):
        """What the key says of itself: its version and number, its slot 9d, and its PIN. Nothing here needs the PIN."""
        r = {"version": "", "serial": 0, "slot": "", "p": "", "inside": False, "pinask": 0, "touch": 0, "pindefault": False, "left": None}
        sw, v = self.send(0x00, 0xFD, 0, 0)
        if sw != 0x9000 or len(v) != 3:
            raise Why("nopiv")
        r["version"] = "%d.%d.%d" % tuple(v)
        if tuple(v) < (5, 3, 0):
            r["slot"] = "old"
            return r
        sw, v = self.send(0x00, 0xF8, 0, 0)
        if sw == 0x9000 and len(v) == 4:
            r["serial"] = int.from_bytes(v, "big")
        sw, v = self.send(0x00, 0xF7, 0, SLOT)
        if sw != 0x9000:
            r["slot"] = "empty"
            return r
        try:
            m = tlv(v)
            r["slot"] = "right" if m[1] == bytes([P256]) else "kind"
            r["pinask"], r["touch"] = m[2][0], m[2][1]
            r["inside"] = m[3] == bytes([MADE_INSIDE])
            if r["slot"] == "right":
                pt = tlv(m[4])[0x86]
                if len(pt) != 65 or pt[0] != 4:
                    raise ValueError("point")
                r["p"] = base64.b64encode(pt).decode("ascii")
        except (KeyError, IndexError, ValueError):
            r["slot"] = "kind"
        sw, v = self.send(0x00, 0xF7, 0, 0x80)
        if sw == 0x9000:
            try:
                m = tlv(v)
                r["pindefault"] = m[5] != b"\0"
                r["left"] = m[6][1]
            except (KeyError, IndexError, ValueError):
                pass
        return r

    def open(self, pin):
        """The PIN, given once."""
        try:
            raw = bytearray(pin.encode("ascii"))
        except UnicodeError:
            raise Why("pinform")
        if not 6 <= len(raw) <= 8:
            raise Why("pinform")
        raw += b"\xff" * (8 - len(raw))
        self.secret = True
        try:
            sw, _ = self.send(0x00, 0x20, 0x00, 0x80, raw)
        finally:
            for i in range(len(raw)):
                raw[i] = 0
        if sw == 0x9000:
            return
        if sw == 0x6983 or sw == 0x63C0:
            raise Why("blocked")
        if sw & 0xFFF0 == 0x63C0:
            raise Why("pin", left=sw & 0xF)
        raise Why("answer", sw="%04X" % sw)

    def agree(self, point, touch):
        """What the key's own half and a fresh open half (65 bytes) make together: 32 bytes."""
        if len(point) != 65 or point[0] != 4:
            raise Why("answer", sw="point")
        body = b"\x82\x00\x85\x41" + point
        t0 = time.time()
        sw, v = self.send(0x00, 0x87, P256, SLOT, b"\x7c" + bytes([len(body)]) + body)
        if sw == 0x6982 and (touch or time.time() - t0 > 5):
            raise Why("touch")
        if sw != 0x9000:
            raise Why("answer", sw="%04X" % sw)
        try:
            z = tlv(tlv(v)[0x7C])[0x82]
        except (KeyError, IndexError, ValueError):
            raise Why("answer", sw="shape")
        if len(z) != 32:
            raise Why("answer", sw="length")
        return z


class Keys:
    """What the page may ask for, one thing at a time. tell(name) lets the page know what happens meanwhile."""

    def __init__(self, tell=None):
        self.tell, self.lock, self.turn = tell or (lambda *a: None), threading.Lock(), 0

    def ask(self, op, arg=None):
        """An answer the page can read, whatever happens: {...} or {"why": code}."""
        f = {"look": self._look, "agree": self._agree, "watch": self._watch, "rest": self._rest}.get(op)
        if f is None:
            return {"why": "ask"}
        try:
            with self.lock:
                return f(arg if isinstance(arg, dict) else {})
        except Why as e:
            return dict(e.more, why=e.code)
        except Exception as e:
            return {"why": "odd", "kind": type(e).__name__}

    # the hardware keys in this computer, and what each says of itself
    def _look(self, arg):
        out, bad = [], None
        with Context() as c:
            for reader in c.keys():
                try:
                    with Card(c, reader) as card:
                        out.append(card.about())
                except Why as e:
                    bad = self._most(bad, e)
        if not out:
            raise bad or Why("none")
        return {"keys": out}

    # the answer of whichever of the person's keys is in: arg = {"pin": "...", "keys": [{"p": its open half, "e": the fresh open half}]}
    def _agree(self, arg):
        want = {str(k.get("p")): str(k.get("e")) for k in arg.get("keys") or [] if isinstance(k, dict)}
        pin, bad, other = arg.get("pin"), None, False
        if not isinstance(pin, str) or not want:
            raise Why("ask")
        with Context() as c:
            for reader in c.keys():
                try:
                    with Card(c, reader) as card:
                        a = card.about()
                        mine = [p for p in want if a["p"] and hmac.compare_digest(p.encode(), a["p"].encode())]
                        if not mine:
                            other = True
                            continue
                        if a["left"] == 0:
                            raise Why("blocked")
                        card.open(pin)
                        if a["touch"] > TOUCH_NEVER:
                            self.tell("touch")
                        z = card.agree(base64.b64decode(want[mine[0]], validate=True), a["touch"] > TOUCH_NEVER)
                        return {"p": mine[0], "z": base64.b64encode(z).decode("ascii")}
                except Why as e:
                    if e.code not in ("none", "nopiv", "gone", "busy", "service"):
                        raise
                    bad = self._most(bad, e)
        if other and (bad is None or bad.code == "none"):
            raise Why("other")
        raise bad or Why("none")

    # of two reasons, the one that says more: an empty reader says nothing of the key in another
    @staticmethod
    def _most(one, two):
        return two if one is None or one.code == "none" else one

    # from now on, say when this key is taken out: arg = {"p": its open half}
    def _watch(self, arg):
        self.turn += 1
        turn, reader = self.turn, None
        with Context() as c:
            for r in c.keys():
                try:
                    with Card(c, r) as card:
                        if card.about()["p"] == arg.get("p"):
                            reader = r
                            break
                except Why:
                    continue
        if reader is None:
            raise Why("none")
        threading.Thread(target=self._guard, args=(turn, reader), daemon=True).start()
        return {"here": True}

    def _rest(self, arg):
        self.rest()
        return {"rest": True}

    def rest(self):
        """Nothing is watched from now on. It never waits for a key."""
        self.turn += 1

    def _guard(self, turn, reader):
        gone, odd = False, 0
        while turn == self.turn and not gone:
            try:
                with Context() as c:
                    rv, now = c.state(reader)
                    if rv == E_TIMEOUT:
                        raise Why("service")
                    gone = bool(rv) or not self._in(now)
                    while turn == self.turn and not gone:
                        rv, new = c.state(reader, now & ~0x2, 1000)
                        if rv == E_TIMEOUT:
                            odd = 0
                            gone = reader not in c.readers()   # should the service miss the moment
                        elif rv:
                            raise Why("service")
                        else:
                            gone, now = not self._in(new), new
            except Why:
                # the service itself went (Windows stops it with the last reader): looked at again before anything is said
                odd += 1
                gone = odd > 2
                time.sleep(0.4)
        if gone and turn == self.turn:
            self.tell("gone")

    @staticmethod
    def _in(state):
        return bool(state & STATE_PRESENT) and not state & (STATE_UNAVAILABLE | STATE_EMPTY | STATE_UNKNOWN)


def selftest():
    """For the builds: the smart card service is there and answers, with or without a key in."""
    r = {"service": False, "readers": None}
    try:
        with Context() as c:
            r["service"] = True
            r["readers"] = len(c.readers())
    except Why as e:
        r["why"] = e.code
        r["service"] = e.code == "none"
    return r
