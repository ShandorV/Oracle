#!/usr/bin/env python3
"""
Astro Insight — Dark & Gold Multi-Platform Social Post & Template Renderer
Generates ready-to-post PNG graphics and blank templates for Instagram, Facebook, and X
across 4 cohesive dark-and-gold cosmic backgrounds with built-in reshuffling.

Supported --bg themes:
  midnight-cosmos : Classic midnight navy starfield + double hairline gold frame (default)
  eclipse-halo    : Deep obsidian + luminous golden solar-eclipse aura + luxury tarot arch frame
  nebula-velvet   : Nocturnal indigo-plum nebula glow + art-deco gold corner brackets + stardust drift
  celestial-grid  : Charcoal obsidian + faint antique star-chart meridian rings + diamond dividers
  shuffle         : Automatically reshuffles across all 4 themes (rotates cleanly on carousels)

Supported --format presets:
  portrait / ig-portrait  : 1080 x 1350 (4:5 Instagram feed & carousel)
  square / ig-square      : 1080 x 1080 (1:1 Instagram / Facebook square)
  story / ig-story        : 1080 x 1920 (9:16 Instagram / Facebook Story & Reels cover)
  fb-portrait             : 1080 x 1350 (4:5 Facebook portrait feed)
  fb-square               : 1080 x 1080 (1:1 Facebook square post)
  fb-landscape            : 1200 x 630  (1.91:1 Facebook landscape feed & link share)
  x-landscape             : 1600 x 900  (16:9 X / Twitter widescreen post)
  x-square                : 1200 x 1200 (1:1 X / Twitter square quote card)
"""

import argparse
import hashlib
import html
import json
import math
import os
import random
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

BG_THEMES = [
    "midnight-cosmos",
    "midnight-cosmos-2",
    "midnight-cosmos-3",
    "eclipse-halo",
    "eclipse-halo-2",
    "eclipse-halo-3",
    "celestial-grid",
    "celestial-grid-2",
    "celestial-grid-3",
    "nebula-velvet",
]

SHUFFLE_GROUPS = {
    "shuffle": BG_THEMES,
    "shuffle-midnight": ["midnight-cosmos", "midnight-cosmos-2", "midnight-cosmos-3"],
    "shuffle-eclipse": ["eclipse-halo", "eclipse-halo-2", "eclipse-halo-3"],
    "shuffle-grid": ["celestial-grid", "celestial-grid-2", "celestial-grid-3"],
}

SIGN_META = {
    "Aries": {"glyph": "♈\uFE0E", "motto": "I Am", "element": "Fire"},
    "Taurus": {"glyph": "♉\uFE0E", "motto": "I Have", "element": "Earth"},
    "Gemini": {"glyph": "♊\uFE0E", "motto": "I Think", "element": "Air"},
    "Cancer": {"glyph": "♋\uFE0E", "motto": "I Feel", "element": "Water"},
    "Leo": {"glyph": "♌\uFE0E", "motto": "I Will", "element": "Fire"},
    "Virgo": {"glyph": "♍\uFE0E", "motto": "I Analyze", "element": "Earth"},
    "Libra": {"glyph": "♎\uFE0E", "motto": "I Balance", "element": "Air"},
    "Scorpio": {"glyph": "♏\uFE0E", "motto": "I Desire", "element": "Water"},
    "Sagittarius": {"glyph": "♐\uFE0E", "motto": "I See", "element": "Fire"},
    "Capricorn": {"glyph": "♑\uFE0E", "motto": "I Use", "element": "Earth"},
    "Aquarius": {"glyph": "♒\uFE0E", "motto": "I Know", "element": "Air"},
    "Pisces": {"glyph": "♓\uFE0E", "motto": "I Believe", "element": "Water"},
}

FORMAT_PRESETS = {
    "portrait": {"size": (1080, 1350), "handle": "@_astroinsight_", "mode": "portrait"},
    "ig-portrait": {"size": (1080, 1350), "handle": "@_astroinsight_", "mode": "portrait"},
    "square": {"size": (1080, 1080), "handle": "@_astroinsight_", "mode": "square"},
    "ig-square": {"size": (1080, 1080), "handle": "@_astroinsight_", "mode": "square"},
    "story": {"size": (1080, 1920), "handle": "@_astroinsight_", "mode": "story"},
    "ig-story": {"size": (1080, 1920), "handle": "@_astroinsight_", "mode": "story"},
    "fb-portrait": {"size": (1080, 1350), "handle": "Astro Insight", "mode": "portrait"},
    "fb-square": {"size": (1080, 1080), "handle": "Astro Insight", "mode": "square"},
    "fb-landscape": {"size": (1200, 630), "handle": "Astro Insight", "mode": "landscape_compact"},
    "x-landscape": {"size": (1600, 900), "handle": "@_Astro_Insight_", "mode": "landscape"},
    "x-square": {"size": (1200, 1200), "handle": "@_Astro_Insight_", "mode": "square"},
}

CHROME_CANDIDATES = [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "google-chrome",
    "chromium",
    "chromium-browser",
]


def find_repo_root() -> Path:
    here = Path(__file__).resolve()
    for parent in [here.parent] + list(here.parents):
        if (parent / "js" / "utils.js").exists():
            return parent
    return Path.cwd()


def extract_site_zodiac_assets(repo_root: Path, sign: str) -> dict:
    """Pull ornamental svgIcon and constellation points/links directly from js/utils.js."""
    result = {"svg_icon": None, "points": None, "links": None}
    utils_path = repo_root / "js" / "utils.js"
    if not sign or not utils_path.exists():
        return result

    text = utils_path.read_text(encoding="utf-8", errors="ignore")
    sign_key = sign.strip().title()
    block_match = re.search(
        rf"\b{re.escape(sign_key)}\s*:\s*\{{(.*?)\n\s*\}}", text, re.DOTALL
    )
    if not block_match:
        return result
    block = block_match.group(1)

    svg_m = re.search(r"svgIcon\s*:\s*`(<svg[\s\S]*?</svg>)`", block)
    if svg_m:
        result["svg_icon"] = svg_m.group(1)

    pts_m = re.search(r"points\s*:\s*(\[\[[\s\S]*?\]\])", block)
    lnk_m = re.search(r"links\s*:\s*(\[\[[\s\S]*?\]\])", block)
    if pts_m and lnk_m:
        try:
            result["points"] = json.loads(pts_m.group(1))
            result["links"] = json.loads(lnk_m.group(1))
        except json.JSONDecodeError:
            pass
    return result


def resolve_bg_theme(bg: str, seed_key: str, slide_index: int = 0) -> str:
    if bg in BG_THEMES:
        return bg
    pool = SHUFFLE_GROUPS.get(bg, BG_THEMES)
    seed = int(hashlib.sha256(seed_key.encode("utf-8")).hexdigest()[:8], 16)
    rng = random.Random(seed)
    order = pool[:]
    rng.shuffle(order)
    return order[slide_index % len(order)]


def _sparkle_path(sx: float, sy: float, sz: float) -> str:
    return (
        f"M {sx:.1f} {sy - sz:.1f} "
        f"Q {sx:.1f} {sy:.1f} {sx + sz:.1f} {sy:.1f} "
        f"Q {sx:.1f} {sy:.1f} {sx:.1f} {sy + sz:.1f} "
        f"Q {sx:.1f} {sy:.1f} {sx - sz:.1f} {sy:.1f} "
        f"Q {sx:.1f} {sy:.1f} {sx:.1f} {sy - sz:.1f} Z"
    )


def _constellation_svg(width: int, height: int, assets: dict, opacity_scale: float = 1.0) -> str:
    points = assets.get("points")
    links = assets.get("links")
    if not (points and links):
        return ""
    xs = [p[0] for p in points]
    ys = [p[1] for p in points]
    min_x, max_x = min(xs), max(xs)
    min_y, max_y = min(ys), max(ys)
    span_x = max(max_x - min_x, 1)
    span_y = max(max_y - min_y, 1)
    scale = min((width * 0.62) / span_x, (height * 0.48) / span_y)
    cx_src, cy_src = (min_x + max_x) / 2, (min_y + max_y) / 2
    cx_dst, cy_dst = width * 0.52, height * 0.50

    mapped = [(cx_dst + (p[0] - cx_src) * scale, cy_dst + (p[1] - cy_src) * scale) for p in points]
    out = []
    line_op = 0.13 * opacity_scale
    halo_op = 0.08 * opacity_scale
    star_op = 0.28 * opacity_scale
    for a, b in links:
        if a < len(mapped) and b < len(mapped):
            x1, y1 = mapped[a]
            x2, y2 = mapped[b]
            out.append(
                f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" '
                f'stroke="rgba(212, 175, 55, {line_op:.3f})" stroke-width="1.4" stroke-linecap="round"/>'
            )
    for mx, my in mapped:
        out.append(
            f'<circle cx="{mx:.1f}" cy="{my:.1f}" r="5.5" fill="rgba(212, 175, 55, {halo_op:.3f})"/>'
            f'<circle cx="{mx:.1f}" cy="{my:.1f}" r="2.2" fill="rgba(243, 217, 125, {star_op:.3f})"/>'
        )
    return "".join(out)


def build_background_svg(
    width: int,
    height: int,
    bg_theme: str,
    seed_key: str,
    assets: dict,
    is_template: bool = False,
    frame_inset: int = 38,
) -> str:
    """Create theme-specific celestial backdrop + stardust + frame ornaments SVG layer."""
    seed = int(hashlib.sha256(seed_key.encode("utf-8")).hexdigest()[:8], 16)
    rng = random.Random(seed)
    cx, cy = width / 2, height / 2
    min_dim = min(width, height)
    area_ratio = (width * height) / (1080 * 1350)
    margin = max(20, int(min_dim * 0.03))
    spark_scale = min_dim / 1080.0

    parts = [
        f'<svg class="cosmos-layer" xmlns="http://www.w3.org/2000/svg" '
        f'viewBox="0 0 {width} {height}" width="{width}" height="{height}">'
        '<defs>'
        '<radialGradient id="goldCorona" cx="50%" cy="50%" r="50%">'
        '  <stop offset="68%" stop-color="rgba(212,175,55,0.0)"/>'
        '  <stop offset="86%" stop-color="rgba(212,175,55,0.16)"/>'
        '  <stop offset="93%" stop-color="rgba(245,223,150,0.22)"/>'
        '  <stop offset="100%" stop-color="rgba(212,175,55,0.0)"/>'
        '</radialGradient>'
        '<linearGradient id="archGrad" x1="0%" y1="0%" x2="0%" y2="100%">'
        '  <stop offset="0%" stop-color="rgba(243,217,125,0.45)"/>'
        '  <stop offset="50%" stop-color="rgba(212,175,55,0.22)"/>'
        '  <stop offset="100%" stop-color="rgba(212,175,55,0.34)"/>'
        '</linearGradient>'
        '<linearGradient id="diagMist" x1="0%" y1="0%" x2="100%" y2="100%">'
        '  <stop offset="0%" stop-color="rgba(139,92,246,0.22)"/>'
        '  <stop offset="48%" stop-color="rgba(212,175,55,0.16)"/>'
        '  <stop offset="100%" stop-color="rgba(243,217,125,0.24)"/>'
        '</linearGradient>'
        '<filter id="nebulaBlur" x="-30%" y="-30%" width="160%" height="160%">'
        '  <feGaussianBlur stdDeviation="52"/>'
        '</filter>'
        '</defs>'
    ]

    # --- Theme 1: MIDNIGHT COSMOS (Classic Astro Insight) ---
    if bg_theme == "midnight-cosmos":
        star_count = max(65, min(140, int(95 * area_ratio)))
        for _ in range(star_count):
            x = rng.uniform(margin, width - margin)
            y = rng.uniform(margin, height - margin)
            in_core = abs(x - cx) / cx < 0.62 and abs(y - cy) / cy < 0.54
            r = rng.uniform(0.7, 1.9 if not in_core else 1.15)
            op = rng.uniform(0.08, 0.20) if in_core else rng.uniform(0.18, 0.55)
            fill = f"rgba(212,175,55,{op:.2f})" if rng.random() < 0.38 else f"rgba(248,250,252,{op:.2f})"
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{fill}"/>')

        for sx, sy, sz, op in [
            (width * 0.13, height * 0.19, 6.5 * spark_scale, 0.42),
            (width * 0.87, height * 0.22, 5.5 * spark_scale, 0.36),
            (width * 0.85, height * 0.80, 6.5 * spark_scale, 0.40),
            (width * 0.14, height * 0.78, 5.0 * spark_scale, 0.32),
        ]:
            parts.append(f'<path d="{_sparkle_path(sx, sy, max(3.6, min(7.5, sz)))}" fill="rgba(212,175,55,{op:.2f})"/>')

        if assets.get("points"):
            parts.append(_constellation_svg(width, height, assets))
        elif is_template:
            r_outer = min_dim * 0.34
            r_inner = r_outer * 0.86
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_outer:.1f}" fill="none" stroke="rgba(212,175,55,0.08)" stroke-width="1.2"/>')
            parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_inner:.1f}" fill="none" stroke="rgba(212,175,55,0.055)" stroke-width="1" stroke-dasharray="4 10"/>')
            for deg in range(0, 360, 45):
                rad = math.radians(deg)
                px, py = cx + r_outer * math.cos(rad), cy + r_outer * math.sin(rad)
                parts.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="{2.6 if deg % 90 == 0 else 1.5}" fill="rgba(212,175,55,{0.20 if deg % 90 == 0 else 0.11})"/>')

    # --- Theme 2: ECLIPSE HALO (Obsidian + Golden Eclipse Corona + Luxury Tarot Arch) ---
    elif bg_theme == "eclipse-halo":
        # Luminous soft golden solar-eclipse ring behind center (sized cleanly inside header/footer)
        r_eclipse = min_dim * (0.295 if width > height else 0.355)
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_eclipse * 1.18:.1f}" fill="url(#goldCorona)"/>')
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_eclipse:.1f}" fill="rgba(5,7,10,0.45)" stroke="rgba(232,199,104,0.22)" stroke-width="1.4"/>')
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_eclipse * 1.045:.1f}" fill="none" stroke="rgba(212,175,55,0.10)" stroke-width="1" stroke-dasharray="2 8"/>')

        # Delicate crescent & micro-rays at top and bottom of eclipse ring
        for sign_y in (-1, 1):
            py = cy + sign_y * (r_eclipse + 16 * spark_scale)
            parts.append(f'<path d="{_sparkle_path(cx, py, max(4.2, 6.2 * spark_scale))}" fill="rgba(243,217,125,0.52)"/>')

        # Luxury arched tarot inner border (or chamfered arch on wide landscape)
        pad = frame_inset
        x0, y0, x1, y1 = pad, pad, width - pad, height - pad
        if height >= width:
            arch_r = min((x1 - x0) * 0.24, 175)
            d_outer = (
                f"M {x0} {y0 + arch_r} "
                f"Q {x0} {y0} {x0 + arch_r} {y0} "
                f"L {x1 - arch_r} {y0} "
                f"Q {x1} {y0} {x1} {y0 + arch_r} "
                f"L {x1} {y1 - 14} Q {x1} {y1} {x1 - 14} {y1} "
                f"L {x0 + 14} {y1} Q {x0} {y1} {x0} {y1 - 14} Z"
            )
            in_p = pad + 11
            ix0, iy0, ix1, iy1 = in_p, in_p, width - in_p, height - in_p
            ir = max(24, arch_r - 12)
            d_inner = (
                f"M {ix0} {iy0 + ir} "
                f"Q {ix0} {iy0} {ix0 + ir} {iy0} "
                f"L {ix1 - ir} {iy0} "
                f"Q {ix1} {iy0} {ix1} {iy0 + ir} "
                f"L {ix1} {iy1 - 10} Q {ix1} {iy1} {ix1 - 10} {iy1} "
                f"L {ix0 + 10} {iy1} Q {ix0} {iy1} {ix0} {iy1 - 10} Z"
            )
            parts.append(f'<path d="{d_outer}" fill="none" stroke="url(#archGrad)" stroke-width="1.35"/>')
            parts.append(f'<path d="{d_inner}" fill="none" stroke="rgba(212,175,55,0.13)" stroke-width="1"/>')
        else:
            # Elegant scalloped-corner frame for landscape Facebook/X
            r_c = min(44, int(min_dim * 0.065))
            d_land = (
                f"M {x0 + r_c} {y0} L {x1 - r_c} {y0} "
                f"A {r_c} {r_c} 0 0 0 {x1} {y0 + r_c} "
                f"L {x1} {y1 - r_c} "
                f"A {r_c} {r_c} 0 0 0 {x1 - r_c} {y1} "
                f"L {x0 + r_c} {y1} "
                f"A {r_c} {r_c} 0 0 0 {x0} {y1 - r_c} "
                f"L {x0} {y0 + r_c} "
                f"A {r_c} {r_c} 0 0 0 {x0 + r_c} {y0} Z"
            )
            parts.append(f'<path d="{d_land}" fill="none" stroke="url(#archGrad)" stroke-width="1.35"/>')
            parts.append(f'<rect x="{x0 + 12}" y="{y0 + 12}" width="{x1 - x0 - 24}" height="{y1 - y0 - 24}" rx="4" fill="none" stroke="rgba(212,175,55,0.11)" stroke-width="1"/>')

        # Fine golden dust concentrated softly around outer sky
        star_count = max(60, min(120, int(85 * area_ratio)))
        for _ in range(star_count):
            x = rng.uniform(margin, width - margin)
            y = rng.uniform(margin, height - margin)
            dist = math.hypot(x - cx, y - cy)
            op = rng.uniform(0.06, 0.14) if dist < r_eclipse * 0.9 else rng.uniform(0.16, 0.48)
            r = rng.uniform(0.65, 1.55)
            fill = f"rgba(243,217,125,{op:.2f})" if rng.random() < 0.65 else f"rgba(248,250,252,{op:.2f})"
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{fill}"/>')

        if assets.get("points"):
            parts.append(_constellation_svg(width, height, assets, opacity_scale=0.85))

    # --- Theme 3: NEBULA VELVET (Nocturnal Indigo-Plum Mist + Art-Deco Corner Brackets + Stardust Stream) ---
    elif bg_theme == "nebula-velvet":
        # Soft feathered diagonal Milky Way nebula veil + subtle golden orbital whisper
        arc_d = f"M {-width*0.08:.1f} {height*0.80:.1f} Q {width*0.48:.1f} {height*0.46:.1f} {width*1.08:.1f} {height*0.16:.1f}"
        parts.append(
            f'<path d="{arc_d}" fill="none" stroke="url(#diagMist)" '
            f'stroke-width="{min_dim * 0.24:.1f}" stroke-linecap="round" filter="url(#nebulaBlur)"/>'
        )
        parts.append(f'<path d="{arc_d}" fill="none" stroke="rgba(212,175,55,0.09)" stroke-width="1" stroke-dasharray="3 14"/>')

        # Clustered stardust along the diagonal galaxy band + gentle ambient stars
        star_count = max(85, min(160, int(115 * area_ratio)))
        for i in range(star_count):
            if i < star_count * 0.55:
                t = rng.uniform(0.02, 0.98)
                bx = (1 - t) ** 2 * (-width * 0.05) + 2 * (1 - t) * t * (width * 0.48) + t ** 2 * (width * 1.05)
                by = (1 - t) ** 2 * (height * 0.78) + 2 * (1 - t) * t * (height * 0.42) + t ** 2 * (height * 0.18)
                x = bx + rng.gauss(0, min_dim * 0.085)
                y = by + rng.gauss(0, min_dim * 0.085)
            else:
                x = rng.uniform(margin, width - margin)
                y = rng.uniform(margin, height - margin)
            in_core = abs(x - cx) / cx < 0.58 and abs(y - cy) / cy < 0.48
            r = rng.uniform(0.6, 1.85 if not in_core else 1.1)
            op = rng.uniform(0.07, 0.19) if in_core else rng.uniform(0.18, 0.58)
            fill = f"rgba(245,223,150,{op:.2f})" if rng.random() < 0.55 else f"rgba(226,232,240,{op:.2f})"
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{fill}"/>')

        # Minimalist Art-Deco L-shaped gold corner brackets (open sides for modern airy look)
        pad = frame_inset
        arm = max(46, int(min_dim * 0.095))
        arm_in = int(arm * 0.62)
        in_p = pad + 10
        corners = [
            (pad, pad, 1, 1),
            (width - pad, pad, -1, 1),
            (pad, height - pad, 1, -1),
            (width - pad, height - pad, -1, -1),
        ]
        for x, y, dx, dy in corners:
            parts.append(
                f'<path d="M {x} {y + dy * arm} L {x} {y} L {x + dx * arm} {y}" '
                f'fill="none" stroke="rgba(212,175,55,0.52)" stroke-width="1.6"/>'
            )
            ix, iy = x + dx * 10, y + dy * 10
            parts.append(
                f'<path d="M {ix} {iy + dy * arm_in} L {ix} {iy} L {ix + dx * arm_in} {iy}" '
                f'fill="none" stroke="rgba(212,175,55,0.22)" stroke-width="1"/>'
            )
            # Tiny diamond jewel at corner vertex
            parts.append(f'<path d="{_sparkle_path(x, y, 5.5)}" fill="rgba(243,217,125,0.82)"/>')

        for sx, sy, sz, op in [
            (width * 0.16, height * 0.24, 6.0 * spark_scale, 0.44),
            (width * 0.84, height * 0.74, 6.2 * spark_scale, 0.44),
            (width * 0.78, height * 0.20, 4.8 * spark_scale, 0.34),
            (width * 0.22, height * 0.82, 4.8 * spark_scale, 0.34),
        ]:
            parts.append(f'<path d="{_sparkle_path(sx, sy, max(3.6, min(7.2, sz)))}" fill="rgba(243,217,125,{op:.2f})"/>')

        if assets.get("points"):
            parts.append(_constellation_svg(width, height, assets, opacity_scale=0.95))

    # --- Theme 4: CELESTIAL GRID (Antique Observatory Star-Chart + Meridian Arcs + Diamond Dividers) ---
    elif bg_theme == "celestial-grid":
        # Refined concentric celestial coordinate rings & degree ticks
        r1 = min_dim * (0.335 if width > height else 0.43)
        r2 = r1 * 0.82
        r3 = r1 * 0.64
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r1:.1f}" fill="none" stroke="rgba(212,175,55,0.145)" stroke-width="1.15"/>')
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r2:.1f}" fill="none" stroke="rgba(212,175,55,0.105)" stroke-width="1" stroke-dasharray="2 9"/>')
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r3:.1f}" fill="none" stroke="rgba(212,175,55,0.075)" stroke-width="1"/>')

        # 36 subtle degree ticks around outer celestial wheel (10-degree intervals)
        for deg in range(0, 360, 10):
            rad = math.radians(deg)
            is_major = deg % 30 == 0
            tick_len = 13 if is_major else 6
            op = 0.30 if is_major else 0.14
            x1 = cx + (r1 - tick_len) * math.cos(rad)
            y1 = cy + (r1 - tick_len) * math.sin(rad)
            x2 = cx + r1 * math.cos(rad)
            y2 = cy + r1 * math.sin(rad)
            parts.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="rgba(212,175,55,{op})" stroke-width="1.15"/>')

        # Subtle horizontal & vertical meridian hairlines (broken in the middle & clear of header/footer!)
        gap_x = r1 + 14
        gap_y = r1 + 14
        if width - frame_inset > cx + gap_x + 20:
            parts.append(f'<line x1="{frame_inset}" y1="{cy:.1f}" x2="{cx - gap_x:.1f}" y2="{cy:.1f}" stroke="rgba(212,175,55,0.18)" stroke-width="1"/>')
            parts.append(f'<line x1="{cx + gap_x:.1f}" y1="{cy:.1f}" x2="{width - frame_inset}" y2="{cy:.1f}" stroke="rgba(212,175,55,0.18)" stroke-width="1"/>')
        if height > width and (cy - gap_y) > (frame_inset + 95):
            parts.append(f'<line x1="{cx:.1f}" y1="{frame_inset + 82}" x2="{cx:.1f}" y2="{cy - gap_y:.1f}" stroke="rgba(212,175,55,0.15)" stroke-width="1"/>')
            parts.append(f'<line x1="{cx:.1f}" y1="{cy + gap_y:.1f}" x2="{cx:.1f}" y2="{height - frame_inset - 76}" stroke="rgba(212,175,55,0.15)" stroke-width="1"/>')

        # Top & Bottom horizontal luxury grimoire dividers (open left/right edges!)
        y_top = frame_inset
        y_bot = height - frame_inset
        bar_pad = frame_inset + 24
        for y_bar in (y_top, y_bot):
            parts.append(f'<line x1="{bar_pad}" y1="{y_bar}" x2="{cx - 24}" y2="{y_bar}" stroke="rgba(212,175,55,0.34)" stroke-width="1.2"/>')
            parts.append(f'<line x1="{cx + 24}" y1="{y_bar}" x2="{width - bar_pad}" y2="{y_bar}" stroke="rgba(212,175,55,0.34)" stroke-width="1.2"/>')
            parts.append(f'<path d="{_sparkle_path(cx, y_bar, 6.2)}" fill="rgba(243,217,125,0.78)"/>')
            parts.append(f'<circle cx="{bar_pad}" cy="{y_bar}" r="2.2" fill="rgba(212,175,55,0.55)"/>')
            parts.append(f'<circle cx="{width - bar_pad}" cy="{y_bar}" r="2.2" fill="rgba(212,175,55,0.55)"/>')

        # Fine vertical side accent lines (centered softly along left & right edges)
        side_h = (height - frame_inset * 2) * 0.56
        sy0 = cy - side_h / 2
        sy1 = cy + side_h / 2
        for x_side in (frame_inset, width - frame_inset):
            parts.append(f'<line x1="{x_side}" y1="{sy0:.1f}" x2="{x_side}" y2="{sy1:.1f}" stroke="rgba(212,175,55,0.16)" stroke-width="1"/>')
            parts.append(f'<circle cx="{x_side}" cy="{cy:.1f}" r="2.8" fill="rgba(212,175,55,0.48)"/>')

        # Sparse refined stars
        star_count = max(55, min(115, int(75 * area_ratio)))
        for _ in range(star_count):
            x = rng.uniform(margin, width - margin)
            y = rng.uniform(margin, height - margin)
            in_core = abs(x - cx) / cx < 0.58 and abs(y - cy) / cy < 0.50
            r = rng.uniform(0.65, 1.65 if not in_core else 1.05)
            op = rng.uniform(0.06, 0.16) if in_core else rng.uniform(0.16, 0.45)
            fill = f"rgba(212,175,55,{op:.2f})" if rng.random() < 0.45 else f"rgba(248,250,252,{op:.2f})"
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{fill}"/>')

        if assets.get("points"):
            parts.append(_constellation_svg(width, height, assets, opacity_scale=0.9))

    # --- Theme 1B: MIDNIGHT COSMOS 2 (Chamfered Octagonal Gold Frame + Corner Constellations + Crescent Crest) ---
    elif bg_theme == "midnight-cosmos-2":
        pad = frame_inset
        x0, y0, x1, y1 = pad, pad, width - pad, height - pad
        ch = max(24, int(min_dim * 0.048))
        d_oct = (
            f"M {x0 + ch} {y0} L {x1 - ch} {y0} L {x1} {y0 + ch} L {x1} {y1 - ch} "
            f"L {x1 - ch} {y1} L {x0 + ch} {y1} L {x0} {y1 - ch} L {x0} {y0 + ch} Z"
        )
        in_p = pad + 11
        ix0, iy0, ix1, iy1 = in_p, in_p, width - in_p, height - in_p
        ich = max(18, ch - 6)
        d_oct_in = (
            f"M {ix0 + ich} {iy0} L {ix1 - ich} {iy0} L {ix1} {iy0 + ich} L {ix1} {iy1 - ich} "
            f"L {ix1 - ich} {iy1} L {ix0 + ich} {iy1} L {ix0} {iy1 - ich} L {ix0} {iy0 + ich} Z"
        )
        parts.append(f'<path d="{d_oct}" fill="none" stroke="rgba(212,175,55,0.34)" stroke-width="1.35"/>')
        parts.append(f'<path d="{d_oct_in}" fill="none" stroke="rgba(212,175,55,0.14)" stroke-width="1"/>')

        # Corner filigree sparkle dots along chamfer midpoints
        for mx, my in [
            (x0 + ch / 2, y0 + ch / 2),
            (x1 - ch / 2, y0 + ch / 2),
            (x0 + ch / 2, y1 - ch / 2),
            (x1 - ch / 2, y1 - ch / 2),
        ]:
            parts.append(f'<path d="{_sparkle_path(mx, my, 5.2)}" fill="rgba(243,217,125,0.75)"/>')

        # Delicate corner mini-constellation chains tucked cleanly in outer quadrants
        corner_chains = [
            [(width * 0.11, height * 0.16), (width * 0.16, height * 0.21), (width * 0.13, height * 0.28), (width * 0.20, height * 0.24)],
            [(width * 0.89, height * 0.17), (width * 0.83, height * 0.22), (width * 0.87, height * 0.29)],
            [(width * 0.12, height * 0.82), (width * 0.18, height * 0.77), (width * 0.15, height * 0.71)],
            [(width * 0.88, height * 0.83), (width * 0.82, height * 0.78), (width * 0.86, height * 0.72), (width * 0.79, height * 0.75)],
        ]
        for chain in corner_chains:
            for i in range(len(chain) - 1):
                parts.append(
                    f'<line x1="{chain[i][0]:.1f}" y1="{chain[i][1]:.1f}" '
                    f'x2="{chain[i+1][0]:.1f}" y2="{chain[i+1][1]:.1f}" '
                    f'stroke="rgba(212,175,55,0.16)" stroke-width="1"/>'
                )
            for px, py in chain:
                parts.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="2.0" fill="rgba(243,217,125,0.45)"/>')

        # Crisp waxing crescent moon crest beneath header using exact SVG mask
        if height >= width * 0.85:
            mc_y = y0 + max(112, int(height * 0.115))
            mc_r = max(9.5, 11.5 * spark_scale)
            parts.append(
                f'<defs><mask id="crescentMask">'
                f'<rect x="{cx - mc_r*2:.1f}" y="{mc_y - mc_r*2:.1f}" width="{mc_r*4:.1f}" height="{mc_r*4:.1f}" fill="black"/>'
                f'<circle cx="{cx:.1f}" cy="{mc_y:.1f}" r="{mc_r:.1f}" fill="white"/>'
                f'<circle cx="{cx + mc_r*0.46:.1f}" cy="{mc_y - mc_r*0.18:.1f}" r="{mc_r*0.86:.1f}" fill="black"/>'
                f'</mask></defs>'
                f'<circle cx="{cx:.1f}" cy="{mc_y:.1f}" r="{mc_r:.1f}" fill="rgba(232,199,104,0.72)" mask="url(#crescentMask)"/>'
            )
            parts.append(f'<line x1="{cx - 78}" y1="{mc_y:.1f}" x2="{cx - 24}" y2="{mc_y:.1f}" stroke="rgba(212,175,55,0.28)" stroke-width="1"/>')
            parts.append(f'<line x1="{cx + 24}" y1="{mc_y:.1f}" x2="{cx + 78}" y2="{mc_y:.1f}" stroke="rgba(212,175,55,0.28)" stroke-width="1"/>')

        star_count = max(70, min(145, int(105 * area_ratio)))
        for _ in range(star_count):
            x = rng.uniform(margin, width - margin)
            y = rng.uniform(margin, height - margin)
            in_core = abs(x - cx) / cx < 0.60 and abs(y - cy) / cy < 0.52
            r = rng.uniform(0.65, 1.8 if not in_core else 1.1)
            op = rng.uniform(0.07, 0.18) if in_core else rng.uniform(0.18, 0.56)
            fill = f"rgba(243,217,125,{op:.2f})" if rng.random() < 0.48 else f"rgba(248,250,252,{op:.2f})"
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{fill}"/>')

        if assets.get("points"):
            parts.append(_constellation_svg(width, height, assets, opacity_scale=0.92))

    # --- Theme 1C: MIDNIGHT COSMOS 3 (Royal Sapphire Vault + Twin Fluted Gold Side Pillars + Horizon Gleam) ---
    elif bg_theme == "midnight-cosmos-3":
        pad = frame_inset
        x0, y0, x1, y1 = pad, pad, width - pad, height - pad
        pillar_top = y0 + max(36, int(height * 0.055))
        pillar_bot = y1 - max(36, int(height * 0.055))

        # Twin vertical double gold pillars along left & right edges capped with diamond finials
        for px, sign_dir in ((x0, 1), (x1, -1)):
            px_in = px + sign_dir * 10
            parts.append(f'<line x1="{px}" y1="{pillar_top}" x2="{px}" y2="{pillar_bot}" stroke="rgba(212,175,55,0.36)" stroke-width="1.35"/>')
            parts.append(f'<line x1="{px_in}" y1="{pillar_top + 18}" x2="{px_in}" y2="{pillar_bot - 18}" stroke="rgba(212,175,55,0.16)" stroke-width="1"/>')
            parts.append(f'<path d="{_sparkle_path(px, pillar_top - 10, 5.8)}" fill="rgba(243,217,125,0.78)"/>')
            parts.append(f'<path d="{_sparkle_path(px, pillar_bot + 10, 5.8)}" fill="rgba(243,217,125,0.78)"/>')
            # Center diamond accent on each side pillar
            parts.append(f'<path d="{_sparkle_path(px, cy, 4.4)}" fill="rgba(212,175,55,0.62)"/>')

        # Graceful subtle top & bottom curved celestial canopy arcs
        arc_span = min(width * 0.34, 340)
        arc_dip = max(14, int(min_dim * 0.024))
        parts.append(
            f'<path d="M {cx - arc_span:.1f} {y0 + arc_dip:.1f} Q {cx:.1f} {y0 - arc_dip*0.4:.1f} {cx + arc_span:.1f} {y0 + arc_dip:.1f}" '
            f'fill="none" stroke="rgba(212,175,55,0.28)" stroke-width="1.2"/>'
        )
        parts.append(
            f'<path d="M {cx - arc_span:.1f} {y1 - arc_dip:.1f} Q {cx:.1f} {y1 + arc_dip*0.4:.1f} {cx + arc_span:.1f} {y1 - arc_dip:.1f}" '
            f'fill="none" stroke="rgba(212,175,55,0.28)" stroke-width="1.2"/>'
        )
        for ex in (cx - arc_span, cx + arc_span):
            parts.append(f'<circle cx="{ex:.1f}" cy="{y0 + arc_dip:.1f}" r="2.2" fill="rgba(212,175,55,0.52)"/>')
            parts.append(f'<circle cx="{ex:.1f}" cy="{y1 - arc_dip:.1f}" r="2.2" fill="rgba(212,175,55,0.52)"/>')

        # Soft celestial diamond horizon aura in background center
        dw = min(width * 0.38, 390)
        dh = min(height * 0.32, 390)
        parts.append(
            f'<path d="M {cx:.1f} {cy - dh:.1f} L {cx + dw:.1f} {cy:.1f} L {cx:.1f} {cy + dh:.1f} L {cx - dw:.1f} {cy:.1f} Z" '
            f'fill="none" stroke="rgba(212,175,55,0.085)" stroke-width="1.1"/>'
        )

        star_count = max(75, min(145, int(100 * area_ratio)))
        for _ in range(star_count):
            x = rng.uniform(margin, width - margin)
            y = rng.uniform(margin, height - margin)
            in_core = abs(x - cx) / cx < 0.58 and abs(y - cy) / cy < 0.50
            r = rng.uniform(0.65, 1.85 if not in_core else 1.1)
            op = rng.uniform(0.08, 0.19) if in_core else rng.uniform(0.20, 0.58)
            fill = f"rgba(212,175,55,{op:.2f})" if rng.random() < 0.42 else f"rgba(248,250,252,{op:.2f})"
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{fill}"/>')

        for sx, sy, sz, op in [
            (width * 0.18, height * 0.22, 5.5 * spark_scale, 0.45),
            (width * 0.82, height * 0.22, 5.5 * spark_scale, 0.45),
            (width * 0.18, height * 0.78, 5.5 * spark_scale, 0.45),
            (width * 0.82, height * 0.78, 5.5 * spark_scale, 0.45),
        ]:
            parts.append(f'<path d="{_sparkle_path(sx, sy, max(3.5, min(6.8, sz)))}" fill="rgba(243,217,125,{op:.2f})"/>')

        if assets.get("points"):
            parts.append(_constellation_svg(width, height, assets, opacity_scale=0.92))

    # --- Theme 2B: ECLIPSE HALO 2 (Crescent Lunar-Solar Eclipse + Sunburst Rays + Pointed Arch Frame) ---
    elif bg_theme == "eclipse-halo-2":
        r_eclipse = min_dim * (0.285 if width > height else 0.345)
        # Offset luminous golden disc behind centered obsidian moon -> glowing waxing crescent rim!
        offset_x = r_eclipse * 0.115
        offset_y = -r_eclipse * 0.05
        parts.append(
            f'<circle cx="{cx + offset_x:.1f}" cy="{cy + offset_y:.1f}" r="{r_eclipse * 1.16:.1f}" fill="url(#goldCorona)"/>'
        )
        parts.append(
            f'<circle cx="{cx + offset_x:.1f}" cy="{cy + offset_y:.1f}" r="{r_eclipse:.1f}" '
            f'fill="rgba(232,199,104,0.16)" stroke="rgba(245,223,150,0.34)" stroke-width="1.3"/>'
        )
        # Overlapping dark lunar umbra disc creating crisp crescent glow on right edge
        parts.append(
            f'<circle cx="{cx - offset_x * 0.65:.1f}" cy="{cy + offset_y * 0.5:.1f}" r="{r_eclipse * 0.96:.1f}" '
            f'fill="#060810" stroke="rgba(212,175,55,0.14)" stroke-width="1"/>'
        )

        # Delicate sunburst light rays fanning softly above & below eclipse
        for base_angle in (-90, 90):
            for delta in (-28, -14, 0, 14, 28):
                rad = math.radians(base_angle + delta)
                ray_inner = r_eclipse * 1.08
                ray_outer = r_eclipse * (1.24 if delta == 0 else (1.19 if abs(delta) == 14 else 1.15))
                if cy + ray_outer * math.sin(rad) > frame_inset + 62 and cy + ray_outer * math.sin(rad) < height - frame_inset - 62:
                    x1r = cx + ray_inner * math.cos(rad)
                    y1r = cy + ray_inner * math.sin(rad)
                    x2r = cx + ray_outer * math.cos(rad)
                    y2r = cy + ray_outer * math.sin(rad)
                    op = 0.42 if delta == 0 else 0.22
                    parts.append(f'<line x1="{x1r:.1f}" y1="{y1r:.1f}" x2="{x2r:.1f}" y2="{y2r:.1f}" stroke="rgba(243,217,125,{op})" stroke-width="1.2" stroke-linecap="round"/>')

        # Pointed Gothic-celestial arch frame (portrait/square) or chamfered temple frame (landscape)
        pad = frame_inset
        x0, y0, x1, y1 = pad, pad, width - pad, height - pad
        if height >= width:
            shoulder_y = y0 + min((x1 - x0) * 0.22, 165)
            d_gothic = (
                f"M {cx} {y0} "
                f"Q {x1 - (x1-x0)*0.08} {y0 + (shoulder_y-y0)*0.18} {x1} {shoulder_y} "
                f"L {x1} {y1 - 12} Q {x1} {y1} {x1 - 12} {y1} "
                f"L {x0 + 12} {y1} Q {x0} {y1} {x0} {y1 - 12} "
                f"L {x0} {shoulder_y} "
                f"Q {x0 + (x1-x0)*0.08} {y0 + (shoulder_y-y0)*0.18} {cx} {y0} Z"
            )
            parts.append(f'<path d="{d_gothic}" fill="none" stroke="url(#archGrad)" stroke-width="1.4"/>')
            parts.append(f'<path d="{_sparkle_path(cx, y0, 6.2)}" fill="rgba(243,217,125,0.85)"/>')
            parts.append(f'<rect x="{x0 + 12}" y="{shoulder_y}" width="{x1 - x0 - 24}" height="{y1 - shoulder_y - 12}" fill="none" stroke="rgba(212,175,55,0.09)" stroke-width="1"/>')
        else:
            ch = min(46, int(min_dim * 0.07))
            d_temple = (
                f"M {x0 + ch} {y0} L {x1 - ch} {y0} L {x1} {y0 + ch} L {x1} {y1 - ch} "
                f"L {x1 - ch} {y1} L {x0 + ch} {y1} L {x0} {y1 - ch} L {x0} {y0 + ch} Z"
            )
            parts.append(f'<path d="{d_temple}" fill="none" stroke="url(#archGrad)" stroke-width="1.35"/>')
            parts.append(f'<path d="{_sparkle_path(cx, y0, 5.5)}" fill="rgba(243,217,125,0.80)"/>')
            parts.append(f'<path d="{_sparkle_path(cx, y1, 5.5)}" fill="rgba(243,217,125,0.80)"/>')

        star_count = max(55, min(115, int(80 * area_ratio)))
        for _ in range(star_count):
            x = rng.uniform(margin, width - margin)
            y = rng.uniform(margin, height - margin)
            dist = math.hypot(x - cx, y - cy)
            op = rng.uniform(0.05, 0.12) if dist < r_eclipse * 0.92 else rng.uniform(0.16, 0.48)
            r = rng.uniform(0.65, 1.55)
            fill = f"rgba(243,217,125,{op:.2f})" if rng.random() < 0.70 else f"rgba(248,250,252,{op:.2f})"
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{fill}"/>')

        if assets.get("points"):
            parts.append(_constellation_svg(width, height, assets, opacity_scale=0.82))

    # --- Theme 2C: ECLIPSE HALO 3 (Dual Nested Eclipse + Diamond Halo + Scalloped Jewel Frame) ---
    elif bg_theme == "eclipse-halo-3":
        r_out = min_dim * (0.31 if width > height else 0.37)
        r_in = r_out * 0.78
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_out * 1.15:.1f}" fill="url(#goldCorona)"/>')
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_out:.1f}" fill="rgba(4,5,9,0.38)" stroke="rgba(212,175,55,0.22)" stroke-width="1.15"/>')
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_in:.1f}" fill="rgba(4,5,9,0.30)" stroke="rgba(243,217,125,0.28)" stroke-width="1.35"/>')

        # Inscribed golden diamond halo touching outer eclipse cardinal flares
        dr = r_out * 1.03
        parts.append(
            f'<path d="M {cx:.1f} {cy - dr:.1f} L {cx + dr:.1f} {cy:.1f} L {cx:.1f} {cy + dr:.1f} L {cx - dr:.1f} {cy:.1f} Z" '
            f'fill="none" stroke="rgba(212,175,55,0.16)" stroke-width="1.1"/>'
        )
        for fx, fy in [(cx, cy - dr), (cx + dr, cy), (cx, cy + dr), (cx - dr, cy)]:
            parts.append(f'<path d="{_sparkle_path(fx, fy, max(4.2, 6.0 * spark_scale))}" fill="rgba(245,223,150,0.68)"/>')

        # Scalloped jewel-corner frame (all aspect ratios)
        pad = frame_inset
        x0, y0, x1, y1 = pad, pad, width - pad, height - pad
        rc = max(24, min(46, int(min_dim * 0.044)))
        d_scal = (
            f"M {x0 + rc} {y0} L {x1 - rc} {y0} "
            f"A {rc} {rc} 0 0 0 {x1} {y0 + rc} "
            f"L {x1} {y1 - rc} "
            f"A {rc} {rc} 0 0 0 {x1 - rc} {y1} "
            f"L {x0 + rc} {y1} "
            f"A {rc} {rc} 0 0 0 {x0} {y1 - rc} "
            f"L {x0} {y0 + rc} "
            f"A {rc} {rc} 0 0 0 {x0 + rc} {y0} Z"
        )
        parts.append(f'<path d="{d_scal}" fill="none" stroke="url(#archGrad)" stroke-width="1.4"/>')
        for cx_d, cy_d in [(x0 + rc * 0.45, y0 + rc * 0.45), (x1 - rc * 0.45, y0 + rc * 0.45), (x0 + rc * 0.45, y1 - rc * 0.45), (x1 - rc * 0.45, y1 - rc * 0.45)]:
            parts.append(f'<circle cx="{cx_d:.1f}" cy="{cy_d:.1f}" r="2.6" fill="rgba(243,217,125,0.65)"/>')

        star_count = max(60, min(115, int(82 * area_ratio)))
        for _ in range(star_count):
            x = rng.uniform(margin, width - margin)
            y = rng.uniform(margin, height - margin)
            dist = math.hypot(x - cx, y - cy)
            op = rng.uniform(0.05, 0.13) if dist < r_in else rng.uniform(0.16, 0.46)
            r = rng.uniform(0.65, 1.55)
            fill = f"rgba(243,217,125,{op:.2f})" if rng.random() < 0.62 else f"rgba(248,250,252,{op:.2f})"
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{fill}"/>')

        if assets.get("points"):
            parts.append(_constellation_svg(width, height, assets, opacity_scale=0.84))

    # --- Theme 4B: CELESTIAL GRID 2 (Equatorial Astrolabe + Tilted Elliptical Orbits + Corner Crosshairs) ---
    elif bg_theme == "celestial-grid-2":
        rx = min(width * 0.38, min_dim * (0.46 if width > height else 0.45))
        ry = min(height * 0.25, min_dim * (0.21 if width > height else 0.24))
        r_mid = min_dim * (0.29 if width > height else 0.33)

        # Subtle central planetary sphere outline + twin tilted elliptical orbits (+24 deg and -24 deg)
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_mid:.1f}" fill="none" stroke="rgba(212,175,55,0.11)" stroke-width="1" stroke-dasharray="3 8"/>')
        for tilt in (24, -24):
            parts.append(
                f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" '
                f'transform="rotate({tilt} {cx:.1f} {cy:.1f})" fill="none" stroke="rgba(212,175,55,0.19)" stroke-width="1.15"/>'
            )
            # Orbiting star-planet jewels at left & right apogee of each ellipse
            rad_t = math.radians(tilt)
            for sgn in (-1, 1):
                px = cx + sgn * rx * math.cos(rad_t)
                py = cy + sgn * rx * math.sin(rad_t)
                parts.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="5.5" fill="rgba(212,175,55,0.14)"/>')
                parts.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="2.6" fill="rgba(245,223,150,0.72)"/>')

        # 12 zodiac house radial tick markers around central circle
        for deg in range(0, 360, 30):
            rad = math.radians(deg)
            x1t = cx + (r_mid - 8) * math.cos(rad)
            y1t = cy + (r_mid - 8) * math.sin(rad)
            x2t = cx + (r_mid + 8) * math.cos(rad)
            y2t = cy + (r_mid + 8) * math.sin(rad)
            parts.append(f'<line x1="{x1t:.1f}" y1="{y1t:.1f}" x2="{x2t:.1f}" y2="{y2t:.1f}" stroke="rgba(212,175,55,0.22)" stroke-width="1.1"/>')

        # Precision astronomical corner crosshair sights + dotted horizon rules
        pad = frame_inset
        arm = max(24, int(min_dim * 0.038))
        for kx, ky in [(pad + 14, pad + 14), (width - pad - 14, pad + 14), (pad + 14, height - pad - 14), (width - pad - 14, height - pad - 14)]:
            parts.append(f'<line x1="{kx - arm}" y1="{ky}" x2="{kx + arm}" y2="{ky}" stroke="rgba(212,175,55,0.36)" stroke-width="1.2"/>')
            parts.append(f'<line x1="{kx}" y1="{ky - arm}" x2="{kx}" y2="{ky + arm}" stroke="rgba(212,175,55,0.36)" stroke-width="1.2"/>')
            parts.append(f'<circle cx="{kx}" cy="{ky}" r="4.5" fill="none" stroke="rgba(243,217,125,0.58)" stroke-width="1.1"/>')

        # Fine top & bottom dashed observatory scale rules
        parts.append(f'<line x1="{pad + 70}" y1="{pad + 14}" x2="{width - pad - 70}" y2="{pad + 14}" stroke="rgba(212,175,55,0.16)" stroke-width="1" stroke-dasharray="4 8"/>')
        parts.append(f'<line x1="{pad + 70}" y1="{height - pad - 14}" x2="{width - pad - 70}" y2="{height - pad - 14}" stroke="rgba(212,175,55,0.16)" stroke-width="1" stroke-dasharray="4 8"/>')

        star_count = max(60, min(115, int(80 * area_ratio)))
        for _ in range(star_count):
            x = rng.uniform(margin, width - margin)
            y = rng.uniform(margin, height - margin)
            in_core = abs(x - cx) / cx < 0.56 and abs(y - cy) / cy < 0.48
            r = rng.uniform(0.65, 1.6 if not in_core else 1.0)
            op = rng.uniform(0.06, 0.16) if in_core else rng.uniform(0.16, 0.48)
            fill = f"rgba(212,175,55,{op:.2f})" if rng.random() < 0.50 else f"rgba(248,250,252,{op:.2f})"
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{fill}"/>')

        if assets.get("points"):
            parts.append(_constellation_svg(width, height, assets, opacity_scale=0.88))

    # --- Theme 4C: CELESTIAL GRID 3 (Sacred Geometry Octagram Star + Stepped Grimoire Borders) ---
    elif bg_theme == "celestial-grid-3":
        r_oct = min_dim * (0.32 if width > height else 0.40)
        sq = r_oct * math.sqrt(2)

        # Outer compass circle + inscribed 8-point sacred octagram (two rotated squares)
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_oct:.1f}" fill="none" stroke="rgba(212,175,55,0.16)" stroke-width="1.2"/>')
        parts.append(f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r_oct * 1.05:.1f}" fill="none" stroke="rgba(212,175,55,0.08)" stroke-width="1" stroke-dasharray="2 7"/>')
        parts.append(
            f'<rect x="{cx - sq/2:.1f}" y="{cy - sq/2:.1f}" width="{sq:.1f}" height="{sq:.1f}" '
            f'fill="none" stroke="rgba(212,175,55,0.12)" stroke-width="1.1"/>'
        )
        parts.append(
            f'<rect x="{cx - sq/2:.1f}" y="{cy - sq/2:.1f}" width="{sq:.1f}" height="{sq:.1f}" '
            f'transform="rotate(45 {cx:.1f} {cy:.1f})" fill="none" stroke="rgba(212,175,55,0.14)" stroke-width="1.1"/>'
        )
        # 8 starlight nodes on octagram vertices
        for deg in range(0, 360, 45):
            rad = math.radians(deg)
            vx, vy = cx + r_oct * math.cos(rad), cy + r_oct * math.sin(rad)
            parts.append(f'<circle cx="{vx:.1f}" cy="{vy:.1f}" r="{2.8 if deg % 90 == 0 else 2.0}" fill="rgba(243,217,125,{0.48 if deg % 90 == 0 else 0.28})"/>')

        # Stepped double-line grimoire top & bottom header/footer borders with · ✦ · ornaments
        pad = frame_inset
        for y_bar, dir_in in ((pad, 1), (height - pad, -1)):
            y_in = y_bar + dir_in * 9
            parts.append(f'<line x1="{pad}" y1="{y_bar}" x2="{cx - 38}" y2="{y_bar}" stroke="rgba(212,175,55,0.38)" stroke-width="1.3"/>')
            parts.append(f'<line x1="{cx + 38}" y1="{y_bar}" x2="{width - pad}" y2="{y_bar}" stroke="rgba(212,175,55,0.38)" stroke-width="1.3"/>')
            parts.append(f'<line x1="{pad + 26}" y1="{y_in}" x2="{cx - 56}" y2="{y_in}" stroke="rgba(212,175,55,0.16)" stroke-width="1"/>')
            parts.append(f'<line x1="{cx + 56}" y1="{y_in}" x2="{width - pad - 26}" y2="{y_in}" stroke="rgba(212,175,55,0.16)" stroke-width="1"/>')
            parts.append(f'<path d="{_sparkle_path(cx, y_bar, 6.2)}" fill="rgba(243,217,125,0.85)"/>')
            parts.append(f'<circle cx="{cx - 22}" cy="{y_bar}" r="2.1" fill="rgba(212,175,55,0.65)"/>')
            parts.append(f'<circle cx="{cx + 22}" cy="{y_bar}" r="2.1" fill="rgba(212,175,55,0.65)"/>')
            # Small vertical end-caps
            parts.append(f'<line x1="{pad}" y1="{y_bar}" x2="{pad}" y2="{y_bar + dir_in * 24}" stroke="rgba(212,175,55,0.38)" stroke-width="1.3"/>')
            parts.append(f'<line x1="{width - pad}" y1="{y_bar}" x2="{width - pad}" y2="{y_bar + dir_in * 24}" stroke="rgba(212,175,55,0.38)" stroke-width="1.3"/>')

        star_count = max(55, min(110, int(76 * area_ratio)))
        for _ in range(star_count):
            x = rng.uniform(margin, width - margin)
            y = rng.uniform(margin, height - margin)
            in_core = abs(x - cx) / cx < 0.56 and abs(y - cy) / cy < 0.48
            r = rng.uniform(0.65, 1.6 if not in_core else 1.0)
            op = rng.uniform(0.06, 0.16) if in_core else rng.uniform(0.16, 0.46)
            fill = f"rgba(212,175,55,{op:.2f})" if rng.random() < 0.48 else f"rgba(248,250,252,{op:.2f})"
            parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.2f}" fill="{fill}"/>')

        if assets.get("points"):
            parts.append(_constellation_svg(width, height, assets, opacity_scale=0.88))

    parts.append("</svg>")
    return "".join(parts)


def get_canvas_background_css(bg_theme: str) -> str:
    if bg_theme == "eclipse-halo":
        return (
            "radial-gradient(circle at 50% 48%, rgba(212, 175, 55, 0.11) 0%, rgba(212, 175, 55, 0.02) 38%, rgba(5, 7, 10, 0) 68%),"
            "radial-gradient(circle at 50% 50%, #0d1220 0%, #070910 52%, #030407 100%)"
        )
    if bg_theme == "eclipse-halo-2":
        return (
            "radial-gradient(circle at 56% 48%, rgba(212, 175, 55, 0.12) 0%, rgba(212, 175, 55, 0.015) 42%, rgba(3, 4, 7, 0) 70%),"
            "radial-gradient(circle at 50% 50%, #0a0e19 0%, #05070d 55%, #020306 100%)"
        )
    if bg_theme == "eclipse-halo-3":
        return (
            "radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.095) 0%, rgba(120, 88, 28, 0.03) 44%, rgba(4, 5, 8, 0) 72%),"
            "radial-gradient(circle at 50% 50%, #0e111d 0%, #070910 55%, #030407 100%)"
        )
    if bg_theme == "nebula-velvet":
        return (
            "radial-gradient(circle at 18% 22%, rgba(76, 46, 130, 0.28) 0%, rgba(15, 23, 42, 0) 52%),"
            "radial-gradient(circle at 84% 78%, rgba(212, 175, 55, 0.13) 0%, rgba(15, 23, 42, 0) 50%),"
            "radial-gradient(circle at 50% 50%, #111834 0%, #090e1f 55%, #04060b 100%)"
        )
    if bg_theme == "celestial-grid":
        return (
            "radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.065) 0%, rgba(212, 175, 55, 0) 56%),"
            "linear-gradient(160deg, #0b1120 0%, #070a12 52%, #04060a 100%)"
        )
    if bg_theme == "celestial-grid-2":
        return (
            "radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.075) 0%, rgba(15, 23, 42, 0) 58%),"
            "radial-gradient(circle at 50% 50%, #0d1629 0%, #070b15 58%, #030509 100%)"
        )
    if bg_theme == "celestial-grid-3":
        return (
            "radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.07) 0%, rgba(212, 175, 55, 0) 54%),"
            "linear-gradient(180deg, #0b1222 0%, #060911 50%, #090f1d 100%)"
        )
    if bg_theme == "midnight-cosmos-2":
        return (
            "radial-gradient(circle at 50% 35%, rgba(212, 175, 55, 0.09) 0%, rgba(15, 23, 42, 0) 54%),"
            "radial-gradient(circle at 50% 48%, #132140 0%, #091021 52%, #04060b 100%)"
        )
    if bg_theme == "midnight-cosmos-3":
        return (
            "radial-gradient(circle at 50% 50%, rgba(212, 175, 55, 0.095) 0%, rgba(15, 23, 42, 0) 50%),"
            "linear-gradient(180deg, #0c1630 0%, #0f1c3a 48%, #04070e 100%)"
        )
    # Default: midnight-cosmos
    return (
        "radial-gradient(circle at 50% 44%, rgba(212, 175, 55, 0.085) 0%, rgba(212, 175, 55, 0.0) 52%),"
        "radial-gradient(circle at 50% 46%, #121d38 0%, #0a1122 50%, #05070a 100%)"
    )


def format_inline(text: str, highlight_allcaps: bool = False) -> str:
    escaped = html.escape(text)
    escaped = re.sub(r"\*\*(.+?)\*\*", r'<span class="gold-bright">\1</span>', escaped)
    escaped = re.sub(r"\*(.+?)\*", r'<em class="gold-italic">\1</em>', escaped)

    if highlight_allcaps:
        escaped = re.sub(r"\b([A-Z][A-Z\*]{2,})\b", r'<span class="gold-bright">\1</span>', escaped)

    emoji_pattern = re.compile(
        "(["
        "\U0001F300-\U0001FAFF"
        "\U00002600-\U000027BF"
        "\U0001F1E6-\U0001F1FF"
        "]\uFE0F?)"
    )
    escaped = emoji_pattern.sub(r'<span class="emoji">\1</span>', escaped)
    return escaped.replace("\n", "<br>")


def compute_quote_font_size(text: str, layout: str, mode: str) -> int:
    clean = re.sub(r"\*+", "", text).strip()
    n = len(clean)
    lines = clean.count("\n") + 1
    scale = 0.72 if mode == "landscape_compact" else (0.88 if mode == "landscape" else 1.0)

    if layout == "micro":
        base = 48 if (n <= 85 and lines <= 3) else (42 if n <= 150 else 36)
        return max(26, int(base * scale))
    if n <= 65 and lines <= 2:
        base = 62
    elif n <= 115 and lines <= 3:
        base = 54
    elif n <= 185:
        base = 47
    elif n <= 260:
        base = 41
    else:
        base = 36
    return max(26, int(base * scale))


def render_body_html(slide: dict, mode: str, default_handle: str, assets: dict | None = None) -> str:
    layout = slide.get("layout", "quote").lower()
    if layout == "template":
        return '<div class="template-empty-stage" aria-hidden="true"></div>'

    title = slide.get("title", "")
    text = slide.get("text", "")
    items = slide.get("items", [])
    footer_note = slide.get("footer_note", "")
    align = slide.get("align", "left" if layout in ("list", "manifesto", "levels", "all12", "micro") else "center")
    sign = (slide.get("sign") or "").strip().title()
    handle = slide.get("handle", default_handle)
    is_compact = mode == "landscape_compact"

    if layout == "quote":
        size = slide.get("font_size") or compute_quote_font_size(text, layout, mode)
        title_html = f'<div class="section-kicker">{format_inline(title)}</div>' if title else ""
        note_html = f'<div class="quote-signature">{format_inline(footer_note)}</div>' if footer_note else ""
        return f"""
        <div class="body-block align-{align}">
          {title_html}
          <div class="quote-text" style="font-size: {size}px;">{format_inline(text)}</div>
          {note_html}
        </div>
        """

    if layout == "list":
        numbered = bool(slide.get("numbered", False))
        base_size = 44 if len(items) <= 4 else (38 if len(items) <= 6 else 33)
        list_size = slide.get("font_size") or int(base_size * (0.70 if is_compact else 0.90 if mode == "landscape" else 1.0))
        rows = []
        for idx, item in enumerate(items, 1):
            marker = f"{idx}." if numbered else "✦"
            rows.append(
                f'<li class="list-item">'
                f'<span class="list-marker">{marker}</span>'
                f'<span class="list-copy">{format_inline(str(item))}</span>'
                f'</li>'
            )
        title_html = f'<h1 class="list-title">{format_inline(title)}</h1><div class="gold-rule"></div>' if title else ""
        note_html = f'<div class="list-footer">{format_inline(footer_note)}</div>' if footer_note else ""
        return f"""
        <div class="body-block list-block align-left">
          {title_html}
          <ul class="gold-list" style="font-size: {list_size}px;">{"".join(rows)}</ul>
          {note_html}
        </div>
        """

    if layout == "levels":
        rows = []
        for item in items:
            if isinstance(item, dict):
                lbl = format_inline(str(item.get("label", "")))
                val = format_inline(str(item.get("value", "")))
                rows.append(
                    f'<div class="level-row">'
                    f'<span class="level-label">{lbl}</span>'
                    f'<span class="level-dots"></span>'
                    f'<span class="level-value">{val}</span>'
                    f'</div>'
                )
            else:
                rows.append(f'<div class="level-row single">{format_inline(str(item))}</div>')
        title_html = f'<h1 class="list-title">{format_inline(title)}</h1><div class="gold-rule"></div>' if title else ""
        note_html = f'<div class="levels-punchline">{format_inline(footer_note)}</div>' if footer_note else ""
        return f"""
        <div class="body-block levels-block">
          {title_html}
          <div class="levels-grid">{"".join(rows)}</div>
          {note_html}
        </div>
        """

    if layout == "all12":
        rows = []
        for item in items:
            if isinstance(item, dict):
                s_name = html.escape(str(item.get("sign", "")).upper())
                val = format_inline(str(item.get("value", "")))
                glyph = SIGN_META.get(str(item.get("sign", "")).title(), {}).get("glyph", "✦")
                rows.append(
                    f'<div class="all12-row">'
                    f'<span class="all12-sign"><span class="all12-glyph">{glyph}</span> {s_name}:</span>'
                    f'<span class="all12-val">{val}</span>'
                    f'</div>'
                )
            else:
                parts = str(item).split(":", 1)
                if len(parts) == 2:
                    s_clean = parts[0].strip()
                    glyph = SIGN_META.get(s_clean.title(), {}).get("glyph", "✦")
                    rows.append(
                        f'<div class="all12-row">'
                        f'<span class="all12-sign"><span class="all12-glyph">{glyph}</span> {html.escape(s_clean.upper())}:</span>'
                        f'<span class="all12-val">{format_inline(parts[1].strip())}</span>'
                        f'</div>'
                    )
                else:
                    rows.append(f'<div class="all12-row">{format_inline(str(item))}</div>')
        title_html = f'<h1 class="all12-title">{format_inline(title)}</h1><div class="gold-rule"></div>' if title else ""
        note_html = f'<div class="all12-footer">{format_inline(footer_note)}</div>' if footer_note else ""
        return f"""
        <div class="body-block all12-block">
          {title_html}
          <div class="all12-grid">{"".join(rows)}</div>
          {note_html}
        </div>
        """

    if layout == "manifesto":
        lines = items if items else [ln for ln in text.splitlines() if ln.strip()]
        base_size = 44 if len(lines) <= 8 else 38
        size = slide.get("font_size") or int(base_size * (0.64 if is_compact else 0.85 if mode == "landscape" else 1.0))
        line_divs = [
            f'<div class="manifesto-line">{format_inline(str(ln), highlight_allcaps=True)}</div>'
            for ln in lines
        ]
        title_html = f'<div class="manifesto-title">{format_inline(title)}</div>' if title else ""
        note_html = f'<div class="manifesto-footer">{format_inline(footer_note, highlight_allcaps=True)}</div>' if footer_note else ""
        return f"""
        <div class="body-block manifesto-block align-left">
          {title_html}
          <div class="manifesto-lines" style="font-size: {size}px;">{"".join(line_divs)}</div>
          {note_html}
        </div>
        """

    if layout == "micro":
        size = slide.get("font_size") or compute_quote_font_size(text, "micro", mode)
        sign_crumb = f' <span class="micro-sep">›</span> <span class="micro-sign">{html.escape(sign)}</span>' if sign else ""
        body_inner = ""
        if title:
            body_inner += f'<div class="micro-title">{format_inline(title)}</div>'
        if text:
            body_inner += f'<div class="micro-text" style="font-size: {size}px;">{format_inline(text)}</div>'
        if items:
            li_html = "".join(f'<li><span class="list-marker">✦</span><span>{format_inline(str(it))}</span></li>' for it in items)
            body_inner += f'<ul class="micro-list" style="font-size: {min(size, 42)}px;">{li_html}</ul>'
        avatar_inner = (assets or {}).get("svg_icon") or "✦"
        return f"""
        <div class="micro-card">
          <div class="micro-header">
            <div class="micro-avatar">{avatar_inner}</div>
            <div class="micro-meta">
              <div class="micro-handle">{html.escape(handle)} <span class="micro-verified">✦</span>{sign_crumb}</div>
              <div class="micro-sub">astroinsight.space</div>
            </div>
          </div>
          <div class="micro-body">{body_inner}</div>
        </div>
        """

    raise ValueError(f"Unknown layout: {layout}")


def build_html(
    slide: dict,
    repo_root: Path,
    fmt: str,
    bg_theme: str,
    slide_index: int = 0,
    total_slides: int = 1,
) -> str:
    preset = FORMAT_PRESETS[fmt]
    width, height = preset["size"]
    mode = preset["mode"]
    default_handle = preset["handle"]

    sign = (slide.get("sign") or "").strip().title()
    layout = slide.get("layout", "quote").lower()
    is_template = layout == "template"
    font_style = slide.get("font_style", "serif").lower()
    handle = slide.get("handle") or default_handle
    site_label = slide.get("site", "astroinsight.space")
    show_emblem = slide.get("show_emblem", True)
    show_header = slide.get("show_header", True)

    # Responsive proportions per format mode
    if mode == "landscape_compact":  # 1200 x 630 (Facebook Landscape)
        frame_inset, inner_inset = 22, 8
        pad_y, pad_x = 46, 78
        emblem_sz, pill_sz, footer_sz = 44, 15, 16
        list_title_sz, level_row_sz, all12_cols = 34, 30, 3
        micro_pad = "32px 38px"
    elif mode == "landscape":  # 1600 x 900 (X Widescreen)
        frame_inset, inner_inset = 32, 10
        pad_y, pad_x = 64, 118
        emblem_sz, pill_sz, footer_sz = 56, 18, 19
        list_title_sz, level_row_sz, all12_cols = 42, 38, 3
        micro_pad = "44px 52px"
    elif mode == "story":  # 1080 x 1920 (9:16 Story safe zones)
        frame_inset, inner_inset = 38, 10
        pad_y, pad_x = 175, 92
        emblem_sz, pill_sz, footer_sz = 72, 22, 22
        list_title_sz, level_row_sz, all12_cols = 48, 46, 2
        micro_pad = "54px 52px"
    elif mode == "square":  # 1080 x 1080 / 1200 x 1200
        s = width / 1080.0
        frame_inset, inner_inset = int(34 * s), int(9 * s)
        pad_y, pad_x = int(74 * s), int(88 * s)
        emblem_sz, pill_sz, footer_sz = int(60 * s), int(19 * s), int(20 * s)
        list_title_sz, level_row_sz, all12_cols = int(42 * s), int(42 * s), 2
        micro_pad = f"{int(46 * s)}px {int(48 * s)}px"
    else:  # portrait 1080 x 1350 (4:5 default)
        frame_inset, inner_inset = 38, 10
        pad_y, pad_x = 92, 92
        emblem_sz, pill_sz, footer_sz = 68, 20, 21
        list_title_sz, level_row_sz, all12_cols = 46, 46, 2
        micro_pad = "54px 52px"

    assets = extract_site_zodiac_assets(repo_root, sign) if sign else {}
    seed_key = f"{fmt}-{bg_theme}-{sign}-{layout}-{slide_index}-{slide.get('title','')}-{slide.get('text','')[:32]}"
    bg_svg = build_background_svg(
        width, height, bg_theme, seed_key, assets, is_template=is_template, frame_inset=frame_inset
    )
    canvas_bg_css = get_canvas_background_css(bg_theme)

    # Classic rectangular frame ONLY on midnight-cosmos (other 3 themes render bespoke SVG frames!)
    classic_frame_html = ""
    if bg_theme == "midnight-cosmos":
        classic_frame_html = """
        <div class="gold-frame"></div>
        <span class="corner-star tl">✦</span>
        <span class="corner-star tr">✦</span>
        <span class="corner-star bl">✦</span>
        <span class="corner-star br">✦</span>
        """

    top_badge = ""
    if show_header and layout != "micro":
        if sign:
            glyph = SIGN_META.get(sign, {}).get("glyph", "✦")
            svg_icon = assets.get("svg_icon")
            emblem_html = f'<div class="zodiac-emblem">{svg_icon}</div>' if (show_emblem and svg_icon) else f'<div class="zodiac-glyph-fallback">{glyph}</div>'
            top_badge = f"""
            <header class="card-header">
              {emblem_html}
              <div class="sign-pill">✦ &nbsp; {html.escape(sign.upper())} &nbsp; ✦</div>
            </header>
            """
        else:
            top_badge = """
            <header class="card-header">
              <div class="sign-pill">✦ &nbsp; ASTRO INSIGHT &nbsp; ✦</div>
            </header>
            """

    slide_counter = ""
    if total_slides > 1:
        swipe_hint = "SWIPE →" if slide_index < total_slides - 1 else "SAVE ✦"
        slide_counter = (
            f'<div class="slide-indicator">'
            f'<span>{slide_index + 1:02d} / {total_slides:02d}</span>'
            f'<span class="slide-dot">·</span>'
            f'<span>{swipe_hint}</span>'
            f'</div>'
        )

    body_html = render_body_html(slide, mode, default_handle, assets)
    font_family = (
        "'Playfair Display', 'Baskerville', 'Georgia', serif"
        if font_style == "serif"
        else "'Avenir Next', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif"
    )
    all12_grid_tpl = " ".join(["1fr"] * all12_cols)

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&display=swap');

  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    margin: 0;
    padding: 0;
    background: #05070a;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }}

  .canvas {{
    position: relative;
    width: {width}px;
    height: {height}px;
    overflow: hidden;
    background: {canvas_bg_css};
    font-family: {font_family};
    color: #e8c768;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: {pad_y}px {pad_x}px;
  }}

  .cosmos-layer {{
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 1;
  }}

  .gold-frame {{
    position: absolute;
    top: {frame_inset}px;
    left: {frame_inset}px;
    width: {width - frame_inset * 2}px;
    height: {height - frame_inset * 2}px;
    border: 1px solid rgba(212, 175, 55, 0.25);
    border-radius: 6px;
    pointer-events: none;
    z-index: 2;
  }}
  .gold-frame::before {{
    content: "";
    position: absolute;
    inset: {inner_inset}px;
    border: 1px solid rgba(212, 175, 55, 0.11);
    border-radius: 3px;
  }}
  .corner-star {{
    position: absolute;
    color: rgba(212, 175, 55, 0.72);
    font-size: 16px;
    line-height: 1;
    z-index: 3;
    transform: translate(-50%, -50%);
    text-shadow: 0 0 10px rgba(212, 175, 55, 0.45);
  }}
  .corner-star.tl {{ top: {frame_inset}px; left: {frame_inset}px; }}
  .corner-star.tr {{ top: {frame_inset}px; left: {width - frame_inset}px; }}
  .corner-star.bl {{ top: {height - frame_inset}px; left: {frame_inset}px; }}
  .corner-star.br {{ top: {height - frame_inset}px; left: {width - frame_inset}px; }}

  .card-header {{
    position: relative;
    z-index: 5;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin-top: 4px;
  }}

  .zodiac-emblem {{
    width: {emblem_sz}px;
    height: {emblem_sz}px;
    display: flex;
    align-items: center;
    justify-content: center;
    filter: drop-shadow(0 0 14px rgba(212, 175, 55, 0.38));
  }}
  .zodiac-emblem svg {{
    width: 100%;
    height: 100%;
    fill: #d4af37;
  }}
  .zodiac-glyph-fallback {{
    font-size: {int(emblem_sz * 0.68)}px;
    color: #d4af37;
    text-shadow: 0 0 16px rgba(212, 175, 55, 0.4);
  }}

  .sign-pill {{
    font-family: 'Playfair Display', 'Baskerville', 'Georgia', serif;
    font-size: {pill_sz}px;
    letter-spacing: 5px;
    font-weight: 600;
    color: #d4af37;
    text-shadow: 0 0 14px rgba(212, 175, 55, 0.30);
  }}

  .stage {{
    position: relative;
    z-index: 5;
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 18px 12px;
  }}
  .template-empty-stage {{ width: 100%; height: 100%; }}
  .body-block {{ width: 100%; }}
  .align-center {{ text-align: center; }}
  .align-left {{ text-align: left; }}

  .section-kicker {{
    font-size: {int(pill_sz * 1.15)}px;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: rgba(212, 175, 55, 0.78);
    margin-bottom: 22px;
    font-weight: 600;
  }}
  .quote-text {{
    font-weight: 500;
    line-height: 1.40;
    color: #edd078;
    text-shadow: 0 2px 24px rgba(212, 175, 55, 0.18), 0 2px 6px rgba(0, 0, 0, 0.55);
    letter-spacing: 0.2px;
  }}
  .quote-signature {{
    margin-top: 32px;
    font-size: {int(list_title_sz * 0.76)}px;
    font-style: italic;
    color: #d4af37;
    text-shadow: 0 0 18px rgba(212, 175, 55, 0.26);
  }}
  .gold-bright {{
    color: #faeaab;
    font-weight: 700;
    text-shadow: 0 0 22px rgba(212, 175, 55, 0.45);
  }}
  .gold-italic {{
    font-style: italic;
    color: #f6e197;
  }}
  .emoji {{
    font-family: "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif;
    font-style: normal;
    font-weight: normal;
    text-shadow: none;
  }}

  .list-title {{
    font-family: 'Playfair Display', 'Baskerville', 'Georgia', serif;
    font-size: {list_title_sz}px;
    font-weight: 700;
    line-height: 1.24;
    color: #f4dc8c;
    text-shadow: 0 0 20px rgba(212, 175, 55, 0.25);
    margin-bottom: 18px;
  }}
  .gold-rule {{
    width: 100%;
    height: 1.5px;
    background: linear-gradient(to right, rgba(212, 175, 55, 0.75), rgba(212, 175, 55, 0.12));
    margin-bottom: 26px;
  }}
  .gold-list {{
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 18px;
    color: #e9c96c;
    line-height: 1.36;
  }}
  .list-item {{ display: flex; align-items: baseline; gap: 18px; }}
  .list-marker {{
    color: #d4af37;
    font-size: 0.78em;
    flex-shrink: 0;
    min-width: 26px;
    text-shadow: 0 0 12px rgba(212, 175, 55, 0.4);
  }}
  .list-footer {{
    margin-top: 28px;
    font-size: {int(list_title_sz * 0.68)}px;
    font-style: italic;
    color: #d4af37;
  }}

  .levels-block {{ max-width: 820px; margin: 0 auto; }}
  .levels-grid {{
    display: flex;
    flex-direction: column;
    gap: {16 if mode == 'landscape_compact' else 24}px;
    margin-top: 6px;
  }}
  .level-row {{
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    font-size: {level_row_sz}px;
    color: #edd078;
    gap: 18px;
  }}
  .level-label {{ font-weight: 500; white-space: nowrap; }}
  .level-dots {{
    flex: 1;
    border-bottom: 1.5px dotted rgba(212, 175, 55, 0.35);
    transform: translateY(-8px);
  }}
  .level-value {{ font-weight: 700; color: #faeaab; white-space: nowrap; }}
  .levels-punchline {{
    margin-top: {24 if mode == 'landscape_compact' else 40}px;
    font-size: {int(level_row_sz * 0.85)}px;
    font-style: italic;
    color: #f4dc8c;
    text-align: center;
    text-shadow: 0 0 18px rgba(212, 175, 55, 0.28);
  }}

  .all12-title {{
    font-family: 'Playfair Display', 'Baskerville', 'Georgia', serif;
    font-size: {int(list_title_sz * 0.92)}px;
    font-weight: 700;
    text-align: center;
    color: #f4dc8c;
    margin-bottom: 16px;
  }}
  .all12-block .gold-rule {{
    background: linear-gradient(to right, transparent, rgba(212, 175, 55, 0.75), transparent);
    margin-bottom: 22px;
  }}
  .all12-grid {{
    display: grid;
    grid-template-columns: {all12_grid_tpl};
    column-gap: 36px;
    row-gap: {12 if mode == 'landscape_compact' else 18}px;
    padding: 0 8px;
  }}
  .all12-row {{
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    font-size: {21 if mode == 'landscape_compact' else 26}px;
    padding-bottom: 8px;
    border-bottom: 1px solid rgba(212, 175, 55, 0.14);
  }}
  .all12-sign {{
    color: #d4af37;
    font-weight: 600;
    letter-spacing: 1px;
    font-size: {18 if mode == 'landscape_compact' else 22}px;
  }}
  .all12-glyph {{
    margin-right: 6px;
    color: #d4af37;
    font-family: 'Apple Symbols', 'Menlo', 'Segoe UI Symbol', serif;
    font-variant-emoji: text;
    font-size: {20 if mode == 'landscape_compact' else 24}px;
    opacity: 0.92;
  }}
  .all12-val {{ color: #f5df96; font-weight: 600; }}
  .all12-footer {{
    margin-top: {20 if mode == 'landscape_compact' else 32}px;
    text-align: center;
    font-size: {22 if mode == 'landscape_compact' else 29}px;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #faeaab;
    font-weight: 700;
    text-shadow: 0 0 16px rgba(212, 175, 55, 0.35);
  }}

  .manifesto-title {{
    font-size: {list_title_sz}px;
    font-weight: 700;
    color: #d4af37;
    margin-bottom: 24px;
    font-style: italic;
  }}
  .manifesto-lines {{
    display: flex;
    flex-direction: column;
    gap: 10px;
    line-height: 1.30;
    color: #e6c667;
  }}
  .manifesto-footer {{
    margin-top: 24px;
    font-size: {int(list_title_sz * 0.85)}px;
    line-height: 1.35;
    color: #f4dc8c;
  }}

  .micro-card {{
    width: 100%;
    max-width: 1080px;
    background: rgba(12, 20, 38, 0.72);
    border: 1.5px solid rgba(212, 175, 55, 0.34);
    border-radius: 22px;
    padding: {micro_pad};
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.55), 0 0 36px rgba(212, 175, 55, 0.08);
  }}
  .micro-header {{
    display: flex;
    align-items: center;
    gap: 18px;
    margin-bottom: 26px;
    padding-bottom: 20px;
    border-bottom: 1px solid rgba(212, 175, 55, 0.16);
  }}
  .micro-avatar {{
    width: {emblem_sz}px;
    height: {emblem_sz}px;
    border-radius: 50%;
    background: radial-gradient(circle, #182747 0%, #070b14 100%);
    border: 1.5px solid #d4af37;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: {int(emblem_sz * 0.44)}px;
    color: #f3d97d;
    padding: 10px;
    box-shadow: 0 0 16px rgba(212, 175, 55, 0.25);
    flex-shrink: 0;
  }}
  .micro-avatar svg {{ width: 100%; height: 100%; fill: #e8c768; }}
  .micro-handle {{ font-size: {int(footer_sz * 1.32)}px; font-weight: 700; color: #f3d97d; letter-spacing: 0.3px; }}
  .micro-verified {{ font-size: 0.75em; color: #d4af37; margin: 0 4px; }}
  .micro-sep {{ color: rgba(212, 175, 55, 0.45); margin: 0 6px; }}
  .micro-sign {{ color: #d4af37; font-weight: 600; }}
  .micro-sub {{ font-size: {int(footer_sz * 0.90)}px; color: rgba(212, 175, 55, 0.58); letter-spacing: 1px; margin-top: 3px; }}
  .micro-title {{ font-size: {int(list_title_sz * 0.78)}px; font-weight: 700; color: #f5df96; margin-bottom: 16px; }}
  .micro-text {{ color: #edd078; line-height: 1.42; }}
  .micro-list {{ list-style: none; display: flex; flex-direction: column; gap: 14px; margin-top: 10px; color: #edd078; }}
  .micro-list li {{ display: flex; gap: 14px; align-items: baseline; }}

  .card-footer {{
    position: relative;
    z-index: 5;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    margin-bottom: 2px;
  }}
  .footer-brand {{
    font-family: 'Playfair Display', 'Baskerville', 'Georgia', serif;
    font-size: {footer_sz}px;
    letter-spacing: 3px;
    color: rgba(212, 175, 55, 0.84);
  }}
  .footer-brand .dot {{ margin: 0 12px; opacity: 0.55; }}
  .slide-indicator {{
    font-size: {int(footer_sz * 0.82)}px;
    letter-spacing: 3px;
    color: rgba(212, 175, 55, 0.66);
    text-transform: uppercase;
  }}
  .slide-dot {{ margin: 0 10px; }}
</style>
</head>
<body>
  <div class="canvas">
    {bg_svg}
    {classic_frame_html}

    {top_badge}
    <main class="stage">
      {body_html}
    </main>
    <footer class="card-footer">
      {slide_counter}
      <div class="footer-brand">{html.escape(handle)}<span class="dot">✦</span>{html.escape(site_label)}</div>
    </footer>
  </div>
</body>
</html>
"""


def find_chrome() -> str | None:
    for cand in CHROME_CANDIDATES:
        if os.path.isabs(cand) and os.path.exists(cand):
            return cand
        found = shutil.which(cand)
        if found:
            return found
    return None


def screenshot_html(html_content: str, out_png: Path, width: int, height: int) -> None:
    chrome = find_chrome()
    if not chrome:
        raise RuntimeError(
            "Google Chrome / Chromium not found. Pass --save-html to export HTML for manual capture."
        )
    try:
        from PIL import Image  # type: ignore
        has_pil = True
    except ImportError:
        has_pil = False

    out_png.parent.mkdir(parents=True, exist_ok=True)
    win_h = height + 180 if has_pil else height

    with tempfile.TemporaryDirectory(prefix="astro_social_") as tmpdir:
        tmp_html = Path(tmpdir) / "card.html"
        tmp_profile = Path(tmpdir) / "profile"
        raw_png = Path(tmpdir) / "raw.png" if has_pil else out_png.resolve()
        tmp_html.write_text(html_content, encoding="utf-8")
        cmd = [
            chrome,
            "--headless=new",
            "--disable-gpu",
            "--no-sandbox",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            "--virtual-time-budget=600",
            f"--user-data-dir={tmp_profile}",
            f"--window-size={width},{win_h}",
            f"--screenshot={raw_png}",
            tmp_html.resolve().as_uri(),
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        if proc.returncode != 0 or not raw_png.exists():
            raise RuntimeError(
                f"Chrome screenshot failed (code {proc.returncode}):\n{proc.stderr}"
            )
        if has_pil:
            with Image.open(raw_png) as im:
                im.crop((0, 0, width, height)).save(out_png)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Render Astro Insight dark & gold social posts and reshuffleable blank templates."
    )
    parser.add_argument("--spec", type=str, help="Path to JSON spec (single post or carousel).")
    parser.add_argument("--out", type=str, help="Output PNG path (single post mode).")
    parser.add_argument("--out-dir", type=str, help="Output directory (carousel or spec mode).")
    parser.add_argument("--format", choices=list(FORMAT_PRESETS.keys()), default="portrait")
    parser.add_argument(
        "--bg",
        choices=BG_THEMES + list(SHUFFLE_GROUPS.keys()),
        default="midnight-cosmos",
        help="Background theme (midnight-cosmos[-2|-3], eclipse-halo[-2|-3], celestial-grid[-2|-3], nebula-velvet, or shuffle[-midnight|-eclipse|-grid]).",
    )
    parser.add_argument("--sign", type=str, default="", help="Zodiac sign (e.g. Taurus, Scorpio).")
    parser.add_argument(
        "--layout",
        choices=["quote", "list", "levels", "all12", "manifesto", "micro", "template"],
        default="quote",
    )
    parser.add_argument("--title", type=str, default="")
    parser.add_argument("--text", type=str, default="")
    parser.add_argument("--item", action="append", default=[], help="Repeatable list item.")
    parser.add_argument("--numbered", action="store_true")
    parser.add_argument("--footer-note", type=str, default="")
    parser.add_argument("--handle", type=str, default="", help="Override footer handle.")
    parser.add_argument("--no-header", action="store_true", help="Hide top badge.")
    parser.add_argument("--align", choices=["center", "left"], default=None)
    parser.add_argument("--font-style", choices=["serif", "sans"], default="serif")
    parser.add_argument("--save-html", action="store_true", help="Also save .html beside PNG.")
    args = parser.parse_args()

    repo_root = find_repo_root()

    if args.spec:
        spec_data = json.loads(Path(args.spec).read_text(encoding="utf-8"))
        fmt = spec_data.get("format", args.format)
        default_bg = spec_data.get("bg", args.bg)
        base_name = spec_data.get("slug", Path(args.spec).stem)
        out_dir = Path(args.out_dir) if args.out_dir else (Path(args.out).parent if args.out else Path("./social_output"))
        slides = spec_data.get("slides") or [spec_data]
        shared = {k: v for k, v in spec_data.items() if k != "slides"}

        rendered = []
        used_bgs = []
        for idx, raw_slide in enumerate(slides):
            merged = {**shared, **raw_slide}
            slide_fmt = merged.get("format", fmt)
            sw, sh = FORMAT_PRESETS[slide_fmt]["size"]
            req_bg = merged.get("bg", default_bg)
            resolved_bg = resolve_bg_theme(req_bg, base_name, idx)
            used_bgs.append(resolved_bg)

            html_str = build_html(merged, repo_root, slide_fmt, resolved_bg, idx, len(slides))
            if len(slides) == 1 and args.out:
                out_path = Path(args.out)
            else:
                suffix = f"_slide_{idx + 1:02d}" if len(slides) > 1 else ""
                out_path = out_dir / f"{base_name}{suffix}.png"
            if args.save_html:
                out_path.with_suffix(".html").parent.mkdir(parents=True, exist_ok=True)
                out_path.with_suffix(".html").write_text(html_str, encoding="utf-8")
            screenshot_html(html_str, out_path, sw, sh)
            rendered.append(str(out_path))
        print(json.dumps({"rendered": rendered, "backgrounds": used_bgs, "format": fmt}, indent=2))
        return 0

    if args.layout != "template" and not args.text and not args.item:
        parser.error("Provide --spec OR --text / --item (unless using --layout template).")

    slide = {
        "sign": args.sign,
        "layout": args.layout,
        "title": args.title,
        "text": args.text,
        "items": args.item,
        "numbered": args.numbered,
        "footer_note": args.footer_note,
        "font_style": args.font_style,
        "show_header": not args.no_header,
    }
    if args.handle:
        slide["handle"] = args.handle
    if args.align:
        slide["align"] = args.align

    width, height = FORMAT_PRESETS[args.format]["size"]
    seed_key = f"{args.sign}-{args.layout}-{args.text[:24]}-{args.out or ''}"
    resolved_bg = resolve_bg_theme(args.bg, seed_key, 0)
    default_slug = f"{(args.sign or 'astro').lower()}_{resolved_bg}_{args.layout}_{args.format}"
    out_path = Path(args.out) if args.out else Path(f"./social_output/{default_slug}.png")
    html_str = build_html(slide, repo_root, args.format, resolved_bg, 0, 1)
    if args.save_html:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.with_suffix(".html").write_text(html_str, encoding="utf-8")
    screenshot_html(html_str, out_path, width, height)
    print(json.dumps({"rendered": [str(out_path)], "background": resolved_bg, "format": args.format, "dimensions": [width, height]}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
