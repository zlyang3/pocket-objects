"""Open a Studio brief without printing the embedded image as text."""
import argparse
import base64
import io
import json
from pathlib import Path

from PIL import Image, ImageDraw

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("brief", type=Path)
parser.add_argument("directory", type=Path)
args = parser.parse_args()
brief = json.loads(args.brief.read_text(encoding="utf-8-sig"))
if brief["format"] != "pocket-brief-1":
    parser.error("Expected a Pocket Objects Studio brief.")
args.directory.mkdir(parents=True, exist_ok=True)
with Image.open(io.BytesIO(base64.b64decode(brief["image"].split(",", 1)[1]))) as source:
    reference = source.convert("RGBA")
reference.save(args.directory / "reference.png")
marked = reference.copy()
draw = ImageDraw.Draw(marked)
for i, part in enumerate(brief["parts"], 1):
    x, y = round(part["x"] * (marked.width-1)), round(part["y"] * (marked.height-1))
    radius = max(7, min(marked.size) // 50)
    draw.ellipse((x-radius, y-radius, x+radius, y+radius), fill="#a84624", outline="white")
    draw.text((x, y), str(i), fill="white", anchor="mm")
    print(f"{i}. {part['label']} ({x}, {y})")
marked.save(args.directory / "marked.png")
for field in ("name", "revision", "idle", "hover"):
    print(f"{field}: {brief[field]}")
