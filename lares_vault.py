# LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. See LICENCE.txt.
#
# Lares for Mac and Windows: the computer's own protected store, for the key of
# someone who opens straight away (from 0.15). Until 0.14 that key lay beside
# their records, so a copy of Lares' files was enough to open them.
#
# Two things only are asked of it: to seal a few bytes, and to open them again
# on this computer. What was sealed goes back to the page, which keeps it with
# the person's record; nothing is kept here.
#
#   On a Mac      the security chip (the Secure Enclave), through two small Swift
#                 files (lares_enclave.swift, lares_enclave_door.swift) which the
#                 cloud build makes into liblares_enclave.dylib. Only that Mac's
#                 chip opens what it sealed. Some Macs with an Intel processor
#                 have no such chip: there Lares keeps the key as before, and says so.
#   On Windows    Windows' own data protection (CryptProtectData in crypt32.dll),
#                 which ties what is sealed to the Windows account that sealed it.
#
# The two system libraries are the computer's own; nothing is installed.
import base64
import ctypes
import os
import sys
import threading

MOST = 16384
LIB = "liblares_enclave.dylib"
MARK = b"lares-store 1"          # given to Windows with each sealing, so that it opens only as Lares' own


class Why(Exception):
    """A reason the page can put into words: one short code."""

    def __init__(self, code):
        Exception.__init__(self, code)
        self.code = code


class Chip:
    """A Mac's security chip, by the three functions of lares_enclave_door.swift."""
    kind, hard, what = "enclave", True, "Mac"

    def __init__(self, path):
        lib = ctypes.CDLL(path)
        lib.lares_enclave_works.restype = ctypes.c_int32
        lib.lares_enclave_works.argtypes = []
        for f in (lib.lares_enclave_seal, lib.lares_enclave_open):
            f.restype, f.argtypes = ctypes.c_int32, [ctypes.c_char_p, ctypes.c_int32, ctypes.c_void_p, ctypes.c_int32]
        self.lib = lib
        self.there = lib.lares_enclave_works() == 1

    def _ask(self, f, data, why):
        out = ctypes.create_string_buffer(MOST)
        n = f(data, len(data), out, MOST)
        if n < 0:
            raise Why(why)
        got = out.raw[:n]
        ctypes.memset(out, 0, MOST)
        return got

    def seal(self, data):
        return self._ask(self.lib.lares_enclave_seal, data, "odd")

    def open(self, blob):
        return self._ask(self.lib.lares_enclave_open, blob, "changed")


class Windows:
    """Windows' own data protection, for the account Lares runs in. It never shows a window of its own (UI_FORBIDDEN)."""
    kind, hard, what, there = "windows", None, "computer", True

    def __init__(self):
        from ctypes import wintypes

        class Blob(ctypes.Structure):
            _fields_ = [("cbData", wintypes.DWORD), ("pbData", ctypes.c_void_p)]
        self.Blob = Blob
        # 0x800: from the system's own folder and nowhere else
        crypt, kernel = ctypes.WinDLL("crypt32.dll", winmode=0x800), ctypes.WinDLL("kernel32.dll", winmode=0x800)
        P = ctypes.POINTER(Blob)
        self.protect, self.unprotect, self.free = crypt.CryptProtectData, crypt.CryptUnprotectData, kernel.LocalFree
        self.protect.argtypes = [P, wintypes.LPCWSTR, P, ctypes.c_void_p, ctypes.c_void_p, wintypes.DWORD, P]
        self.unprotect.argtypes = [P, ctypes.c_void_p, P, ctypes.c_void_p, ctypes.c_void_p, wintypes.DWORD, P]
        self.protect.restype = self.unprotect.restype = wintypes.BOOL
        self.free.argtypes, self.free.restype = [ctypes.c_void_p], ctypes.c_void_p

    def _ask(self, f, data, why):
        def blob(b):
            keep = ctypes.create_string_buffer(b, len(b))
            return self.Blob(len(b), ctypes.cast(keep, ctypes.c_void_p)), keep
        (one, _k1), (mark, _k2), out = blob(data), blob(MARK), self.Blob()
        if not f(ctypes.byref(one), None, ctypes.byref(mark), None, None, 0x1, ctypes.byref(out)):
            raise Why(why)
        try:
            got = ctypes.string_at(out.pbData, out.cbData)
            ctypes.memset(out.pbData, 0, out.cbData)
            return got
        finally:
            self.free(out.pbData)

    def seal(self, data):
        return self._ask(self.protect, data, "odd")

    def open(self, blob):
        return self._ask(self.unprotect, blob, "changed")


def find():
    """This computer's store, tried once with bytes of no account; None where there is none Lares can use."""
    try:
        if sys.platform == "darwin":
            path = os.path.join(getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__))), LIB)
            s = Chip(path) if os.path.isfile(path) else None
        else:
            s = Windows() if os.name == "nt" else None
        data = os.urandom(32)
        return s if s and s.there and s.open(s.seal(data)) == data else None
    except Exception:
        return None


class Vault:
    """What the page may ask for, one thing at a time."""

    def __init__(self):
        self.lock, self.looked, self.store = threading.Lock(), False, None

    def ask(self, op, arg=None):
        """An answer the page can read, whatever happens: {...} or {"why": code}."""
        arg = arg if isinstance(arg, dict) else {}
        try:
            with self.lock:
                if not self.looked:
                    self.store, self.looked = find(), True
                s = self.store
                if op == "look":
                    return {"on": True, "kind": s.kind, "hard": s.hard, "by": "none", "what": s.what} if s else {"on": False}
                if op == "forget":
                    return {}       # nothing is kept here to be forgotten
                if s is None:
                    raise Why("off")
                if op == "seal":
                    if arg.get("ask"):
                        raise Why("off")        # a question before opening is asked on telephones and tablets only
                    return {"b": base64.b64encode(s.seal(self._bytes(arg, "d", 4096))).decode("ascii"), "by": "quiet"}
                if op == "open":
                    return {"d": base64.b64encode(s.open(self._bytes(arg, "b", MOST))).decode("ascii")}
                raise Why("odd")
        except Why as e:
            return {"why": e.code}
        except Exception:
            return {"why": "odd"}

    @staticmethod
    def _bytes(arg, name, most):
        t = arg.get(name)
        if not isinstance(t, str) or not 0 < len(t) <= most * 2:
            raise Why("odd")
        try:
            b = base64.b64decode(t, validate=True)
        except ValueError:
            raise Why("odd") from None
        if not 0 < len(b) <= most:
            raise Why("odd")
        return b


def selftest():
    """For the builds: whether this computer has a store, and whether it seals, opens, and refuses what was changed."""
    v = Vault()
    r = v.ask("look")
    r["library"] = sys.platform != "darwin" or os.path.isfile(os.path.join(getattr(sys, "_MEIPASS", os.path.dirname(os.path.abspath(__file__))), LIB))
    if r["on"]:
        d = base64.b64encode(os.urandom(32)).decode("ascii")
        b = v.ask("seal", {"d": d}).get("b", "")
        raw = bytearray(base64.b64decode(b))
        r["opens"] = v.ask("open", {"b": b}).get("d") == d
        raw[-1] ^= 1
        r["refuses"] = v.ask("open", {"b": base64.b64encode(bytes(raw)).decode("ascii")}).get("why") == "changed"
        r["length"] = len(raw)
    r["ok"] = r["library"] and (not r["on"] or r["opens"] and r["refuses"])
    return r
