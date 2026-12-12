#!/usr/bin/env python3
# The site's icons, from assets/icon/sensor.svg ("Sensor" by Notive
# Studio's on IconScout: CREDITS.md), by rsvg-convert: the favicons as the icon is
# (transparent), the app icons on the site's dark theme colour, the
# maskable one with the glyph well inside its safe zone (the middle 80 %).
#   python3 scripts/icons.py
import os
import re
import struct
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/icon/sensor.svg'
PUBLIC = ROOT / 'public'
BACKGROUND = os.environ.get('BACKGROUND', '#f8fafc')  # the manifest's background_color
APP_SCALE = 0.85  # the glyph (78 % of the source's box) on an app icon: about 66 %
MASKABLE_SCALE = 0.68  # on the maskable icon: about 53 %, inside the 80 % safe zone

svg = SRC.read_text()
inner = re.search(r'<svg[^>]*>(.*)</svg>', svg, re.S).group(1)
BOX = float(re.search(r'viewBox="0 0 ([\d.]+) [\d.]+"', svg).group(1))  # the source's square box


def framed(scale, background):
    # the source's drawing, scaled about its centre, on a background
    shift = BOX / 2 * (1 - scale)
    bg = f'<rect width="{BOX:g}" height="{BOX:g}" fill="{background}"/>' if background else ''
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {BOX:g} {BOX:g}">{bg}'
            f'<g transform="translate({shift} {shift}) scale({scale})">{inner}</g></svg>')


def png(svg_text, size, out):
    subprocess.run(['rsvg-convert', '-w', str(size), '-h', str(size), '-o', str(out)], input=svg_text.encode(), check=True)


def ico(pngs, out):
    # an .ico holding PNGs as they are (every browser reads that)
    datas = [p.read_bytes() for p in pngs]
    header = struct.pack('<HHH', 0, 1, len(datas))
    offset = 6 + 16 * len(datas)
    entries = b''
    for p, d in zip(pngs, datas):
        w, h = struct.unpack('>II', d[16:24])
        entries += struct.pack('<BBBBHHII', w % 256, h % 256, 0, 0, 1, 32, len(d), offset)
        offset += len(d)
    out.write_bytes(header + entries + b''.join(datas))


plain = framed(1, None)
(PUBLIC / 'favicon.svg').write_text(svg)
for size in (16, 32, 48):
    png(plain, size, PUBLIC / f'favicon-{size}x{size}.png')
ico([PUBLIC / f'favicon-{s}x{s}.png' for s in (16, 32, 48)], PUBLIC / 'favicon.ico')
(PUBLIC / 'favicon-48x48.png').unlink()  # only inside the .ico
app = framed(APP_SCALE, BACKGROUND)
png(app, 180, PUBLIC / 'apple-touch-icon.png')
png(app, 192, PUBLIC / 'android-chrome-192x192.png')
png(app, 512, PUBLIC / 'android-chrome-512x512.png')
png(framed(MASKABLE_SCALE, BACKGROUND), 512, PUBLIC / 'maskable-512x512.png')
print('icons: favicon.svg/.ico/16/32, apple-touch 180, android 192/512, maskable 512')
