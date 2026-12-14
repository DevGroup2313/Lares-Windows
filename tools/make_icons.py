# LARES  |  Copyright (c) 2026 Yannie D. Forest. All rights reserved.
# NO LICENCE IS GRANTED. See LICENCE.txt.
#
# Every icon file of the app, from its 3D knot alone (art/logo/1024/knot-day.png): nothing round it, as Ingenium's icons are
# made from its seal alone (the same sizes, the same files, the same fit). Her words (4 December 2026): "Please remove the blue
# square from the Nexus logo. I want it to be the 3D Nexus logo with nothing around it, that is my app's logo and I want it
# preserved and shown in that design on all of my devices screens and docks ... give it the same recipe as Ingenium and my
# other apps."
#
#   python3 tools/make_icons.py        (from the repository's top folder)
#
# Writes only the files this repository already has:
#   lares.png                      512, see-through round the knot (the Mac and Windows apps' own picture)
#   lares.icns                     the Mac's icon: eleven sizes, 16 to 1024, see-through round the knot
#   lares.ico                      the Windows icon: seven sizes, 16 to 256, see-through round the knot
#   .../mipmap-*/ic_launcher.png   Fire and Android: five sizes, 48 to 192, see-through round the knot
#   .../AppIcon.appiconset/icon-1024.png
#                                  iPhone and iPad: iOS shows no see-through icon and rounds every icon's corners itself, so
#                                  the knot is drawn on plain white, as large as Ingenium's seal is on its own iPhone icon
import io, os, struct, sys

from PIL import Image

TOP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(TOP, "art", "logo", "1024", "knot-day.png")
FILL = 0.90      # the share of the square the knot spans: Ingenium's seal spans 0.89 to 0.91 of its icons (ingenium.png, 512)
FILL_IOS = 0.945  # and 0.945 of its iPhone icon (968 of 1024), on white

knot = Image.open(SRC).convert("RGBA")
box = knot.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
if not box:
    sys.exit("the knot's picture is empty")
knot = knot.crop(box)


def square(px, fill, ground=None):
    """the knot centred on a square of px pixels, spanning fill of it; see-through round it unless a ground is given"""
    big = 1024
    canvas = Image.new("RGBA", (big, big), (0, 0, 0, 0))
    w, h = knot.size
    s = fill * big / max(w, h)
    k = knot.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)
    canvas.alpha_composite(k, ((big - k.size[0]) // 2, (big - k.size[1]) // 2))
    if ground is not None:
        plate = Image.new("RGBA", (big, big), ground + (255,))
        plate.alpha_composite(canvas)
        canvas = plate
    return canvas if px == big else canvas.resize((px, px), Image.LANCZOS)


made = []


def there(rel):
    return os.path.isfile(os.path.join(TOP, rel))


if there("lares.png"):
    square(512, FILL).save(os.path.join(TOP, "lares.png"), optimize=True)
    made.append("lares.png")
if there("lares.icns"):
    # the sizes iconutil makes, as PNG entries (the same eleven as Ingenium's icon)
    types = [("icp4", 16), ("icp5", 32), ("icp6", 64), ("ic07", 128), ("ic08", 256), ("ic09", 512), ("ic10", 1024),
             ("ic11", 32), ("ic12", 64), ("ic13", 256), ("ic14", 512)]
    chunks = b""
    for t, px in types:
        b = io.BytesIO()
        square(px, FILL).save(b, "PNG", optimize=True)
        d = b.getvalue()
        chunks += t.encode() + struct.pack(">I", len(d) + 8) + d
    open(os.path.join(TOP, "lares.icns"), "wb").write(b"icns" + struct.pack(">I", len(chunks) + 8) + chunks)
    made.append("lares.icns")
if there("lares.ico"):
    square(256, FILL).save(os.path.join(TOP, "lares.ico"),
                           sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
    made.append("lares.ico")
RES = os.path.join("lares_android_project", "app", "src", "main", "res")
for d, px in [("mdpi", 48), ("hdpi", 72), ("xhdpi", 96), ("xxhdpi", 144), ("xxxhdpi", 192)]:
    rel = os.path.join(RES, "mipmap-" + d, "ic_launcher.png")
    if there(rel):
        square(px, FILL).save(os.path.join(TOP, rel), optimize=True)
        made.append(rel)
IOS = os.path.join("lares_ios_project", "Lares", "Assets.xcassets", "AppIcon.appiconset", "icon-1024.png")
if there(IOS):
    square(1024, FILL_IOS, (255, 255, 255)).convert("RGB").save(os.path.join(TOP, IOS), optimize=True)
    made.append(IOS)
print("made from the knot alone:", ", ".join(made) or "nothing (no icon file here)")
