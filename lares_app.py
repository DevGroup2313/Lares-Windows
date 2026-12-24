# LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. See LICENCE.txt.
#
# Lares for Mac and Windows: the Lares page (lares.html) in its own window.
#
# The page is served on this computer's own loopback address (127.0.0.1), at
# one fixed port, so the window keeps its settings between visits: a web view
# keeps a page's storage by its address, and a new port every time would be a
# new address every time. The Mac's web view also draws a page opened from a
# file as a blank window, which is why Phaistos serves its page the same way.
# Nothing is offered off this computer: the server listens on loopback only,
# answers only requests that name its own address, and serves only the page.
#
#   Lares                       opens the window
#   Lares --selftest out.json   checks the page and its server, writes what it
#                               found to out.json, and closes (the cloud build
#                               runs this on each build before publishing it)
import base64
import functools
import hashlib
import http.server
import json
import os
import re
import socketserver
import sys
import threading
import time
import traceback
import urllib.request

import lares_keys
import lares_vault

APP_NAME = "Lares"
PAGE = "lares.html"
PORT0 = 17986          # Lares' own port (Phaistos uses 17973), and the nine after it if it is taken
VERSION = "0.16"
# 0.11: the folder of the settings keeps the name the app had until 0.10, so that what Nexus kept there is what Lares finds
DATA_NAME = "Nexus"
PAPER = "#EEF2FB"      # the window's colour while the page opens: the page's own day paper
# 0.16: the window's first size, when none is kept yet, and the smallest it may be (as until 0.15)
DEFAULT_W, DEFAULT_H = 1280, 860
MIN_W, MIN_H = 900, 620
SEAL = "lares.icns"    # 0.16: the knot, the app's own icon on a Mac (the drawing approved for it, unchanged)


GUARD = {"Content-Security-Policy": "frame-ancestors 'none'", "X-Frame-Options": "DENY", "Referrer-Policy": "no-referrer",
         "Cross-Origin-Opener-Policy": "same-origin", "Cross-Origin-Resource-Policy": "same-origin"}


def rules_right(text):
    """Whether the page names what it may run and load, and each of its scripts is one it names (0.12)."""
    m = re.search(r'<meta http-equiv="Content-Security-Policy" content="([^"]*)">', text)
    marks = ["'sha256-" + base64.b64encode(hashlib.sha256(b.encode("utf-8")).digest()).decode("ascii") + "'"
             for b in re.findall(r"<script>(.*?)</script>", text, re.S)]
    return bool(m and marks and all(k in m.group(1) for k in marks) and "default-src 'none'" in m.group(1)
                and "connect-src 'none'" in m.group(1) and "unsafe-eval" not in m.group(1))


def here():
    """Where the app's files are: inside the built app, or beside this file."""
    return getattr(sys, "_MEIPASS", None) or os.path.dirname(os.path.abspath(__file__))


def store_dir():
    """The app's own folder for its settings and its log."""
    if sys.platform == "darwin":
        base = os.path.join(os.path.expanduser("~"), "Library", "Application Support", DATA_NAME)
    elif os.name == "nt":
        base = os.path.join(os.environ.get("APPDATA") or os.path.expanduser("~"), DATA_NAME)
    else:
        base = os.path.join(os.environ.get("XDG_DATA_HOME") or os.path.join(os.path.expanduser("~"), ".local", "share"), DATA_NAME)
    try:
        os.makedirs(base, exist_ok=True)
    except Exception:
        pass
    return base


def log(*parts):
    line = time.strftime("%Y-%m-%d %H:%M:%S ") + " ".join(str(p) for p in parts)
    try:
        with open(os.path.join(store_dir(), "lares.log"), "a", encoding="utf-8") as fh:
            fh.write(line + "\n")
    except Exception:
        pass
    try:
        print(line)
    except Exception:
        pass


# ---------------------------------------------------------------- the window's size, kept from one start to the next (0.16)
# The owner's words (24 December 2026): "I also want the app's windows to remember the last size that it was set at on my devices
# and reopen to that same size the same way it is done on Ingenium and Phaistos, please make the fix and apply that same recipe to
# the other apps such as Carpe Diem, the Forge, Lakay, Lares and etc,. because their windows always open up small and I have to
# constantly resize it and it is really tedious and annoying." Ingenium's recipe (ingenium_app.py: _window_file, _window_start and
# _window_keep), as Lakay carries it (Build 39): besides Ingenium's, the size is written whole or not at all, and once more as the
# window closes, if it changed in the last moment.
def _window_file():
    """window.json, in Lares' own folder for its settings and its log."""
    try:
        return os.path.join(store_dir(), "window.json")
    except Exception:
        return None


def _window_start(webview, path=None):
    """The window's first size: as it was last left; else most of the screen it opens on."""
    p = path or _window_file()
    try:
        if p and os.path.isfile(p):
            with open(p, encoding="utf-8") as fh:
                o = json.load(fh)
            w, h = int(o.get("w", 0)), int(o.get("h", 0))
            if w >= MIN_W and h >= MIN_H:
                try:  # a size left on a larger display still fits this one
                    sc = webview.screens[0]
                    w, h = min(w, int(sc.width)), min(h, int(sc.height))
                except Exception:
                    pass
                return w, h
    except Exception:
        log("window: the size it was left at could not be read")
    try:
        sc = webview.screens[0]
        return (min(int(sc.width), max(DEFAULT_W, int(sc.width * 0.86))),
                min(int(sc.height), max(DEFAULT_H, int(sc.height * 0.86))))
    except Exception:
        return DEFAULT_W, DEFAULT_H


def _window_keep(window, start=None, path=None):
    """Keeps the window's size in window.json, a moment after it last changed.

    The size is kept as it is asked for at the next start. On a Mac the size a window reports may take in its title bar, which
    the size it is opened at does not, so the difference seen as it first shows is taken off; else it would grow at every start.
    pywebview reports and takes sizes in the same units (points on a Mac, logical pixels on Windows at any display scaling), so a
    size kept at one start is the size of the next."""
    st = {"t": None, "dw": 0, "dh": 0, "last": None, "lock": threading.Lock()}

    def measure():
        try:
            if not start or not window.events.shown.wait(20):
                return
            time.sleep(0.6)
            dw, dh = int(window.width) - int(start[0]), int(window.height) - int(start[1])
            st["dw"], st["dh"] = (dw if 0 <= dw <= 80 else 0), (dh if 0 <= dh <= 80 else 0)
        except Exception:
            pass
    threading.Thread(target=measure, name="window-measure", daemon=True).start()

    def write(w, h):
        p = path or _window_file()
        w, h = int(w) - st["dw"], int(h) - st["dh"]
        if not p or w < MIN_W or h < MIN_H:   # a window made small in the Dock or the taskbar is never kept
            return
        try:
            os.makedirs(os.path.dirname(p), exist_ok=True)
            tmp = p + ".tmp"
            with open(tmp, "w", encoding="utf-8") as fh:
                json.dump({"w": w, "h": h}, fh)
            os.replace(tmp, p)
        except Exception:
            log("window: its size could not be kept (%s)" % type(sys.exc_info()[1]).__name__)

    def save():
        try:
            write(window.width, window.height)
        except Exception:
            pass

    def on_resized(*a, **_k):
        try:
            if len(a) >= 2:
                st["last"] = (int(a[0]), int(a[1]))
        except Exception:
            pass
        with st["lock"]:
            if st["t"]:
                st["t"].cancel()
            st["t"] = threading.Timer(0.8, save)
            st["t"].daemon = True
            st["t"].start()

    def on_closing(*_a, **_k):
        # the size the last resize reported: asking the window for its size here could wait on the thread that is closing it
        with st["lock"]:
            pending = st["t"] is not None and st["t"].is_alive()
            if st["t"]:
                st["t"].cancel()
        if pending and st["last"]:
            try:
                write(*st["last"])
            except Exception:
                pass
    try:
        window.events.resized += on_resized
    except Exception:
        log("window: this web view reports no resizing; its size is not kept")
    try:
        window.events.closing += on_closing
    except Exception:
        pass


# ---------------------------------------------------------------- the knot on a Mac, whole and without a grey square (0.16)
# The owner's words (24 December 2026): "the Lakay and Lares logos are shrunken on my 16in Macbook pro's apps list and on its
# desktop and dock, it is smaller and encassed in a light greyish square that I hate. I want that removed and I only want the logo
# to shown with nothing around it or shrinking". macOS 26 sets the icon an app ships with in a grey rounded square and shrinks it,
# unless that icon is Apple's rounded square; Lares' icon is the knot alone. A custom icon, the kind Finder's Get Info sets, macOS
# shows as it is, whatever its shape. Ingenium's recipe (ingenium_app.py: show_seal_in_dock, give_bundle_its_seal and
# _seal_shortcuts), as Lakay carries it (Build 39); Ingenium, Phaistos, Clavis, Carpe Diem and the Forge show their seals this way.
# Nothing changes on Windows or on a Mac older than macOS 26.
def show_seal_in_dock(picture=SEAL):
    """While the app runs, the Dock shows the picture the app gives it, so the knot is given here, at its full size."""
    if sys.platform != "darwin":
        return
    try:
        pic = os.path.join(here(), picture)
        if not os.path.isfile(pic):
            return
        from AppKit import NSApplication, NSImage
        img = NSImage.alloc().initWithContentsOfFile_(pic)
        if img is not None:
            NSApplication.sharedApplication().setApplicationIconImage_(img)
    except Exception as e:
        log("mac: the Dock's icon could not be given (%s)" % type(e).__name__)


def give_bundle_its_seal(picture=SEAL):
    """On macOS 26 and later the app gives its own bundle the knot as its custom icon, once for each copy of the app (a new build
    arrives without one), after macOS has already let it open. The Desktop, the Applications folder, the list of apps and the
    Dock then show the knot at its full size. Nothing is tried when the app cannot write to its own folder. To undo: Get Info on
    the app, click the small icon at the top, press Delete."""
    if sys.platform != "darwin":
        return
    try:
        if int(os.uname().release.split(".")[0]) < 25:   # Darwin 25 is macOS 26
            return
        bundle = os.path.abspath(sys.executable)
        while bundle and bundle != os.path.dirname(bundle) and not bundle.endswith(".app"):
            bundle = os.path.dirname(bundle)
        if not bundle.endswith(".app") or not os.path.isdir(bundle):
            return
        pic = os.path.join(here(), picture)
        if not os.path.isfile(pic):
            return
        from AppKit import NSImage, NSWorkspace
        img = NSImage.alloc().initWithContentsOfFile_(pic)
        if img is None:
            return
        if os.access(bundle, os.W_OK) and not os.path.exists(os.path.join(bundle, "Icon\r")):
            ok = NSWorkspace.sharedWorkspace().setIcon_forFile_options_(img, bundle, 0)
            log("mac: the knot was %s as this copy's own icon (%s)" % ("given" if ok else "refused", bundle))
        _seal_shortcuts(bundle, img)
    except Exception as e:
        log("mac: the app's own icon could not be given (%s)" % type(e).__name__)


def _seal_shortcuts(bundle, img):
    """The shortcuts to this app on the Desktop (Finder aliases, symbolic links) and copies of it there get the knot as their own
    icon too: a shortcut is a file of its own, which macOS 26 draws with the app's shipped icon in its grey square, while a custom
    icon on the shortcut itself is left as it is. Each one is given the knot once (seal_shortcuts.json, in Lares' own folder,
    remembers which)."""
    from AppKit import NSWorkspace
    from Foundation import NSURL, NSBundle
    ws = NSWorkspace.sharedWorkspace()
    real = os.path.realpath(bundle)
    try:
        mine = NSBundle.bundleWithPath_(bundle).bundleIdentifier()
    except Exception:
        mine = None
    try:
        rec_path = os.path.join(store_dir(), "seal_shortcuts.json")
    except Exception:
        rec_path = None
    rec = {}
    try:
        if rec_path and os.path.isfile(rec_path):
            with open(rec_path, encoding="utf-8") as fh:
                rec = json.load(fh) or {}
    except Exception:
        rec = {}
    desk = os.path.expanduser("~/Desktop")
    if not os.path.isdir(desk):
        return
    changed = False
    for name in sorted(os.listdir(desk)):
        p = os.path.join(desk, name)
        try:
            ours = False
            if os.path.islink(p):
                ours = os.path.realpath(p) == real
            elif name.endswith(".app") and os.path.isdir(p):
                ours = os.path.realpath(p) == real
                if not ours and mine:
                    b = NSBundle.bundleWithPath_(p)
                    ours = bool(b is not None and b.bundleIdentifier() == mine)
                if ours and os.path.exists(os.path.join(p, "Icon\r")):
                    continue
            elif os.path.isfile(p):
                url = NSURL.fileURLWithPath_(p)
                res = NSURL.URLByResolvingAliasFileAtURL_options_error_(url, 1 << 8, None)
                to = res[0] if isinstance(res, tuple) else res
                if to is not None and to.path() and os.path.realpath(str(to.path())) != os.path.realpath(p):
                    ours = os.path.realpath(str(to.path())) == real
            if not ours:
                continue
            st = os.lstat(p)
            if rec.get(p) == [st.st_ino, int(st.st_mtime)]:
                continue
            if ws.setIcon_forFile_options_(img, p, 0):
                st = os.lstat(p)
                rec[p] = [st.st_ino, int(st.st_mtime)]
                changed = True
                try:
                    ws.noteFileSystemChanged_(p)
                except Exception:
                    pass
                log("mac: the knot was given to the shortcut " + p)
        except Exception as e:
            log("mac: a shortcut's icon could not be given (%s, %s)" % (name, type(e).__name__))
    if changed and rec_path:
        try:
            with open(rec_path, "w", encoding="utf-8") as fh:
                json.dump(rec, fh)
        except Exception:
            pass


def window_selftest():
    """0.16: the window's size, worked out and kept as the window does it, with stand-ins for the screen and the window, in a
    folder of its own (never Lares' own window.json)."""
    import tempfile

    class Screen:
        def __init__(self, w, h):
            self.width, self.height = w, h

    class View:
        def __init__(self, *sizes):
            self.screens = [Screen(w, h) for w, h in sizes]

    class Ev:
        def __init__(self):
            self.fns = []
            self.done = threading.Event()

        def __iadd__(self, fn):
            self.fns.append(fn)
            return self

        def wait(self, t=None):
            return self.done.wait(t)

    class Events:
        def __init__(self):
            self.shown, self.resized, self.closing = Ev(), Ev(), Ev()

    class Win:
        def __init__(self, w, h):
            self.width, self.height, self.events = w, h, Events()

    out = {}
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, "window.json")
        out["first"] = list(_window_start(View((1728, 1117)), p))       # a 16-inch MacBook Pro's screen, in points
        out["first_small_screen"] = list(_window_start(View((1280, 800)), p))
        out["first_no_screen"] = list(_window_start(View(), p))
        win = Win(1486, 960)
        _window_keep(win, (1486, 960), p)
        win.events.shown.done.set()
        time.sleep(1.5)                                                      # the title bar's measure is taken first (0.6 s)
        win.width, win.height = 1500, 900
        for fn in win.events.resized.fns:
            fn(1500, 900)
        time.sleep(2.0)
        out["kept"] = list(_window_start(View((1728, 1117)), p))
        out["kept_on_smaller_screen"] = list(_window_start(View((1366, 768)), p))
        win.width, win.height = 200, 120                                     # made small in the Dock or the taskbar
        for fn in win.events.resized.fns:
            fn(200, 120)
        time.sleep(2.0)
        out["small_not_kept"] = list(_window_start(View((1728, 1117)), p))
        win.width, win.height = 1600, 1000
        for fn in win.events.resized.fns:
            fn(1600, 1000)
        for fn in win.events.closing.fns:                                    # closed before the moment passed
            fn()
        out["kept_at_closing"] = list(_window_start(View((1728, 1117)), p))
        out["no_tmp_left"] = not os.path.exists(p + ".tmp")
    out["ok"] = (out["first"] == [1486, 960] and out["first_small_screen"] == [1280, 800] and out["first_no_screen"] == [1280, 860]
                 and out["kept"] == [1500, 900] and out["kept_on_smaller_screen"] == [1366, 768]
                 and out["small_not_kept"] == [1500, 900] and out["kept_at_closing"] == [1600, 1000] and out["no_tmp_left"])
    return out


class Handler(http.server.SimpleHTTPRequestHandler):
    """Serves the page alone, never kept by the web view, only to a request that names this address."""
    ALLOWED = {"/" + PAGE}

    def log_message(self, *a):
        pass

    # the web view must never keep an old copy of the page: an update would show the page it saw before
    def send_header(self, keyword, value):
        if keyword.lower() in ("last-modified", "etag"):
            return
        return http.server.SimpleHTTPRequestHandler.send_header(self, keyword, value)

    def end_headers(self):
        http.server.SimpleHTTPRequestHandler.send_header(self, "Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        http.server.SimpleHTTPRequestHandler.send_header(self, "Pragma", "no-cache")
        http.server.SimpleHTTPRequestHandler.send_header(self, "Expires", "0")
        http.server.SimpleHTTPRequestHandler.send_header(self, "X-Content-Type-Options", "nosniff")
        # 0.12: no other page may hold this one inside it, or read it (the page's own rules are in its first lines)
        for name, value in GUARD.items():
            http.server.SimpleHTTPRequestHandler.send_header(self, name, value)
        return http.server.SimpleHTTPRequestHandler.end_headers(self)

    def _plain(self, code, text, extra=None):
        body = text.encode("utf-8")
        try:
            self.send_response(code)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            for k, v in (extra or {}).items():
                self.send_header(k, v)
            self.send_header("Connection", "close")
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)
        except Exception:
            pass

    def _host_ok(self):
        port = self.server.server_address[1]
        host = (self.headers.get("Host") or "").strip().lower()
        if host in ("127.0.0.1:%d" % port, "localhost:%d" % port):
            return True
        self._plain(421, "This address answers only the Lares window.")
        return False

    def _route(self):
        if not self._host_ok():
            return False
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        if path in ("", "/"):
            self._plain(302, "", {"Location": "/" + PAGE})
            return False
        if path == "/__lares":
            self._plain(200, "lares " + VERSION)
            return False
        if path not in self.ALLOWED:
            self._plain(404, "Not here.")
            return False
        return True

    def do_GET(self):
        if self._route():
            return http.server.SimpleHTTPRequestHandler.do_GET(self)

    def do_HEAD(self):
        if self._route():
            return http.server.SimpleHTTPRequestHandler.do_HEAD(self)

    def do_POST(self):
        self._plain(405, "Not here.")


class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    # on Windows this would let a second program take the same port at once; elsewhere it only lets a restart reuse it
    allow_reuse_address = os.name != "nt"


class Bridge:
    """The narrow way between the page and this program: for a hardware key (0.14), for the computer's own protected store
    (0.15: what is asked of it begins with "vault."), and for nothing else.

    pywebview lets a page call what it is given by name, and reach through it by its names' names. So it is given one
    function, _key, and an object through which nothing else can be reached. That function's name begins with a line, so
    pywebview makes no copy of it in the page (it would need a way of running text that the page's own rules forbid): the
    page asks by pywebview's own call, and the answer goes back to SG.keyBack. pywebview's way of answering, which needs
    the same forbidden thing, is put out of use for this window: Lares has never used it.
    """

    # Windows' web view, on the slow first start of a computer, was seen to show the page without the way out to this program
    # (chrome.webview), and a new start of the page brought it. Nobody may have gone in or typed anything, or it waits.
    AGAIN = ("(function(){var v=window.pywebview,g=window.__sg;if(!v||v.platform!=='edgechromium'||(window.chrome&&window.chrome.webview))return 'there';"
             "if(!g||!g.ready||g.state()['in']||Array.prototype.some.call(document.querySelectorAll('#sgCard input,#sgCard textarea'),"
             "function(i){return !!i.value;}))return 'later';location.reload();return 'again';})()")

    def __init__(self, url):
        self.url, self.win, self.anew = url, None, 0
        self.keys = lares_keys.Keys(lambda what: self.say("keyTell", what))
        self.vault = lares_vault.Vault()
        ask = self.ask

        class Only:
            __slots__ = ()

            def __getattribute__(self, name):
                raise AttributeError(name)

            def __call__(self, *a):
                return ask(*a)
        only = Only()

        class Api:
            __slots__ = ()

            def __dir__(self):
                return []

            def __getattribute__(self, name):
                if name == "_key":
                    return only
                raise AttributeError(name)
        self.api = Api()

    def join(self, win):
        self.win = win
        win.evaluate_js = lambda *a, **k: None
        win.events.loaded += self.hello

    def ours(self):
        """Whether the window shows Lares' own page, and not something else that has come into it."""
        try:
            at = self.win.get_current_url() or ""
        except Exception:
            return False
        return at.split("#", 1)[0].split("?", 1)[0] == self.url

    def hello(self, *a):
        # each time the page starts (it does so when it locks): what the page before it watched is left, and this one is told
        self.keys.rest()
        threading.Thread(target=self.greet, daemon=True).start()

    def greet(self):
        try:
            for _ in range(240):
                got = str(self.win.run_js(self.AGAIN)) if self.anew < 3 and self.ours() else ""
                if "again" in got:
                    self.anew += 1
                    log("the page had no way to this program, and was started again (%d)" % self.anew)
                    return              # its new start comes back to hello
                if "later" not in got:
                    break
                time.sleep(0.25)
        except Exception as e:
            log("the way to this program could not be looked at (%s)" % type(e).__name__)
        self.say("keyReader", {"on": True})

    def say(self, name, *args):
        """Something said to the page, never waited for."""
        js = "window.__sg&&window.__sg.%s&&window.__sg.%s(%s)" % (name, name, ",".join(json.dumps(a) for a in args))

        def go():
            try:
                if self.ours():
                    self.win.run_js(js)
            except Exception as e:
                log("the page could not be told %s (%s)" % (name, type(e).__name__))
        threading.Thread(target=go, daemon=True).start()

    def ask(self, op=None, arg=None, n=None, *more):
        if type(n) is int and not more and self.ours():
            if isinstance(op, str) and op.startswith("vault."):
                self.say("keyBack", n, self.vault.ask(op[6:], arg))
            else:
                self.say("keyBack", n, self.keys.ask(op, arg))


def serve():
    """Starts the page's server on loopback. Returns (server, port)."""
    handler = functools.partial(Handler, directory=here())
    for port in list(range(PORT0, PORT0 + 10)) + [0]:
        try:
            httpd = Server(("127.0.0.1", port), handler)
        except OSError:
            continue
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        if port != PORT0:
            log("port %d was taken; using %d (settings kept at %d are not seen at this one)" % (PORT0, httpd.server_address[1], PORT0))
        return httpd, httpd.server_address[1]
    raise RuntimeError("no loopback port was free")


def fetch(url, host=None):
    req = urllib.request.Request(url, headers={"Host": host} if host else {})
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    try:
        with opener.open(req, timeout=10) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()


def selftest(out):
    """Checks the bundled page and its server, without opening a window."""
    res = {"app": APP_NAME, "version": VERSION, "platform": sys.platform, "ok": False}
    try:
        page = os.path.join(here(), PAGE)
        res["page_bytes"] = os.path.getsize(page) if os.path.isfile(page) else 0
        httpd, port = serve()
        res["port"] = port
        base = "http://127.0.0.1:%d" % port
        code, body = fetch(base + "/" + PAGE)
        res["page_status"] = code
        text = body.decode("utf-8", "replace")
        res["title_ok"] = "<title>Lares</title>" in text
        res["sound_ok"] = "NXSound" in text
        res["drawing_ok"] = "NX3" in text
        res["signin_ok"] = 'P="nexus-signin"' in text
        res["guide_ok"] = 'id="guide-css"' in text and "SG.tour=" in text
        res["words_ok"] = "function checkWords(" in text and ".sg-caps{" in text
        # 0.11: one name, Lares, and no name to choose in Display or Settings
        res["one_name"] = 'id="mName"' not in text and 'rvStSeg("name"' not in text and "<title>Lares</title>" in text
        # 0.12: the page's own rules, with every script it holds named in them; Argon2id inside; a key for each level
        res["rules_ok"] = rules_right(text)
        res["keys_ok"] = "function LaresArgon2()" in text and "nexus-level " in text and "PBKDF2" in text
        # 0.13: the recovery sheet, and the seal that needs it as well as the ten words
        res["sheet_ok"] = "function newSheet(" in text and "nexus-two @" in text and "function remake(" in text
        # 0.14: a hardware key, for whoever chooses one: the page's part, this program's part, and the computer's own service
        res["keycard_ok"] = "function hwOpen(" in text and "nexus-key @" in text and "SG.keyBack=" in text and dir(Bridge("").api) == []
        res["keycard"] = lares_keys.selftest()
        # 0.15: the computer's own protected store, for those who open straight away
        res["store_ok"] = "function storeRaw(" in text and "function moveIn(" in text and "function hereOpen(" in text
        res["store"] = lares_vault.selftest()
        # 0.16: the window opens at the size it was left at, and on a Mac the knot travels beside the program, to be its own icon
        res["window"] = window_selftest()
        if sys.platform == "darwin":
            res["seal_ok"] = os.path.isfile(os.path.join(here(), SEAL))
        res["foreign_host_refused"] = fetch(base + "/" + PAGE, host="example.org")[0] == 421
        res["other_files_refused"] = fetch(base + "/lares_app.py")[0] == 404
        try:
            import webview  # noqa: F401  (the window's library must be inside the app)
            res["webview"] = getattr(webview, "__version__", "present")
            if sys.platform == "darwin":
                import webview.platforms.cocoa  # noqa: F401
                res["window_kind"] = "cocoa (WKWebView)"
            elif os.name == "nt":
                import webview.platforms.winforms  # noqa: F401
                res["window_kind"] = "winforms (WebView2)"
        except Exception as e:
            res["webview_error"] = "%s: %s" % (type(e).__name__, e)
        res["ok"] = (code == 200 and res["title_ok"] and res["sound_ok"] and res["drawing_ok"] and res["signin_ok"] and res["guide_ok"] and res["words_ok"] and res["one_name"] and res["rules_ok"] and res["keys_ok"] and res["sheet_ok"] and res["keycard_ok"] and res["store_ok"] and res["store"]["ok"]
                     and res["window"]["ok"] and res.get("seal_ok", True)
                     and res["foreign_host_refused"] and res["other_files_refused"] and "webview_error" not in res)
        httpd.shutdown()
    except Exception as e:
        res["error"] = "%s: %s" % (type(e).__name__, e)
        res["trace"] = traceback.format_exc()[-1500:]
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(res, fh, indent=2)
    return 0 if res["ok"] else 1


def window(url):
    """Lares' window, with the one narrow way from its page to this program. From 0.16 it opens at the size it was left at."""
    import webview
    bridge = Bridge(url)
    w, h = _window_start(webview)
    try:
        log("window: opens at %dx%d (%s)" % (w, h, "the size it was left at" if os.path.isfile(_window_file() or "")
                                             else "no size kept yet: most of the screen"))
    except Exception:
        pass
    bridge.join(webview.create_window(APP_NAME, url, width=w, height=h, min_size=(MIN_W, MIN_H),
                                      background_color=PAPER, text_select=True, js_api=bridge.api))
    _window_keep(bridge.win, (w, h))
    return bridge.win


def main():
    args = sys.argv[1:]
    if "--selftest" in args:
        i = args.index("--selftest")
        out = args[i + 1] if i + 1 < len(args) else os.path.join(store_dir(), "selftest.json")
        sys.exit(selftest(out))
    log("Lares %s opening (%s)" % (VERSION, sys.platform))
    import webview
    try:
        httpd, port = serve()
    except Exception:
        log("the page's server could not start", traceback.format_exc())
        raise
    url = "http://127.0.0.1:%d/%s" % (port, PAGE)
    window(url)
    # 0.12: the web view's own inspection tools stay shut, and it saves no file (pywebview's defaults, said here so that they stay)
    webview.settings["ALLOW_DOWNLOADS"] = False
    webview.settings["OPEN_DEVTOOLS_IN_DEBUG"] = False
    # 0.16: on a Mac, the knot whole in the Dock, and as this copy's own icon on macOS 26
    show_seal_in_dock()
    give_bundle_its_seal()
    store = store_dir()
    # private_mode=False keeps the page's settings after the window closes; storage_path keeps them in the app's own folder.
    # Each richer start falls back to a plainer one when this pywebview does not take its options.
    for kwargs in (dict(debug=False, private_mode=False, storage_path=store), dict(private_mode=False), dict()):
        try:
            webview.start(**kwargs)
            break
        except TypeError:
            continue
    try:
        httpd.shutdown()
    except Exception:
        pass


if __name__ == "__main__":
    main()
