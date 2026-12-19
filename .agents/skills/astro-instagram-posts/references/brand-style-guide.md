# Astro Insight — Dark & Gold Instagram Visual Brand Guide

Every Astro Insight Instagram graphic translates the exact visual identity of **astroinsight.space** (`css/style.css`, `js/utils.js`, `js/canvas.js`, `logo.svg`) into a luxury celestial social-media format that stands out instantly from generic black-on-white meme accounts.

---

## 1. Core Brand Identity

- **Brand Name**: Astro Insight
- **Website**: `astroinsight.space`
- **Instagram Handle**: `@_astroinsight_`
- **Tagline / Vibe**: Luxury modern oracle — midnight cosmos, shimmering antique gold, intimate psychological truth, crisp editorial minimalism.

---

## 2. Exact Color Palette (Synced to `css/style.css`)

| Role | Name | Hex / Value | Usage |
|------|------|-------------|-------|
| **Canvas Edge** | Deep Void Obsidian (`--bg-body`) | `#05070a` | Outer edges of radial canvas background |
| **Canvas Center** | Midnight Navy (`--bg-dark`) | `#0f172a` | Soft radial glow behind the central text (`radial-gradient(circle at 50% 44%, #111c36 0%, #0a1020 48%, #05070a 100%)`) |
| **Card Glass Panel** | Celestial Slate (`--bg-panel`) | `rgba(15, 23, 42, 0.55)` | Subtle translucent inner card panel (for `tweet` / `framed` variants) |
| **Primary Gold** | Signature Astro Gold (`--glow-color`) | `#d4af37` | Borders, zodiac emblem, starlight ornaments, headline accents, watermarks |
| **Luminous Text Gold** | Champagne Gold | `#e8c96a` (gradient `#f5df96` → `#d4af37`) | Primary body & headline typography — maximizes crisp legibility on mobile while keeping unmistakable rich metallic gold tone (WCAG AAA contrast ~10.5:1 on `#0a1020`) |
| **Soft Gold Dim** | Hairline Border Gold (`--glow-color-dim`) | `rgba(212, 175, 55, 0.25)` | Fine outer frame line, subtle horizontal dividers, constellation lines |
| **Soft Gold Glow** | Aura Halo (`--glow-color-mid`) | `rgba(212, 175, 55, 0.35)` | Soft `text-shadow` / `drop-shadow` glow behind key typography and emblems |
| **Muted Gold** | Antique Dust | `rgba(212, 175, 55, 0.68)` | Secondary labels, slide numbers (`01 / 06`), subtle attribution handle |
| **Starlight Accent** | Crisp White Dust | `rgba(248, 250, 252, 0.22–0.55)` | Tiny background stars (never competing with the golden text!) |

> **Golden Words Rule**: Main post copy is ALWAYS golden (`#e8c96a` / metallic `#f3d97d`–`#d4af37` gradient) against the dark cosmic navy-to-obsidian background (`#0f172a` → `#05070a`). Never use white backgrounds or black text.

---

## 3. Typography System

- **Primary Brand Font**: `'Playfair Display', 'Baskerville', 'Georgia', serif`
  - Matches `index.html` and `css/style.css` verbatim.
  - Use **Regular (400)** and **SemiBold/Bold (600–700)** for quotes, headers, lists, and brand marks.
  - Use *Italic* selectively for emphasis words (e.g., *psychopathic calm*, *maximum comfort*) or soft emotional notes.
- **Secondary Editorial Sans (Optional for `micro` / `all12` dense layouts)**:
  - `'-apple-system', 'Avenir Next', 'Helvetica Neue', sans-serif` — keeps compact lists and micro-post cards ultra-scannable while keeping Playfair Display for headers & branding.
  - Default style for quote/editorial/list cards is **Playfair Display** (`--font-style serif`) so every post screams Astro Insight.
- **Sizing & Safe Margins (on `1080 × 1350` 4:5 Portrait)**:
  - Outer padding: `96px` horizontal, `90px` vertical (keeps text safely inside Instagram's 1:1 grid crop AND mobile UI chrome).
  - **Important Grid-Crop Rule**: Keep all primary text centered inside the middle `1080 × 1080` square (`top ≥ 135px`, `bottom ≤ 1215px`) so posts look balanced both in the 4:5 feed AND in the 3-column profile grid!
  - Line height: `1.38`–`1.5` for quotes, `1.55`–`1.7` for lists.

---

## 4. Layout Variants Supported by `scripts/render_post.py`

1. **`quote`** *(Default — single statement, duality, quiet warning, vulnerability, manifestation)*
   - Dark radial cosmic background + delicate scattered starfield + faint golden constellation of the featured sign in background.
   - Fine double/hairline gold frame (`rgba(212,175,55,0.22)`) with small 4-point star `✦` corner ornaments.
   - Top center: subtle ornamental zodiac emblem (`svgIcon` from `js/utils.js`) + spaced uppercase sign label (`✦ TAURUS ✦`).
   - Center stage: Generous golden typography (`#f3da84` → `#d4af37`), left-aligned or centered depending on rhythm, optional highlighted/italicized punch words.
   - Bottom center: Minimalist golden footer (`@_astroinsight_  ·  astroinsight.space`).

2. **`list`** *(Bulleted wishlists, numbered 3-item lists, "3 personalities", structured trait lists)*
   - Bold golden heading + delicate gold hairline divider (`linear-gradient(to right, transparent, #d4af37, transparent)`).
   - Generously spaced items with golden `✦` bullets or Roman/Arabic gold numerals (`1.`, `2.`, `3.`).

3. **`levels`** *(Escalating anger/mood levels or `X/10` scorecards)*
   - Bold golden title, aligned rows (`Level 1 : 😡` ... `Level 4 : 🙂` or `Pisces texting: 3/10`), and punchline footer line in luminous gold.

4. **`all12`** *(All-12-signs gag list)*
   - Clean 2-column or compact 1-column golden list of all 12 signs with crisp spacing + bold golden closing shoutout at bottom.

5. **`manifesto`** *(Vertical bio / rhyming ALL-CAPS punchword format like "I'm a Taurus / My Standards are HIGH...")*
   - Left-aligned poetic stack where ALL-CAPS words glow slightly brighter champagne gold (`#fae6a2` + subtle gold halo).

6. **`micro`** *(Dark-mode luxury take on the viral tweet/micro-post card for carousels)*
   - Translucent midnight-glass inner panel (`rgba(15, 23, 42, 0.72)` with `1px solid rgba(212, 175, 55, 0.35)`), circular Astro Insight gold emblem avatar, `@_astroinsight_` + gold verified-star badge + `› [Sign]`, crisp golden message body, minimalist golden subtle divider & slide indicator (`02 / 06`).

---

## 5. Multi-Platform Canvas Dimensions & 10 Reshuffleable Backgrounds

Use `--bg <theme>`, `--bg shuffle` (all 10), or family-scoped shuffles (`shuffle-midnight`, `shuffle-grid`, `shuffle-eclipse`):
- **Midnight Cosmos (×3)**: `midnight-cosmos` (`templates/social/`), `midnight-cosmos-2` (octagonal frame + corner constellations + crescent crest), `midnight-cosmos-3` (twin fluted gold side pillars + canopy arcs)
- **Celestial Grid (×3)**: `celestial-grid` (concentric degree wheel + diamond dividers), `celestial-grid-2` (tilted elliptical planetary orbits + corner crosshairs), `celestial-grid-3` (sacred octagram star + stepped grimoire borders)
- **Eclipse Halo (×3)**: `eclipse-halo` (full solar eclipse corona + Tarot arch), `eclipse-halo-2` (crescent lunar-solar eclipse + sunburst rays + Gothic arch), `eclipse-halo-3` (dual nested eclipse + diamond halo + scalloped jewel corners)
- **Nebula Velvet (×1)**: `nebula-velvet` (nocturnal indigo-plum & warm gold feathered Milky Way mist + Art-Deco corner brackets)

| Format Flag | Resolution | Aspect Ratio | Footer Handle | When to Use |
|-------------|------------|--------------|---------------|-------------|
| `portrait` / `ig-portrait` *(default)* | `1080 × 1350` | 4:5 | `@_astroinsight_` | Primary Instagram feed posts & multi-slide carousels |
| `square` / `ig-square` | `1080 × 1080` | 1:1 | `@_astroinsight_` | Classic Instagram square feed posts |
| `story` / `ig-story` | `1080 × 1920` | 9:16 | `@_astroinsight_` | Instagram / Facebook Stories & Reels cover promos |
| `fb-portrait` | `1080 × 1350` | 4:5 | `Astro Insight` | High-reach mobile Facebook portrait feed posts |
| `fb-square` | `1080 × 1080` | 1:1 | `Astro Insight` | Classic Facebook square feed posts |
| `fb-landscape` | `1200 × 630` | 1.91:1 | `Astro Insight` | Facebook landscape feed & link-share cards |
| `x-landscape` | `1600 × 900` | 16:9 | `@_Astro_Insight_` | X (Twitter) widescreen single-image posts (zero crop) |
| `x-square` | `1200 × 1200` | 1:1 | `@_Astro_Insight_` | X (Twitter) square quote cards |

> All **70 ready-to-use blank templates** (10 themes × 7 platform sizes, generated with `--layout template`) are stored in `templates/social/`.

---

## 6. AI Image-Generation Prompt Fallback (If Using External Visual Generators)

If the user ever wants an illustrated/celestial background image instead of the deterministic HTML/CSS renderer:
> *"Minimalist luxury astrology Instagram graphic, 4:5 vertical aspect ratio. Deep cosmic midnight navy (#0f172a) fading to obsidian black (#05070a) radial background with delicate twinkling gold stardust and a faint thin golden line-art [SIGN] constellation. Fine antique gold (#d4af37) hairline border with subtle four-pointed star ornaments in corners. Crisp, centered luminous champagne-gold Playfair Display serif typography reading: '[EXACT POST TEXT]'. Small minimalist gold watermark '@_astroinsight_' centered near bottom. Ultra-clean, generous dark negative space, high readability, no clutter, no stock clichés."*
