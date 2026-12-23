#!/usr/bin/env python3
# LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. See LICENCE.txt.
#
# The page's own rules (from 0.12). lares.html names, in its first lines, what
# it may run and load (a Content Security Policy): its own scripts, each known
# by its fingerprint (SHA-256), and nothing else; pictures, letters and sounds
# from inside the page alone; no connection to any address.
#   tools/seal_page.py          writes the fingerprints again, after a script in the page is changed
#   tools/seal_page.py --check  says whether they are right, and changes nothing (the cloud build runs this
#                               before it builds, so a page whose scripts were changed without it is not built)
import base64
import hashlib
import os
import re
import sys

PAGE = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "lares.html")
HEAD = '<meta http-equiv="Content-Security-Policy" content="'


def rules(text):
    marks = []
    for body in re.findall(r"<script>(.*?)</script>", text, re.S):
        marks.append("'sha256-" + base64.b64encode(hashlib.sha256(body.encode("utf-8")).digest()).decode("ascii") + "'")
    return ("default-src 'none'; script-src " + " ".join(marks) + "; worker-src blob:; style-src 'unsafe-inline'; "
            "img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; object-src 'none'; "
            "frame-src 'none'; form-action 'none'; base-uri 'none'")


def main():
    page = [a for a in sys.argv[1:] if not a.startswith("--")]
    page = page[0] if page else PAGE
    with open(page, encoding="utf-8", newline="") as fh:
        text = fh.read()
    if "\r" in text:
        print("the page has Windows line ends, which change its scripts' fingerprints")
        return 1
    if re.search(r"<script\s", text) or re.search(r"<[a-z][^>]*\son[a-z]+\s*=\s*[\"']", re.sub(r"<script>.*?</script>", "", text, flags=re.S)):
        print("the page has a script with attributes, or a handler written in its markup: the rules would stop it")
        return 1
    want = HEAD + rules(text) + '">'
    found = re.findall(re.escape(HEAD) + r'[^"]*">', text)
    if len(found) != 1:
        print("the page's rules are missing, or stand in it more than once")
        return 1
    if found[0] == want:
        print("the page's rules are right: %d scripts" % want.count("sha256-"))
        return 0
    if "--check" in sys.argv:
        print("the page's scripts have changed since its rules were written: run tools/seal_page.py")
        return 1
    with open(page, "w", encoding="utf-8", newline="") as fh:
        fh.write(text.replace(found[0], want))
    print("the page's rules are written again: %d scripts" % want.count("sha256-"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
