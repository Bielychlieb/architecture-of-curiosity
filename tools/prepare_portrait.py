"""Prepare an approved portrait for the optional particle-portrait scene."""
import argparse
import json
from pathlib import Path

from PIL import Image, ImageOps

parser = argparse.ArgumentParser()
parser.add_argument("image", type=Path, help="An authentic portrait approved for public use")
parser.add_argument("--alt", required=True, help="A concise description for the static portrait")
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
media = root / "src" / "media"
with Image.open(args.image) as original:
    portrait = ImageOps.exif_transpose(original).convert("RGB")
    portrait.thumbnail((900, 900))
    clean = Image.new("RGB", portrait.size)
    clean.paste(portrait)
    clean.save(media / "portrait.jpg", quality=85, optimize=True)
    clean.thumbnail((90, 85))
    points = []
    for y in range(clean.height):
        for x in range(clean.width):
            rgb = clean.getpixel((x, y))
            points.append([x, y, "#%02x%02x%02x" % rgb])
    data = {"width": clean.width, "height": clean.height, "points": points}
(media / "portrait-points.js").write_text(
    "window.PortraitPoints=" + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8"
)
content = root / "src" / "content" / "profile.json"
profile = json.loads(content.read_text(encoding="utf-8-sig"))
profile["portrait"] = {"photo": "portrait.jpg", "alt": args.alt}
content.write_text(json.dumps(profile, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

