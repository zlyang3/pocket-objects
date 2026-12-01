"""Build browser-ready pose slice sheets from a confirmed brief and aligned part PNGs."""
import argparse
import base64
import io
import itertools
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import affine_transform
from scipy.spatial.transform import Rotation


def read_part(part, rig_dir, size):
    w, h, depth = size
    with Image.open(rig_dir / part["sheet"]) as image:
        if image.size != (w * depth, h):
            raise ValueError(f"{part['sheet']} must be {w * depth} by {h} pixels")
        layers = np.array(image.convert("RGBA")).reshape(h, depth, w, 4)
    # Keep spatial arrays in xyz order, matching the coordinates in the rig.
    return layers.transpose(2, 0, 1, 3)


def rotation(part, angle):
    axis = np.array(part.get("axis", [0, 0, 1]), dtype=float)
    return Rotation.from_rotvec(axis / np.linalg.norm(axis) * np.deg2rad(angle)).as_matrix()


def encode(layers):
    width, height, count, _ = layers.shape
    sheet = layers.transpose(1, 2, 0, 3).reshape(height, count * width, 4)
    buf = io.BytesIO()
    Image.fromarray(sheet).save(buf, format="PNG")
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


def keyframe(value):
    """Numeric entries rotate only. Offsets are applied after rotation, in world axes."""
    if isinstance(value, dict):
        return value.get("angle", 0), tuple(value.get("offset", (0, 0, 0))), value.get("brightness", 1)
    return value, (0, 0, 0), 1


def build(brief, rig, directory):
    if brief.get("format") != "pocket-brief-1" or rig["briefId"] != brief["revision"]:
        raise ValueError("The rig must refer to this approved brief revision.")
    size = rig["size"]
    parts = rig["parts"]
    if not parts:
        raise ValueError("Specify at least one part.")
    pivots = [np.asarray(p.get("pivot", [0, 0, 0])) for p in parts]
    corners = []
    indexed_parts = []
    for part in parts:
        volume = read_part(part, directory, size)
        occupied = np.argwhere(volume[..., 3] > 0)
        if not len(occupied):
            raise ValueError("Each part needs visible pixels.")
        # Rotate indices with nearest-neighbor sampling to retain the source palette.
        palette = np.vstack((np.zeros((1, 4), dtype=np.uint8), volume[tuple(occupied.T)]))
        indices = np.zeros(volume.shape[:3], dtype=np.int32)
        indices[tuple(occupied.T)] = np.arange(1, len(palette))
        indexed_parts.append((indices, palette))
        corners.append(np.array(list(itertools.product(*zip(occupied.min(0), occupied.max(0))))))
    sequences = {}
    poses = []
    for state, count in (("idle", 6), ("hover", 5)):
        angles = [part.get(state, [0] * count) for part in parts]
        if any(len(a) != count for a in angles):
            raise ValueError(f"{state} needs {count} angles per animated part")
        sequences[state] = []
        for entries in zip(*angles):
            pose = tuple(keyframe(entry) for entry in entries)
            if pose not in poses:
                poses.append(pose)
            sequences[state].append(poses.index(pose))
    bounds = []
    for pose in poses:
        for p, pivot, box, (angle, shift, _) in zip(parts, pivots, corners, pose):
            bounds.append((box - pivot) @ rotation(p, angle).T + pivot + shift)
    low = np.floor(np.concatenate(bounds).min(0)).astype(int) - 1
    shape = np.ceil(np.concatenate(bounds).max(0)).astype(int) - low + 2
    images = []
    for pose in poses:
        merged = np.zeros((*shape, 4), dtype=np.uint8)
        for p, pivot, (indices, palette), (angle, shift, brightness) in zip(parts, pivots, indexed_parts, pose):
            inverse = rotation(p, angle).T
            offset = pivot + inverse @ (low - pivot - shift)
            grid = affine_transform(indices, inverse, offset, output_shape=tuple(shape),
                                    order=0, prefilter=False, mode="grid-constant")
            if brightness != 1:
                palette = palette.copy()
                palette[:, :3] = np.clip(np.rint(palette[:, :3] * brightness), 0, 255)
            merged[grid > 0] = palette[grid[grid > 0]]
        images.append(encode(merged))
    return dict(format="pocket-material-1", briefId=brief["revision"], size=shape.tolist(),
                yaw=rig.get("yaw", 0), poses=images, **sequences)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("brief", "rig", "output"):
        parser.add_argument(name, type=Path)
    args = parser.parse_args()
    brief, rig = [json.loads(p.read_text(encoding="utf-8-sig")) for p in (args.brief, args.rig)]
    material = build(brief, rig, args.rig.parent)
    args.output.write_text(json.dumps(material, separators=(",", ":")), encoding="utf-8")
    print("Wrote", args.output, "with", len(material["poses"]), "distinct poses.")
