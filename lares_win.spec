# LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. No copying, adaptation, redistribution, reverse
# engineering or commercial use without the author's written permission.
# See LICENCE.txt.
# -*- mode: python ; coding: utf-8 -*-
#
# Lares for Windows: the recipe PyInstaller follows to make Lares.exe.
# The cloud build (.github/workflows/build-windows.yml) runs it twice:
#   as one portable program (Lares.exe, nothing beside it), and
#   with LARES_ONEDIR=1, as a folder (Lares.exe beside an _internal folder),
#   which Lares-Setup.exe installs: nothing is unpacked at each start.
#
# The app is lares_app.py (a small server on this PC's own loopback address,
# and a window) with the page lares.html inside it. The window is pywebview's,
# which draws with Microsoft Edge WebView2, part of Windows 10 and 11.

import json
import os
import re

from PyInstaller.utils.hooks import collect_all

try:
    with open(os.path.join(SPECPATH, 'app.json'), encoding='utf-8') as _fh:
        _cfg = json.load(_fh)
except Exception:
    _cfg = {}
APP_FILE = re.sub(r'[^A-Za-z0-9._-]', '', str(_cfg.get('file_name') or '')) or 'Lares'
APP_NAME = str(_cfg.get('name') or '').strip() or APP_FILE
APP_VERSION = str(os.environ.get('LARES_BUILD') or _cfg.get('version') or '0.1').strip()
# Windows' own file version: four numbers, none above 65535
_vn = ([min(65535, int(x)) for x in re.findall(r'\d+', str(_cfg.get('version') or '0.1'))][:2] + [0, 0, 0, 0])[:4]
_run = os.environ.get('GITHUB_RUN_NUMBER', '')
if _run.isdigit():
    _vn[3] = min(65535, int(_run))
try:
    from PyInstaller.utils.win32 import versioninfo as _vi
    VERSION_INFO = _vi.VSVersionInfo(
        ffi=_vi.FixedFileInfo(filevers=tuple(_vn), prodvers=tuple(_vn)),
        kids=[_vi.StringFileInfo([_vi.StringTable('040904B0', [
                  _vi.StringStruct('CompanyName', 'Yannie D. Forest'),
                  _vi.StringStruct('FileDescription', APP_NAME), _vi.StringStruct('ProductName', APP_NAME),
                  _vi.StringStruct('FileVersion', APP_VERSION), _vi.StringStruct('ProductVersion', APP_VERSION),
                  _vi.StringStruct('LegalCopyright', 'Copyright (c) 2026 Yannie D. Forest. All rights reserved.'),
                  _vi.StringStruct('InternalName', APP_FILE), _vi.StringStruct('OriginalFilename', APP_FILE + '.exe')])]),
              _vi.VarFileInfo([_vi.VarStruct('Translation', [1033, 1200])])])
except Exception:
    VERSION_INFO = None
ONEDIR = os.environ.get('LARES_ONEDIR') == '1'

_own = [('lares.html', '.'), ('lares.ico', '.'), ('lares.png', '.')]
for _f in ('app.json', 'LICENCE.txt', 'THIRD_PARTY_NOTICES.txt'):
    if os.path.isfile(os.path.join(SPECPATH, _f)):
        _own.append((_f, '.'))

extra_datas = []
extra_binaries = []
extra_hidden = []
# pywebview draws its window with Edge WebView2 and reaches it through pythonnet (the "clr" module); those
# packages and pywebview's own files travel inside the program. A package that is absent is skipped.
for _pkg in ('webview', 'proxy_tools', 'clr', 'pythonnet', 'clr_loader'):
    try:
        _d, _b, _h = collect_all(_pkg)
        extra_datas += _d
        extra_binaries += _b
        extra_hidden += _h
    except Exception as _e:
        print('lares: nothing collected for %s (%s)' % (_pkg, _e))

a = Analysis(
    ['lares_app.py'],
    pathex=[],
    binaries=extra_binaries,
    datas=extra_datas + _own,
    # pywebview chooses its window kind while it runs, so nothing imports these by name; left out, the program
    # builds and then cannot draw a window
    hiddenimports=[
        'webview.platforms.winforms',
        'webview.platforms.edgechromium',
        'webview.platforms.win32',
        'clr',
        'ctypes',
        'ctypes.wintypes',
        'http.server',
        'socketserver',
        'urllib.request',
        'urllib.error',
        'json',
        'functools',
        'threading',
    ] + extra_hidden,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=['tkinter'],
    noarchive=False,
)

pyz = PYZ(a.pure)

if ONEDIR:
    exe = EXE(
        pyz,
        a.scripts,
        [],
        exclude_binaries=True,
        name=APP_FILE,
        debug=False,
        bootloader_ignore_signals=False,
        strip=False,
        upx=False,
        console=False,
        disable_windowed_traceback=False,
        icon='lares.ico',
        version=VERSION_INFO,
    )
    coll = COLLECT(
        exe,
        a.binaries,
        a.datas,
        strip=False,
        upx=False,
        name=APP_FILE,
    )
else:
    exe = EXE(
        pyz,
        a.scripts,
        a.binaries,
        a.datas,
        [],
        name=APP_FILE,
        debug=False,
        bootloader_ignore_signals=False,
        strip=False,
        upx=False,
        runtime_tmpdir=None,
        console=False,
        disable_windowed_traceback=False,
        icon='lares.ico',
        version=VERSION_INFO,
    )
