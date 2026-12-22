"""Rebuild the SkyBlock text icon font. See README.md for setup and usage."""

import argparse
import hashlib
import json
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

from PIL import Image
from fontTools.colorLib.builder import buildCOLR, buildCPAL
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

PACK_INDEX = "https://api.hypixel.net/v2/resources/packs"
OUTPUT = Path(__file__).resolve().parents[1] / "styles/fonts"
UNITS_PER_PIXEL = 160  # A Minecraft text line is nine game pixels high.


def download_pack():
    with urlopen(PACK_INDEX, timeout=30) as response:
        packs = json.load(response)["packs"]
    pack = next(pack for pack in packs if pack["id"] == "SkyBlock")
    version = max(pack["versions"], key=lambda entry: entry["packFormat"])
    with urlopen(version["url"], timeout=60) as response:
        data = response.read()
    if hashlib.sha1(data).hexdigest() != version["hash"]:
        raise ValueError("Resource pack does not match the hash published by Hypixel")
    return BytesIO(data)


def bitmap_providers(pack, font_id="minecraft:default", parents=()):
    if font_id in parents:
        raise ValueError(f"Circular font reference: {font_id}")
    namespace, path = font_id.split(":")
    definition = json.loads(pack.read(f"assets/{namespace}/font/{path}.json"))
    for provider in definition["providers"]:
        if provider["type"] == "bitmap":
            yield provider
        elif provider["type"] == "reference":
            yield from bitmap_providers(pack, provider["id"], (*parents, font_id))
        elif provider["type"] != "space":
            raise ValueError(f"Unsupported font provider: {provider['type']}")


def tiles(pack):
    for provider in bitmap_providers(pack):
        namespace, path = provider["file"].split(":")
        texture = pack.read(f"assets/{namespace}/textures/{path}")
        image = Image.open(BytesIO(texture)).convert("RGBA")
        rows = provider["chars"]
        width, height = image.width // len(rows[0]), image.height // len(rows)
        scale = UNITS_PER_PIXEL * provider.get("height", 8) / height
        for row, chars in enumerate(rows):
            for col, char in enumerate(chars):
                if char == "\0":  # Padding at the end of a sprite sheet.
                    continue
                x, y = col * width, row * height
                yield ord(char), image.crop((x, y, x + width, y + height)), scale, provider["ascent"] * UNITS_PER_PIXEL


def outline(image, scale, ascent, color=None):
    """Trace horizontal runs of ink, keeping pixel edges on the game grid."""
    pen = TTGlyphPen(None)
    pixels = image.load()
    for y in range(image.height):
        start = None
        for x in range(image.width + 1):
            ink = x < image.width and pixels[x, y][3] and (color is None or pixels[x, y] == color)
            if ink and start is None:
                start = x
            elif not ink and start is not None:
                left, right = round(start * scale), round(x * scale)
                top, bottom = ascent - round(y * scale), ascent - round((y + 1) * scale)
                pen.moveTo((left, top))
                pen.lineTo((right, top))
                pen.lineTo((right, bottom))
                pen.lineTo((left, bottom))
                pen.closePath()
                start = None
    return pen.glyph()


def build_font(pack):
    cmap, layers, palette = {}, {}, {}
    glyphs = {".notdef": TTGlyphPen(None).glyph()}
    metrics = {".notdef": (UNITS_PER_PIXEL * 8, 0)}
    for code, image, scale, ascent in tiles(pack):
        bounds = image.getchannel("A").getbbox()
        if code in cmap or not bounds:
            continue
        name = f"uni{code:04X}"
        cmap[code] = name
        glyphs[name] = outline(image, scale, ascent)
        metrics[name] = (round(bounds[2] * scale) + UNITS_PER_PIXEL, round(bounds[0] * scale))
        colors = sorted(color for _, color in image.getcolors(image.width * image.height) if color[3])
        if colors == [(255, 255, 255, 255)]:
            continue  # Monochrome icons inherit the surrounding text color.
        layers[name] = []
        for i, color in enumerate(colors):
            layer = f"{name}.layer{i}"
            glyphs[layer] = outline(image, scale, ascent, color)
            metrics[layer] = (metrics[name][0], min(x for x, _ in glyphs[layer].coordinates))
            layers[name].append((layer, palette.setdefault(color, len(palette))))

    if not cmap:
        raise ValueError("The resource pack contains no text icons")
    font = FontBuilder(9 * UNITS_PER_PIXEL, isTTF=True)
    font.setupGlyphOrder(list(glyphs))
    font.setupCharacterMap(cmap)
    font.setupGlyf(glyphs)
    font.setupHorizontalMetrics(metrics)
    font.setupHorizontalHeader(ascent=8 * UNITS_PER_PIXEL, descent=-UNITS_PER_PIXEL)
    font.setupNameTable({
        "familyName": "SkyBlock Symbols", "styleName": "Regular", "fullName": "SkyBlock Symbols Regular",
        "psName": "SkyBlockSymbols-Regular", "version": "Version 1.0",
        "copyright": "SkyBlock glyph artwork © Hypixel Inc.",
        "licenseDescription": "Hypixel SkyBlock Resource Pack License. See the accompanying Hypixel-LICENSE.txt.",
    })
    font.setupOS2(sTypoAscender=8 * UNITS_PER_PIXEL, sTypoDescender=-UNITS_PER_PIXEL,
                  usWinAscent=8 * UNITS_PER_PIXEL, usWinDescent=UNITS_PER_PIXEL)
    font.setupPost()
    if layers:
        font.font["COLR"] = buildCOLR(layers, version=0)
        font.font["CPAL"] = buildCPAL([[tuple(channel / 255 for channel in rgba) for rgba in palette]])
    # Stable output when the pack is unchanged.
    font.font.recalcTimestamp = False
    font.font["head"].created = font.font["head"].modified = 3_866_313_600
    font.font.flavor = "woff2"
    output = BytesIO()
    font.save(output)
    return output.getvalue(), len(cmap)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pack", type=Path, help="use a local resource pack zip instead of downloading the latest version")
    args = parser.parse_args()
    with ZipFile(args.pack or download_pack()) as pack:
        license_text = pack.read("LICENSE")
        font, count = build_font(pack)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "skyblock-symbols.woff2").write_bytes(font)
    (OUTPUT / "Hypixel-LICENSE.txt").write_bytes(license_text)
    print(f"Built {count} SkyBlock text icons ({len(font):,} bytes)")


if __name__ == "__main__":
    main()
