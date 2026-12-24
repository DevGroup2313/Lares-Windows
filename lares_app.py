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
VERSION = "0.15"
# 0.11: the folder of the settings keeps the name the app had until 0.10, so that what Nexus kept there is what Lares finds
DATA_NAME = "Nexus"
PAPER = "#EEF2FB"      # the window's colour while the page opens: the page's own day paper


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
                     and res["foreign_host_refused"] and res["other_files_refused"] and "webview_error" not in res)
        httpd.shutdown()
    except Exception as e:
        res["error"] = "%s: %s" % (type(e).__name__, e)
        res["trace"] = traceback.format_exc()[-1500:]
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(res, fh, indent=2)
    return 0 if res["ok"] else 1


def window(url):
    """Lares' window, with the one narrow way from its page to this program."""
    import webview
    bridge = Bridge(url)
    bridge.join(webview.create_window(APP_NAME, url, width=1280, height=860, min_size=(900, 620),
                                      background_color=PAPER, text_select=True, js_api=bridge.api))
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
