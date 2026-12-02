#!/usr/bin/env python3
"""
BeanTelligence v8.0 — Glossy 3D Gemini Sprite & Icon Sheet Slicer
Slices 6 animated Beanjamin poses (3x2 sheet -> 256x256 RGBA PNGs) and
52 custom 3D-lit specialty coffee icons across 4 sheets
(4x3 primary + 4x2 companion + 4x4 brewers + 4x4 menu/tools -> 128x128 RGBA PNGs,
58 total PNGs) into icons/v8/ using exterior-edge + verified handle-hole BFS flood-fill,
2px white-fringe color decontamination, square-centered crop (>=6% padding),
and strict border alpha==0 verification.
"""
from __future__ import annotations

import hashlib
import json
import os
import sys
from collections import deque
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image

REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = REPO_ROOT / "icons" / "v8"
PROTECTED_MANIFEST = OUT_DIR / "PROTECTED.json"

DEFAULT_SHEETS = {
    "poses6": Path(
        r"C:\Users\mshaf\.gemini\antigravity\brain\c0881944-a649-4db3-a717-06d25e8b061b\beanjamin_3d_6poses_1796182158384.jpg"
    ),
    "icons12": Path(
        r"C:\Users\mshaf\.gemini\antigravity\brain\c0881944-a649-4db3-a717-06d25e8b061b\gemini_3d_icons_primary_1796182174801.jpg"
    ),
    "icons8": Path(
        r"C:\Users\mshaf\.gemini\antigravity\brain\c0881944-a649-4db3-a717-06d25e8b061b\gemini_3d_icons_companion_1796182273135.jpg"
    ),
    "brewers16": Path(
        r"C:\Users\mshaf\.gemini\antigravity\brain\c0881944-a649-4db3-a717-06d25e8b061b\gemini_3d_brewers_all16_1796182417532.jpg"
    ),
    "menutools16": Path(
        r"C:\Users\mshaf\.gemini\antigravity\brain\c0881944-a649-4db3-a717-06d25e8b061b\gemini_3d_menu_tools_all16_1796182396355.jpg"
    ),
    "bagattrs16": Path(
        r"C:\Users\mshaf\.gemini\antigravity\brain\c0881944-a649-4db3-a717-06d25e8b061b\gemini_3d_bean_bag_attrs_16_1796182911782.jpg"
    ),
    "cuppingsym16": Path(
        r"C:\Users\mshaf\.gemini\antigravity\brain\c0881944-a649-4db3-a717-06d25e8b061b\gemini_3d_cupping_symptoms_16_1796182914560.jpg"
    ),
    "shopdrinks16": Path(
        r"C:\Users\mshaf\.gemini\antigravity\brain\c0881944-a649-4db3-a717-06d25e8b061b\gemini_3d_shop_drinks_16_1796182950206.jpg"
    ),
    "journeysci16": Path(
        r"C:\Users\mshaf\.gemini\antigravity\brain\c0881944-a649-4db3-a717-06d25e8b061b\gemini_3d_journey_science_16_1796182914504.jpg"
    ),
}

# (row, col, filename, handle_hole_seeds_cell_local_xy)
POSES_SPEC: List[Tuple[int, int, str, List[Tuple[int, int]]]] = [
    (0, 0, "beanjamin-greet.png", []),
    (0, 1, "beanjamin-pour.png", []),
    (0, 2, "beanjamin-detective.png", [(312, 268)]),
    (1, 0, "beanjamin-celebrate.png", [(300, 152)]),
    (1, 1, "beanjamin-wince.png", []),
    (1, 2, "beanjamin-talk.png", [(228, 97), (309, 269)]),
]

ICONS12_SPEC: List[Tuple[int, int, str, List[Tuple[int, int]]]] = [
    (0, 0, "icon-brew-mug.png", [(236, 176)]),
    (0, 1, "icon-beans.png", []),
    (0, 2, "icon-shop.png", []),
    (0, 3, "icon-tools-scale.png", []),
    (1, 0, "icon-menu.png", []),
    (1, 1, "icon-v60.png", [(220, 183), (217, 81)]),
    (1, 2, "icon-xbloom.png", []),
    (1, 3, "icon-espresso.png", []),
    (2, 0, "icon-french-press.png", [(222, 152)]),
    (2, 1, "icon-voice-mic.png", [(188, 170), (116, 165)]),
    (2, 2, "icon-ai-magnifier.png", []),
    (2, 3, "icon-flowchart.png", []),
]

ICONS8_SPEC: List[Tuple[int, int, str, List[Tuple[int, int]]]] = [
    (0, 0, "icon-aeropress.png", []),
    (0, 1, "icon-moka.png", []),
    (0, 2, "icon-iced.png", []),
    (0, 3, "icon-grinder.png", []),
    (1, 0, "icon-pod.png", []),
    (1, 1, "icon-cupping.png", []),
    (1, 2, "icon-batch-aiden.png", []),
    (1, 3, "icon-temp-water.png", []),
]

BREWERS16_SPEC: List[Tuple[int, int, str, List[Tuple[int, int]]]] = [
    (0, 0, "icon-origami.png", []),
    (0, 1, "icon-kalita.png", [(208, 119)]),
    (0, 2, "icon-orea.png", [(127, 186)]),
    (0, 3, "icon-pulsar.png", []),
    (1, 0, "icon-chemex.png", []),
    (1, 1, "icon-nel.png", []),
    (1, 2, "icon-drip.png", [(61, 156)]),
    (1, 3, "icon-switch.png", [(199, 100)]),
    (2, 0, "icon-clever.png", [(204, 109)]),
    (2, 1, "icon-siphon.png", [(155, 169)]),
    (2, 2, "icon-turkish.png", []),
    (2, 3, "icon-phin.png", []),
    (3, 0, "icon-cold-drip.png", [(108, 135), (148, 127)]),
    (3, 1, "icon-lever-espresso.png", [(95, 158)]),
    (3, 2, "icon-philips5500.png", []),
    (3, 3, "icon-instant.png", []),
]

MENUTOOLS16_SPEC: List[Tuple[int, int, str, List[Tuple[int, int]]]] = [
    (0, 0, "icon-calc-ratio.png", [(68, 127), (87, 126), (182, 124), (211, 124)]),
    (0, 1, "icon-calc-yield.png", [(190, 67)]),
    (0, 2, "icon-calc-cost.png", []),
    (0, 3, "icon-calc-freshness.png", []),
    (1, 0, "icon-calc-caffeine.png", [(64, 137)]),
    (1, 1, "icon-mug-rescue.png", [(89, 59)]),
    (1, 2, "icon-brew-chart.png", []),
    (1, 3, "icon-difficulty.png", []),
    (2, 0, "icon-palate-heart.png", []),
    (2, 1, "icon-buying-guide.png", []),
    (2, 2, "icon-flavor-wheel.png", []),
    (2, 3, "icon-hardware-ble.png", [(89, 87), (89, 165)]),
    (3, 0, "icon-learn-guides.png", []),
    (3, 1, "icon-glossary-myths.png", []),
    (3, 2, "icon-backup-vault.png", []),
    (3, 3, "icon-fresh-start.png", []),
]

BAGATTRS16_SPEC: List[Tuple[int, int, str, List[Tuple[int, int]]]] = [
    (0, 0, "icon-roaster-drum.png", []),
    (0, 1, "icon-roast-light.png", []),
    (0, 2, "icon-roast-medium.png", []),
    (0, 3, "icon-roast-dark.png", []),
    (1, 0, "icon-proc-washed.png", []),
    (1, 1, "icon-proc-natural.png", []),
    (1, 2, "icon-proc-honey.png", []),
    (1, 3, "icon-proc-anaerobic.png", [(180, 84)]),
    (2, 0, "icon-elev-low.png", []),
    (2, 1, "icon-elev-mid.png", []),
    (2, 2, "icon-elev-high.png", []),
    (2, 3, "icon-blend-mix.png", []),
    (3, 0, "icon-origin-globe.png", []),
    (3, 1, "icon-varietal-leaf.png", []),
    (3, 2, "icon-decaf-leaf.png", []),
    (3, 3, "icon-bag-help.png", []),
]

CUPPINGSYM16_SPEC: List[Tuple[int, int, str, List[Tuple[int, int]]]] = [
    (0, 0, "icon-cva-fragrance.png", []),
    (0, 1, "icon-cva-aroma.png", []),
    (0, 2, "icon-cva-flavor.png", []),
    (0, 3, "icon-cva-aftertaste.png", []),
    (1, 0, "icon-cva-acidity.png", []),
    (1, 1, "icon-cva-sweetness.png", []),
    (1, 2, "icon-cva-body.png", []),
    (1, 3, "icon-cva-cool-retaste.png", [(195, 171)]),
    (2, 0, "icon-fix-sour.png", []),
    (2, 1, "icon-fix-bitter.png", []),
    (2, 2, "icon-fix-uneven.png", [(215, 145)]),
    (2, 3, "icon-fix-weak.png", [(199, 115)]),
    (3, 0, "icon-fix-strong.png", []),
    (3, 1, "icon-fix-dry.png", []),
    (3, 2, "icon-fix-muddy.png", [(198, 96)]),
    (3, 3, "icon-fix-dialed.png", [(59, 135), (200, 112)]),
]

SHOPDRINKS16_SPEC: List[Tuple[int, int, str, List[Tuple[int, int]]]] = [
    (0, 0, "icon-drink-latte.png", [(217, 105)]),
    (0, 1, "icon-drink-iced-latte.png", []),
    (0, 2, "icon-drink-cappuccino.png", [(217, 105)]),
    (0, 3, "icon-drink-cortado.png", []),
    (1, 0, "icon-drink-flatwhite.png", [(210, 100)]),
    (1, 1, "icon-drink-americano.png", [(210, 106)]),
    (1, 2, "icon-drink-mocha.png", [(202, 115)]),
    (1, 3, "icon-drink-macchiato.png", [(203, 111)]),
    (2, 0, "icon-drink-pourover.png", []),
    (2, 1, "icon-drink-nitro.png", []),
    (2, 2, "icon-drink-affogato.png", []),
    (2, 3, "icon-drink-signature.png", []),
    (3, 0, "icon-drink-matcha.png", []),
    (3, 1, "icon-drink-chai.png", [(205, 105)]),
    (3, 2, "icon-drink-hotchoc.png", [(203, 103)]),
    (3, 3, "icon-drink-tea.png", [(209, 96)]),
]

JOURNEYSCI16_SPEC: List[Tuple[int, int, str, List[Tuple[int, int]]]] = [
    (0, 0, "icon-learn-grown.png", []),
    (0, 1, "icon-learn-picked.png", []),
    (0, 2, "icon-learn-roasted.png", []),
    (0, 3, "icon-learn-rested.png", []),
    (1, 0, "icon-learn-water-chem.png", []),
    (1, 1, "icon-learn-refract.png", []),
    (1, 2, "icon-learn-myth.png", [(145, 171)]),
    (1, 3, "icon-learn-saline.png", []),
    (2, 0, "icon-time-morning.png", [(188, 182)]),
    (2, 1, "icon-time-afternoon.png", []),
    (2, 2, "icon-time-night.png", []),
    (2, 3, "icon-bean-star.png", []),
    (3, 0, "icon-verdict-love.png", [(197, 128)]),
    (3, 1, "icon-verdict-meh.png", [(177, 107)]),
    (3, 2, "icon-verdict-nope.png", [(183, 141)]),
    (3, 3, "icon-clone-home.png", [(217, 95), (218, 167)]),
]


def _bfs_exterior_bg(
    rgb: np.ndarray,
    extra_seeds: List[Tuple[int, int]],
    white_thresh: int = 238,
) -> np.ndarray:
    """BFS flood-fill pure-white exterior pixels starting from outer cell borders + explicit handle seeds."""
    h, w, _ = rgb.shape
    min_c = rgb.min(axis=2)
    is_white = min_c >= white_thresh
    bg = np.zeros((h, w), dtype=bool)
    q: deque[Tuple[int, int]] = deque()

    def try_seed(y: int, x: int) -> None:
        if 0 <= y < h and 0 <= x < w and not bg[y, x] and is_white[y, x]:
            bg[y, x] = True
            q.append((y, x))

    for x in range(w):
        try_seed(0, x)
        try_seed(h - 1, x)
    for y in range(h):
        try_seed(y, 0)
        try_seed(y, w - 1)

    for sx, sy in extra_seeds:
        if 0 <= sy < h and 0 <= sx < w:
            if is_white[sy, sx]:
                try_seed(sy, sx)
            else:
                # Search tiny 7x7 neighborhood around nominal seed in case JPEG shift moved 1-2px
                for dy in range(-3, 4):
                    for dx in range(-3, 4):
                        try_seed(sy + dy, sx + dx)

    while q:
        cy, cx = q.popleft()
        if cy > 0 and not bg[cy - 1, cx] and is_white[cy - 1, cx]:
            bg[cy - 1, cx] = True
            q.append((cy - 1, cx))
        if cy + 1 < h and not bg[cy + 1, cx] and is_white[cy + 1, cx]:
            bg[cy + 1, cx] = True
            q.append((cy + 1, cx))
        if cx > 0 and not bg[cy, cx - 1] and is_white[cy, cx - 1]:
            bg[cy, cx - 1] = True
            q.append((cy, cx - 1))
        if cx + 1 < w and not bg[cy, cx + 1] and is_white[cy, cx + 1]:
            bg[cy, cx + 1] = True
            q.append((cy, cx + 1))

    return bg


def _decontaminate_fringe(rgb: np.ndarray, bg: np.ndarray, fname: str = "") -> np.ndarray:
    """Build RGBA with 6px exterior-connected white-matte unmultiplying + mist/smoke feathering."""
    h, w, _ = rgb.shape
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[:, :, :3] = rgb
    rgba[:, :, 3] = np.where(bg, 0, 255).astype(np.uint8)

    rgb_f = rgb.astype(np.float32)
    min_c = rgb_f.min(axis=2)
    max_c = rgb_f.max(axis=2)
    lum = 0.299 * rgb_f[:, :, 0] + 0.587 * rgb_f[:, :, 1] + 0.114 * rgb_f[:, :, 2]

    # Strict 2px exterior border unmultiplying ONLY on true near-white AA fringe (min_c >= 225)
    # so solid light cream cups / silver frames keep 100% opaque clean edges.
    fg = ~bg
    aa_fringe = fg & (min_c >= 225.0) & ((max_c - min_c) <= 28.0)

    dist_map = np.zeros((h, w), dtype=np.int16)
    frontier = bg.copy()
    for step in range(1, 3):
        adj = np.zeros((h, w), dtype=bool)
        adj[1:, :] |= frontier[:-1, :]
        adj[:-1, :] |= frontier[1:, :]
        adj[:, 1:] |= frontier[:, :-1]
        adj[:, :-1] |= frontier[:, 1:]
        ring = adj & aa_fringe & (dist_map == 0)
        if not np.any(ring):
            break
        dist_map[ring] = step
        frontier = ring

    band = dist_map > 0
    # Targeted mist/smoke/shadow unmultiplying ONLY on sprites with soft steam/smoke/sun-mist
    yy = np.arange(h)[:, None]
    xx = np.arange(w)[None, :]
    if fname == "icon-elev-mid.png":
        sun_mist = fg & (yy < int(h * 0.42)) & (min_c >= 188.0) & (lum >= 216.0) & ((max_c - min_c) <= 88.0)
        band = band | sun_mist
    elif fname == "icon-fix-bitter.png":
        smoke_mask = fg & (yy < int(h * 0.45)) & (xx >= int(w * 0.30)) & (xx <= int(w * 0.72)) & (min_c >= 190.0) & ((max_c - min_c) <= 28.0)
        floor_shadow = fg & (yy > int(h * 0.75)) & (min_c >= 205.0) & ((max_c - min_c) <= 26.0)
        band = band | smoke_mask | floor_shadow
    elif fname == "icon-cva-aroma.png":
        shadow_steam = fg & ((yy > int(h * 0.78)) | (yy < int(h * 0.34))) & (min_c >= 195.0) & ((max_c - min_c) <= 30.0)
        band = band | shadow_steam
    elif fname == "beanjamin-wince.png":
        smoke_wince = fg & (yy < int(h * 0.46)) & (xx > int(w * 0.62)) & (min_c >= 205.0) & ((max_c - min_c) <= 26.0)
        band = band | smoke_wince

    if np.any(band):
        white_sim = np.minimum(min_c[band], lum[band])
        soft_ramp = np.where(dist_map[band] == 1, 48.0, 74.0)
        alpha_f = np.clip((255.0 - white_sim) / soft_ramp, 0.0, 1.0)
        if fname == "icon-elev-mid.png":
            in_band_y = np.broadcast_to(yy, (h, w))[band]
            dust_fade = np.clip((in_band_y - h * 0.24) / (h * 0.14), 0.0, 1.0)
            alpha_f = alpha_f * dust_fade
        elif fname == "icon-fix-bitter.png":
            in_band_y = np.broadcast_to(yy, (h, w))[band]
            floor_fade = np.where(in_band_y > h * 0.75, 0.12, 1.0)
            alpha_f = alpha_f * floor_fade
        denom = np.maximum(alpha_f, 0.06)[:, None]
        clean_rgb = np.clip((rgb_f[band] - (1.0 - alpha_f[:, None]) * 255.0) / denom, 0.0, 255.0)
        rgba[band, :3] = clean_rgb.astype(np.uint8)
        rgba[band, 3] = np.round(alpha_f * 255.0).astype(np.uint8)

    return rgba


def _crop_center_resize(rgba: np.ndarray, target_size: int, pad_ratio: float = 0.07) -> Image.Image:
    """Tightly crop around alpha>0, center on square transparent canvas with >=6% padding, LANCZOS resize."""
    alpha = rgba[:, :, 3]
    ys, xs = np.where(alpha > 0)
    if len(xs) == 0 or len(ys) == 0:
        raise ValueError("Sliced sprite is completely transparent!")

    y0, y1 = int(ys.min()), int(ys.max()) + 1
    x0, x1 = int(xs.min()), int(xs.max()) + 1
    cropped = Image.fromarray(rgba[y0:y1, x0:x1], mode="RGBA")

    cw, ch = cropped.size
    inner_max = int(round(target_size * (1.0 - 2.0 * pad_ratio)))
    scale = min(inner_max / float(cw), inner_max / float(ch))
    new_w = max(1, int(round(cw * scale)))
    new_h = max(1, int(round(ch * scale)))

    resized = cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (target_size, target_size), (0, 0, 0, 0))
    ox = (target_size - new_w) // 2
    oy = (target_size - new_h) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def _verify_rgba_sprite(path: Path, expected_size: int) -> Dict[str, int]:
    im = Image.open(path).convert("RGBA")
    arr = np.array(im)
    h, w, _ = arr.shape
    if w != expected_size or h != expected_size:
        raise AssertionError(f"{path.name}: expected {expected_size}x{expected_size}, got {w}x{h}")

    a = arr[:, :, 3]
    corners = [int(a[0, 0]), int(a[0, w - 1]), int(a[h - 1, 0]), int(a[h - 1, w - 1])]
    if any(c != 0 for c in corners):
        raise AssertionError(f"{path.name}: non-zero corner alpha {corners}")

    top_max = int(a[0, :].max())
    bot_max = int(a[h - 1, :].max())
    left_max = int(a[:, 0].max())
    right_max = int(a[:, w - 1].max())
    if max(top_max, bot_max, left_max, right_max) != 0:
        raise AssertionError(
            f"{path.name}: 1px perimeter alpha not zero (t={top_max}, b={bot_max}, l={left_max}, r={right_max})"
        )

    opaque_px = int((a == 255).sum())
    if opaque_px < 100:
        raise AssertionError(f"{path.name}: suspiciously low opaque pixel count ({opaque_px})")

    return {"size": expected_size, "opaquePixels": opaque_px}


def _slice_sheet(
    sheet_path: Path,
    cols: int,
    rows: int,
    specs: List[Tuple[int, int, str, List[Tuple[int, int]]]],
    target_size: int,
) -> Dict[str, dict]:
    if not sheet_path.exists():
        raise FileNotFoundError(f"Source sheet not found: {sheet_path}")
    img = Image.open(sheet_path).convert("RGB")
    sw, sh = img.size
    cell_w = sw / float(cols)
    cell_h = sh / float(rows)

    results: Dict[str, dict] = {}
    for row, col, fname, seeds in specs:
        x0 = int(round(col * cell_w))
        y0 = int(round(row * cell_h))
        x1 = int(round((col + 1) * cell_w))
        y1 = int(round((row + 1) * cell_h))
        cell_rgb = np.array(img.crop((x0, y0, x1, y1)), dtype=np.uint8)
        bg = _bfs_exterior_bg(cell_rgb, seeds, white_thresh=238)
        rgba = _decontaminate_fringe(cell_rgb, bg, fname=fname)
        if fname == "icon-drink-affogato.png":
            # Trim/fade top edge where espresso stream touches top border
            rgba[0:2, :, 3] = 0
            rgba[2, :, 3] = np.round(rgba[2, :, 3].astype(np.float32) * 0.35).astype(np.uint8)
            rgba[3, :, 3] = np.round(rgba[3, :, 3].astype(np.float32) * 0.65).astype(np.uint8)
            rgba[4, :, 3] = np.round(rgba[4, :, 3].astype(np.float32) * 0.88).astype(np.uint8)
        out_img = _crop_center_resize(rgba, target_size=target_size, pad_ratio=0.07)
        out_path = OUT_DIR / fname
        out_img.save(out_path, format="PNG", optimize=True)
        meta = _verify_rgba_sprite(out_path, target_size)
        sha = hashlib.sha256(out_path.read_bytes()).hexdigest()
        results[fname] = {
            "sha256": sha,
            "width": meta["size"],
            "height": meta["size"],
            "opaquePixels": meta["opaquePixels"],
            "borderAlphaZero": True,
        }
    return results


def main() -> int:
    force = "--force" in sys.argv[1:]
    if PROTECTED_MANIFEST.exists() and not force:
        try:
            existing = json.loads(PROTECTED_MANIFEST.read_text(encoding="utf-8"))
            if existing.get("protected") and len(existing.get("files", {})) == 122:
                all_ok = True
                for fname, info in existing["files"].items():
                    p = OUT_DIR / fname
                    if not p.exists():
                        all_ok = False
                        break
                    _verify_rgba_sprite(p, int(info.get("width", 128)))
                if all_ok:
                    print(f"[slice_gemini_assets] 122 Protected assets already verified in {OUT_DIR}. Pass --force to reslice.")
                    return 0
        except Exception:
            pass

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    stale_timer = OUT_DIR / "icon-timer.png"
    if stale_timer.exists():
        stale_timer.unlink()

    manifest_files: Dict[str, dict] = {}
    manifest_files.update(_slice_sheet(DEFAULT_SHEETS["poses6"], 3, 2, POSES_SPEC, target_size=256))
    manifest_files.update(_slice_sheet(DEFAULT_SHEETS["icons12"], 4, 3, ICONS12_SPEC, target_size=128))
    manifest_files.update(_slice_sheet(DEFAULT_SHEETS["icons8"], 4, 2, ICONS8_SPEC, target_size=128))
    manifest_files.update(_slice_sheet(DEFAULT_SHEETS["brewers16"], 4, 4, BREWERS16_SPEC, target_size=128))
    manifest_files.update(_slice_sheet(DEFAULT_SHEETS["menutools16"], 4, 4, MENUTOOLS16_SPEC, target_size=128))
    manifest_files.update(_slice_sheet(DEFAULT_SHEETS["bagattrs16"], 4, 4, BAGATTRS16_SPEC, target_size=128))
    manifest_files.update(_slice_sheet(DEFAULT_SHEETS["cuppingsym16"], 4, 4, CUPPINGSYM16_SPEC, target_size=128))
    manifest_files.update(_slice_sheet(DEFAULT_SHEETS["shopdrinks16"], 4, 4, SHOPDRINKS16_SPEC, target_size=128))
    manifest_files.update(_slice_sheet(DEFAULT_SHEETS["journeysci16"], 4, 4, JOURNEYSCI16_SPEC, target_size=128))

    if len(manifest_files) != 122:
        raise AssertionError(f"Expected 122 sliced assets, got {len(manifest_files)}")

    protected_doc = {
        "protected": True,
        "doNotOverwrite": True,
        "version": "8.0.0",
        "assetCount": len(manifest_files),
        "files": manifest_files,
    }
    PROTECTED_MANIFEST.write_text(json.dumps(protected_doc, indent=2) + "\n", encoding="utf-8")
    print(f"[slice_gemini_assets] Successfully sliced and verified {len(manifest_files)} Gemini RGBA assets -> {OUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
