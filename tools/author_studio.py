#!/usr/bin/env python3
# LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. See LICENCE.txt.
#
# Lares' own Author Studio (from 0.17). Its two files, src/author_studio.css and src/author_studio.js, stand in lares.html between two
# marks, as a plain style and a plain script: the page's rules run only plain scripts, each known by its fingerprint.
#   tools/author_studio.py          writes the two files into the page again (the first time, before the page's last </body>), then has
#                                   tools/seal_page.py write the page's fingerprints again
#   tools/author_studio.py --check  says whether the page holds the two files as they are now, and changes nothing
# It reads nothing but this repository.
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGE = os.path.join(ROOT, "lares.html")
OPEN = "<!-- LARES' OWN AUTHOR STUDIO (from 0.17): src/author_studio.css and src/author_studio.js, written here by tools/author_studio.py -->"
SHUT = "<!-- /LARES' OWN AUTHOR STUDIO -->"


def block():
    css = open(os.path.join(ROOT, "src", "author_studio.css"), encoding="utf-8").read()
    js = open(os.path.join(ROOT, "src", "author_studio.js"), encoding="utf-8").read()
    if "<script" in js.lower() or "</script" in js.lower() or "</style" in css.lower() or "\r" in js + css:
        raise SystemExit("the studio's files would end the page's script or style, or have Windows line ends")
    return OPEN + '\n<style id="lr-au-css">\n' + css + "</style>\n<script>\n" + js + "</script>\n" + SHUT


def main():
    with open(PAGE, encoding="utf-8", newline="") as fh:
        text = fh.read()
    want = block()
    if OPEN in text:
        a = text.index(OPEN)
        b = text.index(SHUT, a) + len(SHUT)
        new = text[:a] + want + text[b:]
    else:
        i = text.rfind("</body>")
        if i < 0:
            print("the page has no end of its body")
            return 1
        new = text[:i] + want + "\n" + text[i:]
    if "--check" in sys.argv:
        print("the page holds the studio as its files have it" if new == text else "the studio's files have changed since they were written into the page: run tools/author_studio.py")
        return 0 if new == text else 1
    with open(PAGE, "w", encoding="utf-8", newline="") as fh:
        fh.write(new)
    print("the studio is written into the page")
    return subprocess.call([sys.executable, "-I", os.path.join(ROOT, "tools", "seal_page.py"), PAGE])


if __name__ == "__main__":
    sys.exit(main())
