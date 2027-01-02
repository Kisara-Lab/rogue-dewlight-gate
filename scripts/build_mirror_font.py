"""Build the mirrored Han glyphs from Noto Sans CJK SC Regular (SIL OFL 1.1).

Run with Python 3.10+, fonttools[woff] and a path to NotoSansCJK-Regular.ttc.
Only glyph outlines are reflected. The original code points, order, advances,
line breaks, search terms and saved text stay intact.
"""
import argparse
import re
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.teePen import TeePen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
FONT_DIR = ROOT / "public" / "fonts"
HAN = re.compile(r"[〇㐀-䶿一-鿿豈-﫿\U00020000-\U000323af]")


def game_characters():
    for path in (ROOT / "src").rglob("*"):
        if path.suffix in {".ts", ".css"}:
            yield from HAN.findall(path.read_text(encoding="utf-8"))


def build(source, destination, points, family):
    names = {cp: f"uni{cp:04X}" for cp in sorted(points)}
    glyphs = source.getGlyphSet()
    cmap = source.getBestCmap()
    metrics = {}
    outlines = {}
    for cp, name in [(0, ".notdef"), *names.items()]:
        original = cmap[cp] if cp else ".notdef"
        width, lsb = source["hmtx"][original]
        pen = T2CharStringPen(width, glyphs)
        # Reflection reverses the path direction. Restore the original winding.
        box = BoundsPen(glyphs)
        drawing = ReverseContourPen(TeePen(pen, box))
        glyphs[original].draw(TransformPen(drawing, (-1, 0, 0, 1, width, 0)))
        shape = pen.getCharString()
        bounds = box.bounds
        metrics[name] = (width, round(bounds[0]) if bounds else lsb)
        outlines[name] = shape

    fb = FontBuilder(source["head"].unitsPerEm, isTTF=False)
    fb.setupGlyphOrder(list(outlines))
    fb.setupCharacterMap(names)
    fb.setupHorizontalMetrics(metrics)
    line = source["hhea"]
    fb.setupHorizontalHeader(ascent=line.ascent, descent=line.descent, lineGap=line.lineGap)
    ps_name = family.replace(" ", "") + "-Regular"
    info = source["name"].getDebugName
    fb.setupNameTable({
        "familyName": family, "styleName": "Regular", "psName": ps_name,
        "fullName": family + " Regular", "uniqueFontIdentifier": ps_name + "-1.0",
        "version": "Version 1.0", "copyright": info(0),
        "licenseDescription": info(13), "licenseInfoURL": info(14),
    })
    fb.setupCFF(ps_name, {"FamilyName": family, "FullName": family + " Regular",
                          "Weight": "Regular", "Notice": info(0)}, outlines, {})
    fb.setupOS2(**{key: getattr(source["OS/2"], key) for key in (
        "sTypoAscender", "sTypoDescender", "sTypoLineGap", "usWinAscent", "usWinDescent"
    )})
    fb.setupPost()
    fb.font.recalcTimestamp = False
    fb.font["head"].created = fb.font["head"].modified = source["head"].modified
    fb.font.flavor = "woff2"
    destination.parent.mkdir(parents=True, exist_ok=True)
    fb.save(destination)
    print(f"{destination.name}  {len(points)} Han glyphs  {destination.stat().st_size:,} bytes")


def main():
    arg = argparse.ArgumentParser(description=__doc__)
    arg.add_argument("source", type=Path)
    args = arg.parse_args()
    source = TTFont(args.source, fontNumber=2)
    if source["name"].getDebugName(1) != "Noto Sans CJK SC":
        arg.error("Expected Noto Sans CJK SC Regular")
    points = set(map(ord, game_characters()))
    missing = points.difference(source.getBestCmap())
    if missing:
        raise ValueError("Missing characters " + "".join(map(chr, sorted(missing))))
    build(source, FONT_DIR / "dewlight-mirror.woff2", points, "Dewlight Mirror")


if __name__ == "__main__":
    main()
