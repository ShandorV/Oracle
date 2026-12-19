---
name: astro-instagram-posts
description: >-
  Write, structure, and render viral zodiac Instagram posts and carousels for
  Astro Insight (@_astroinsight_ / astroinsight.space) with dark midnight-navy
  starlight backgrounds and luminous golden typography matching the website.
  Use this skill whenever the user asks to create, brainstorm, write, or design
  Instagram posts, carousels, zodiac quotes, memes, or captions for Astro Insight
  or any of the 12 zodiac signs.
---

# Astro Insight — Instagram Post Creator Skill

This skill produces high-engagement zodiac Instagram posts (single graphics and multi-slide carousels) modeled on proven viral astrology formats, elevated with **Astro Insight's signature dark cosmic & gold visual identity** (`#0f172a` → `#05070a` midnight canvas + `#d4af37` / `#edd078` golden typography).

## Reference Files

Read these before writing or designing when you need detailed formulas, sign angles, or layout specs:
- **Copywriting Formulas, 10 Archetypes, 3 Caption Styles & 12-Sign Angles**: [references/post-formulas.md](./references/post-formulas.md)
- **Dark & Gold Brand Tokens, Typography & Layout Guide**: [references/brand-style-guide.md](./references/brand-style-guide.md)
- **Automated Dark & Gold PNG Renderer**: [scripts/render_post.py](./scripts/render_post.py)

---

## Step-by-Step Workflow

### Step 1: Lock the Post Brief
Extract (or sensibly choose if unspecified):
1. **Target Sign(s)**: One spotlight sign (e.g., Taurus, Scorpio, Aquarius, Pisces) or All 12 Signs.
2. **Archetype** (from [references/post-formulas.md](./references/post-formulas.md)):
   - `Duality / Contrast` • `Quiet Warning / Boundaries` • `Escalating Levels / Scorecard` • `Hyper-Specific Quirk` • `Hidden Vulnerability` • `All-12-Signs Gag` • `Clean Bulleted / Numbered List` • `Love Language / Flirting` • `Manifestation / Future Chapter` • `Multi-Slide Sign Dump Carousel (5–7 slides)`.
3. **Caption Style**:
   - **Style A (Community Engine)**: Hook + stereotype flip + vivid bullets/scenarios + `💬 / ✨ / 📩 / 🔮` engagement CTAs. *(Best for humor, duality, lists, all-12 gags, flirting.)*
   - **Style B (Deep Editorial + Bio Funnel)**: One psychologically perceptive, warm paragraph + soft CTA to `astroinsight.space` (`Read your free daily horoscope & synastry compatibility — link in bio 🔮✨`). *(Best for confessions, boundaries, manifestations, brand trust.)*
   - **Style C (Poetic Carousel Wrap-Up)**: Snappy paragraph weaving all carousel slides together + rhythmic parallel-colon closer (`The boundaries: real. The texts: delayed. The energy: ten out of ten. ✨♓`). *(Best for 5–7 slide carousels.)*
4. **Canvas Format, Background Theme & Platform Presets**:
   - **10 Reshuffleable Dark & Gold Backgrounds (`--bg`)**:
     - Midnight Cosmos family: `midnight-cosmos`, `midnight-cosmos-2` (octagonal + crescent crest), `midnight-cosmos-3` (twin fluted pillars + canopy arcs) — or `shuffle-midnight`.
     - Celestial Grid family: `celestial-grid`, `celestial-grid-2` (elliptical planetary orbits + corner crosshairs), `celestial-grid-3` (sacred octagram + stepped grimoire borders) — or `shuffle-grid`.
     - Eclipse Halo family: `eclipse-halo`, `eclipse-halo-2` (crescent eclipse + sunburst rays + Gothic arch), `eclipse-halo-3` (nested dual eclipse + diamond halo + scalloped corners) — or `shuffle-eclipse`.
     - Plus `nebula-velvet`, or `--bg shuffle` to rotate across all 10 themes with zero back-to-back repeats!
   - Instagram: `ig-portrait` / `portrait` (`1080×1350`, default), `ig-square` (`1080×1080`), `ig-story` (`1080×1920`) — footer `@_astroinsight_`.
   - Facebook: `fb-portrait` (`1080×1350`), `fb-square` (`1080×1080`), `fb-landscape` (`1200×630`) — footer `Astro Insight`.
   - X (Twitter): `x-landscape` (`1600×900`), `x-square` (`1200×1200`) — footer `@_Astro_Insight_`.
   - Blank Templates (no center text): pass `--layout template` (70 pre-rendered blanks across all 10 themes × 7 sizes live in `templates/social/`).

### Step 2: Write the On-Image Copy
Follow these rules for crisp, high-save visuals:
- **Keep it scannable**: 12–35 words for punchy quotes; 30–50 words for soft romantic confessions; 3–6 concise items for lists.
- **Zero generic filler**: Ground every line in authentic psychological tension for that sign (see the 12-sign table in [references/post-formulas.md](./references/post-formulas.md)).
- **Controlled gold emphasis**: Wrap 1–3 key punch words in `**double asterisks**` (brighter glowing gold) or `*single asterisks*` (champagne gold italic) sparingly. Keep graphic emojis to 0–1 (except `levels` cards).
- **Zodiac Accuracy Gate**: On any 12-sign list, double-check that all 12 signs appear exactly once in canonical order (`Aries, Taurus, Gemini, Cancer, Leo, Virgo, Libra, Scorpio, Sagittarius, Capricorn, Aquarius, Pisces`).
- **Tone Calibration**: Clever, relatable, and elevated by default (PG-13). Only add explicit profanity or spicy bedroom angles when the user specifically requests an edgy/spicy post.

### Step 3: Write the Instagram Caption
Produce a ready-to-copy caption matching Style A, B, or C:
- Never copy the graphic verbatim and stop — **expand** the insight, decode the unspoken emotion, or add vivid real-life scenarios.
- Include **Astro Insight branding** naturally: `@_astroinsight_` and/or `astroinsight.space` (link in bio for daily horoscopes, multi-planetary synastry compatibility, and Tarot).
- Append **5–7 clean hashtags** separated by a blank line (e.g., `#taurus #taurusenergy #astrology #zodiacsigns #horoscope #astroinsight`).

### Step 4: Render the Dark & Gold Graphic(s)
Always render posts using Astro Insight's dark cosmic background (`#0f172a` → `#05070a`) and golden typography (`#edd078` / `#d4af37`) via [scripts/render_post.py](./scripts/render_post.py) unless the user asked for text-only drafts.

**Available `--layout` modes:**
- `quote` — Centered or left-aligned golden statement with zodiac emblem & constellation watermark.
- `list` — Golden heading + divider + `✦` bulleted (or `--numbered`) list.
- `levels` — Aligned dotted rows for escalating levels (`Level 1`..`Level 4`) or `X/10` scorecards + italic punchline.
- `all12` — Balanced 2-column golden 12-sign list + uppercase closing shoutout.
- `manifesto` — Vertical poetic list where ALL-CAPS punch words glow in champagne gold.
- `micro` — Midnight-glass dark-mode micro-post card (`@_astroinsight_ ✦ › Sign`) ideal for carousel dumps.
- `template` — Blank dark-and-gold background canvas with zero center text (universal astrolabe ring, or pass `--sign <Sign>` for a sign-specific blank template).

**Single Post CLI Example:**
```bash
python3 .agents/skills/astro-instagram-posts/scripts/render_post.py \
  --sign Taurus \
  --layout quote \
  --text "You never met a **sweetheart** until you met a Taurus — and you never met a **demon** until you played with one." \
  --out ./instagram_posts/taurus_duality.png
```

**Multi-Slide Carousel / Structured Spec Example:**
Write a JSON file and pass `--spec`:
```json
{
  "slug": "pisces_dump",
  "sign": "Pisces",
  "format": "portrait",
  "slides": [
    {
      "layout": "micro",
      "text": "The \"T\" in Pisces stands for tolerance — which is why it isn't there."
    },
    {
      "layout": "levels",
      "title": "Pisces Communication:",
      "items": [
        {"label": "Texting", "value": "3 / 10"},
        {"label": "Calling", "value": "1 / 10"},
        {"label": "In Person", "value": "10 / 10"}
      ],
      "footer_note": "Meant to be felt up close. ✨"
    },
    {
      "layout": "list",
      "title": "Pisces' 3 Personalities:",
      "items": [
        "Talks way too much",
        "Doesn't talk at all",
        "Full conversations with themselves"
      ]
    }
  ]
}
```
```bash
python3 .agents/skills/astro-instagram-posts/scripts/render_post.py \
  --spec ./instagram_posts/pisces_dump.json \
  --out-dir ./instagram_posts/pisces_dump/
```

### Step 5: Visually Verify Before Delivering
1. Open the generated PNG(s) with `read_file` to verify:
   - Background is deep midnight navy-to-obsidian with delicate starlight & constellation watermark (never white).
   - Main copy is luminous golden text with crisp contrast and zero text overflow or awkward orphan words.
   - Core text sits comfortably inside the central 1:1 grid-crop safe zone.
   - Emojis (if any) render in full color and never turn into blank boxes.
2. Present the final package cleanly to the user:
   - Clickable file links to the rendered PNG(s)
   - Copy-paste-ready **Caption + Hashtags** block
   - Optional 1-line posting tip (e.g., suggested pinned comment or best follow-up Story poll).
