---
name: astro-social-posts
description: >-
  Standalone all-in-one Gemini skill for writing, adapting, and styling viral
  zodiac posts and carousels for Astro Insight across Instagram (@_astroinsight_),
  Facebook (Astro Insight), and X (@_Astro_Insight_) with 10 reshuffleable
  luxury dark-and-gold cosmic backgrounds matching astroinsight.space.
---

# Astro Insight — Multi-Platform Zodiac Social Post Skill

Use this skill whenever creating, brainstorming, rewriting, or designing zodiac posts, carousels, quotes, lists, or captions for **Astro Insight** across **Instagram**, **Facebook**, and **X (Twitter)**.

---

## 1. Brand Identity & Official Handles

- **Brand Name**: Astro Insight
- **Website**: `https://astroinsight.space/` (Free daily/weekly/lunar horoscopes, multi-planetary synastry compatibility, Tarot readings & astro games)
- **Instagram**: `@_astroinsight_`
- **Facebook**: `Astro Insight`
- **X (Twitter)**: `@_Astro_Insight_`
- **Brand Voice**: Luxury modern oracle meets razor-sharp, emotionally perceptive relatability. Intimate, witty, elevated, and psychologically accurate — never generic horoscope fluff.

---

## 2. Visual Identity — 10 Reshuffleable Dark & Gold Backgrounds (Synced to `astroinsight.space`)

Every graphic uses Astro Insight's signature **dark cosmic canvas + luminous golden typography** so the feed stands out immediately from plain black-on-white meme accounts. To prevent visual fatigue across Instagram, Facebook, and X feeds, **reshuffle across 10 cohesive dark-and-gold themes** organized into 3 core families (3 variations each) plus an editorial nebula theme:

### Family 1 — Midnight Cosmos (`--bg shuffle-midnight`)
| Theme Key | Visual Signature | Best Paired With |
|-----------|------------------|------------------|
| **`midnight-cosmos`** | Classic midnight navy radial sky, double rectangular gold hairline frame with corner stars `✦`, subtle astrolabe ring / zodiac constellation | Everyday quotes, All-12-signs gags, classic anchor |
| **`midnight-cosmos-2`** | Chamfered octagonal gold double frame, corner mini-constellation chains, delicate waxing crescent moon divider crest | Soft confessions, romantic quotes, lists |
| **`midnight-cosmos-3`** | Royal sapphire vault, twin fluted vertical gold side pillars capped with star finials, curved top/bottom canopy arcs & faint central diamond | Manifestations, bold headlines, statements |

### Family 2 — Celestial Grid (`--bg shuffle-grid`)
| Theme Key | Visual Signature | Best Paired With |
|-----------|------------------|------------------|
| **`celestial-grid`** | Charcoal obsidian, concentric astronomical star-wheel with 10° degree ticks, horizontal top/bottom diamond hairline dividers (`—— ✦ ——`) | Quiet warnings, boundaries, scorecards/levels |
| **`celestial-grid-2`** | Equatorial astrolabe with twin tilted golden elliptical planetary orbits (`±24°`), 12-house ticks & corner crosshair sights | Deep astro insights, zodiac comparisons, love languages |
| **`celestial-grid-3`** | Sacred geometry 8-point golden octagram inside compass circle, stepped double-line top/bottom grimoire borders (`· ✦ ·`) | Manifestos, trait breakdowns, editorial essays |

### Family 3 — Eclipse Halo (`--bg shuffle-eclipse`)
| Theme Key | Visual Signature | Best Paired With |
|-----------|------------------|------------------|
| **`eclipse-halo`** | Velvety obsidian, full luminous golden solar-eclipse corona ring, luxury cathedral Tarot arch border | Duality hooks, emotional confessions, mystical reflections |
| **`eclipse-halo-2`** | Glowing crescent lunar-solar eclipse rim, delicate radial sunburst rays & pointed Gothic-celestial arch frame | Mysterious quirks, dark humor, quiet power quotes |
| **`eclipse-halo-3`** | Dual nested golden eclipse rings + inscribed 4-point diamond halo flares & scalloped jewel-corner frame | Dramatic one-liners, 2027 manifestations, spotlight covers |

### Bonus Editorial Theme
| Theme Key | Visual Signature | Best Paired With |
|-----------|------------------|------------------|
| **`nebula-velvet`** | Nocturnal indigo-plum & warm gold feathered Milky Way mist with open Art-Deco L-shaped gold corner brackets | Flirting cheat codes, modern dark-glass micro-cards |

### Feed Reshuffle Rule
- **Full Feed Variety**: Pass `--bg shuffle` to auto-rotate across all 10 themes with zero consecutive repeats!
- **Family-Locked Series**: Pass `--bg shuffle-midnight`, `--bg shuffle-grid`, or `--bg shuffle-eclipse` to keep one unified visual series while still varying every slide/post!

### Exact Color & Typography Tokens
| Element | Hex / CSS Value | Usage |
|---------|-----------------|-------|
| **Canvas Edge** | `#05070a` (Deep Void Obsidian) | Outer radial edges across all 4 themes |
| **Canvas Mid** | `#0f172a` / `#121d38` (Midnight Navy) | Central ambient depth (`#111834` indigo mist on `nebula-velvet`) |
| **Primary Accent Gold** | `#d4af37` (Signature Astro Gold) | Frames, corner stars (`✦`), zodiac emblems, dividers, watermarks |
| **Body & Quote Gold** | `#edd078` / `#e8c768` (Luminous Champagne Gold) | Primary post text (WCAG AAA ~10.5:1 contrast on dark cosmos) |
| **Highlight Gold** | `#faeaab` + `0 0 22px rgba(212,175,55,0.45)` | Bold punch words (`**word**`) & ALL-CAPS manifesto words |
| **Dark Glass Card** | `rgba(12, 20, 38, 0.72)` + `1.5px solid rgba(212,175,55,0.34)` | Inner panel for dark-mode micro/tweet cards |
| **Typography** | `'Playfair Display', 'Baskerville', 'Georgia', serif` | Signature display & quote font (optional clean sans-serif for dense lists) |

### Visual Rules
- **Never** use white backgrounds or black text.
- Keep `0–1` emoji on the graphic itself (except structured `levels` cards) so gold typography stays luxurious.
- Place footer branding subtly at bottom center (`<handle> ✦ astroinsight.space`).

---

## 3. Multi-Platform Canvas Sizes & 70 Ready-to-Use Blank Templates

All **10 backgrounds × 7 platform sizes = 70 blank templates** (zero text in the middle, ready for Canva, Figma, Photoshop, or direct upload) live in `templates/social/`:

- **Midnight Cosmos (×3)**: `templates/social/`, `templates/social/midnight-cosmos-2/`, `templates/social/midnight-cosmos-3/`
- **Celestial Grid (×3)**: `templates/social/celestial-grid/`, `templates/social/celestial-grid-2/`, `templates/social/celestial-grid-3/`
- **Eclipse Halo (×3)**: `templates/social/eclipse-halo/`, `templates/social/eclipse-halo-2/`, `templates/social/eclipse-halo-3/`
- **Nebula Velvet (×1)**: `templates/social/nebula-velvet/`

| Platform & Use Case | Format Flag | Dimensions | Aspect Ratio | Footer Handle | Filename (in each theme folder) |
|---------------------|-------------|------------|--------------|---------------|---------------------------------|
| **Instagram Feed & Carousels** *(primary)* | `ig-portrait` | `1080 × 1350` | 4:5 | `@_astroinsight_` | `instagram-portrait-1080x1350.png` |
| **Instagram Square** | `ig-square` | `1080 × 1080` | 1:1 | `@_astroinsight_` | `instagram-square-1080x1080.png` |
| **IG / FB Story & Reels Cover** | `ig-story` | `1080 × 1920` | 9:16 | `@_astroinsight_` | `instagram-story-1080x1920.png` |
| **Facebook Portrait Feed** *(best mobile reach)* | `fb-portrait` | `1080 × 1350` | 4:5 | `Astro Insight` | `facebook-portrait-1080x1350.png` |
| **Facebook Landscape Feed / Link Share** | `fb-landscape` | `1200 × 630` | 1.91:1 | `Astro Insight` | `facebook-landscape-1200x630.png` |
| **X (Twitter) Widescreen Card** *(zero crop)* | `x-landscape` | `1600 × 900` | 16:9 | `@_Astro_Insight_` | `x-landscape-1600x900.png` |
| **X (Twitter) Square Quote Card** | `x-square` | `1200 × 1200` | 1:1 | `@_Astro_Insight_` | `x-square-1200x1200.png` |

> **Safe Zones**: On 4:5 Instagram posts, keep core copy inside the middle `1080 × 1080` square so profile grid previews never crop text. On 9:16 Stories, leave `175px` clear at top and bottom for platform UI overlays.

---

## 4. The 10 Proven Viral Post Archetypes

1. **The Duality / Contrast Hook** — 1–2 sentences contrasting a sign's calm/sweet surface with its intense or ruthless private side (*"sweetheart vs. demon"*, *"golden retriever energy, black cat brains"*).
2. **The Quiet Warning / Boundaries Flex** — Deadpan boundary statement or signed note (*"If you disrespected me and I stayed calm, don't trust me... Sincerely, Aquarius."*).
3. **The Escalating Levels / Scorecard** — Title + 3–4 escalating emoji levels where the final calm level is the punchline (`Level 4: 🙂`), OR `X/10` scorecard (`Texting: 3/10 / Calling: 1/10 / In person: 10/10`).
4. **The Hyper-Specific Relatable Quirk** — Calls out an oddly specific habit or pet peeve (*"black clothes not black enough to match other black clothes"*, *"awkward until safe, then nonstop talking"*).
5. **The Hidden Vulnerability ("Feel Seen")** — Emotional truth hidden behind strength (*"only thing they faked is 'I'm okay'"*, *"plans everyone else's birthday, nobody plans theirs"*).
6. **The All-12-Signs Gag / Ego Boost** — Lists all 12 signs in canonical order where every single answer is the spotlight sign + warm shoutout footer. *(Strict rule: verify all 12 unique signs appear once with zero typos or duplicates!)*
7. **The Clean Bulleted / Numbered List or Manifesto** — 3–6 crisp items (*"Things Pisces want to experience"*, *"Three places Aquarius like staying"*) OR vertical ALL-CAPS punchword bio (*"My Standards are HIGH / My Morals are FIRM..."*).
8. **The Love Language / Flirting Cheat Code** — Exact trigger that wins a sign's heart (2 AM deep talks, matching sarcasm with better sarcasm, physical touch checklist, endless stories).
9. **The Manifestation / Future-Chapter Affirmation** — Hopeful prophecy for the year ahead (*"No proof yet, but [Sign]'s career is picking up..."*) OR comedic reverse-psychology manifestation (*'"You attract what you fear" → AAAAAH 6-digit salary!'*).
10. **The Multi-Slide Sign Dump Carousel (5–7 slides)** — Slide 1 sharp hook + Slides 2–6 mix of dark-glass micro-cards, scorecards, and 3-item lists tied together by one cohesive caption (reshuffle backgrounds across slides with `--bg shuffle`).

---

## 5. On-Image Copywriting Rules

- **Length Discipline**:
  - Punchy quote / warning / duality: **12–35 words** (2–4 lines).
  - Soft emotional confession: **30–50 words** (4–6 lines).
  - Bullet / numbered lists: **3–6 items**, max 5–7 words each.
- **Voice Mix**: Alternate between 2nd/3rd-person observational (*"Being loved by a Taurus means..."*) and 1st-person confessional (*"As a Pisces, I'm spontaneous on my own terms..."*).
- **Controlled Emphasis**: Wrap 1–3 punch words in `**bold bright gold**` or `*italic champagne gold*`.
- **Comment-Bait Trigger**: Include one slightly debatable or hyper-specific detail (e.g., *"surprise birthday party"* for Pisces, *"Level 4 🙂"*) to spark organic replies.
- **Tone Calibration**: Clever, tasteful, PG-13 by default. Only add explicit profanity or spicy bedroom framing if explicitly requested.

---

## 6. Platform-Specific Copy & Caption Blueprints

### A. Instagram Captions (`@_astroinsight_`)
Choose one of 3 proven styles:

1. **Style A — Community & Engagement Engine** *(Best for duality, humor, quirks, flirting, levels, All-12 gags — 110–180 words)*
   - **Line 1**: Punchy 1-line hook + 1 emoji (`💀`, `🙃`, `✨`).
   - **Body**: Stereotype vs. reality flip + 2 short vivid paragraphs **OR** a 4-point mini checklist (`✦ Label: sharp insight`).
   - **Closer**: 1–2 validating lines.
   - **CTA Stack**:
     ```text
     💬 [Sign], [specific either/or or confession question]?
     ✨ Save this if you feel called out.
     📩 Send this to [someone who needs this / your favorite person].
     🔮 Follow @_astroinsight_ for daily cosmic truth — full readings at astroinsight.space (link in bio).
     ```
2. **Style B — Deep Editorial + Website Funnel** *(Best for confessions, boundaries, manifestations, high-trust branding — 120–170 words)*
   - Single cohesive, psychologically perceptive paragraph (zero "like if..." spam) moving from *surface behavior → hidden emotional motive → what they truly crave → warm validation*.
   - Blank line + soft bio funnel: `Read your free daily horoscope & synastry compatibility — link in bio 🔮✨`
3. **Style C — Poetic Carousel Wrap-Up** *(Best for 5–7 slide carousels — 90–140 words)*
   - Playful opening riffing on Slide 1 → weaves Slides 2–6 together → ends with signature parallel-colon closer:
     `The patience: selective. The boundaries: ironclad. The texts: delayed. The in-person aura: ten out of ten. ✨♓`
- **Instagram Hashtags**: 5–7 clean tags separated by a blank line (`#[sign] #[sign]energy #astrology #zodiacsigns #horoscope #astroinsight`).

### B. Facebook Posts (`Astro Insight`)
- **Length**: 70–140 words — conversational, shareable, and built for partner/friend tagging.
- **Engagement Question**: End with 1 clear, warm discussion question (`"Taurus, which side is running the show today?"`).
- **Direct Clickable Link**: Include `https://astroinsight.space/` cleanly at the end or as a ready-to-paste **First Comment** to protect organic reach.
- **Hashtags**: 2–3 max (`#Taurus #Astrology #AstroInsight`).

### C. X / Twitter Posts (`@_Astro_Insight_`)
- **Single Post Rule**: Strictly under **240 characters** so it reads cleanly above a `1600 × 900` or `1200 × 1200` dark-and-gold graphic and encourages quote-tweets.
- **Hook Pattern**: Drop a sharp 1–2 line punchy reaction, tease, or callout rather than repeating the image verbatim.
- **Thread Option** *(for carousels or deep dives)*: Tweet 1 = sharpest hook + graphic; Tweets 2–4 = 1–2 crisp insights each; Final Tweet = soft CTA to `https://astroinsight.space/`.
- **Hashtags**: **0–2 max** (`#Aquarius #Astrology`).

---

## 7. Canonical 12-Sign Psychological Tension Reference

| Sign | Glyph | Motto | Planet | Element | Core Psychological Tension |
|------|-------|-------|--------|---------|----------------------------|
| **Aries** | ♈︎ | I Am | Mars | Fire | Fierce, impatient pioneer vs. secretly soft loyalist who wants to be chosen first |
| **Taurus** | ♉︎ | I Have | Venus | Earth | Quiet, sensual homebody vs. 24/7 yapper with their safe person; angel on standby, ruthless if betrayed |
| **Gemini** | ♊︎ | I Think | Mercury | Air | Quick-witted social chameleon vs. deeply private overthinker who vanishes to recharge |
| **Cancer** | ♋︎ | I Feel | Moon | Water | Warm caretaker with a hard shell vs. quiet memory-keeper who shuts the door permanently |
| **Leo** | ♌︎ | I Will | Sun | Fire | Magnetic, generous warmth vs. quietly craving effortless reciprocity without having to ask |
| **Virgo** | ♍︎ | I Analyze | Mercury | Earth | Hyper-competent fixer vs. exhausted soft heart who melts when someone else takes charge |
| **Libra** | ♎︎ | I Balance | Venus | Air | Charming peacekeeper vs. ice-cold boundary cutter once disrespect tips the scales |
| **Scorpio** | ♏︎ | I Desire | Pluto | Water | "Mysterious" aura vs. painfully awkward until safe, then unfiltered ride-or-die devotion |
| **Sagittarius** | ♐︎ | I See | Jupiter | Fire | Blunt, freedom-loving comedian vs. deep 2 AM philosopher terrified of shallow cages |
| **Capricorn** | ♑︎ | I Use | Saturn | Earth | Stoic empire-builder vs. secretly goofy, deeply protective provider who hates admitting fatigue |
| **Aquarius** | ♒︎ | I Know | Uranus | Air | Detached, sarcastic visionary vs. physical-touch cuddle bug thinking of you all day |
| **Pisces** | ♓︎ | I Believe | Neptune | Water | Dreamy romantic with golden-retriever warmth vs. black-cat boundaries & zero tolerance for disrespect |

---

## 8. Rendering & Reshuffle Commands + AI Prompt Templates

### Option 1: Local Deterministic Renderer (Inside Astro-Insight Workspace)
```bash
# Single post on a specific background (midnight-cosmos | eclipse-halo | nebula-velvet | celestial-grid | shuffle)
python3 .agents/skills/astro-instagram-posts/scripts/render_post.py \
  --sign Scorpio --layout quote --format ig-portrait --bg eclipse-halo \
  --text "Unfortunately, there is nothing mysterious about Scorpios. They're just **awkward as hell** until they feel safe." \
  --out ./social_output/scorpio_eclipse.png

# Auto-reshuffle across all 4 backgrounds on a multi-slide carousel JSON
python3 .agents/skills/astro-instagram-posts/scripts/render_post.py \
  --spec ./social_output/pisces_carousel.json --bg shuffle --out-dir ./social_output/pisces/

# Blank template (zero text in center) on any theme and platform size
python3 .agents/skills/astro-instagram-posts/scripts/render_post.py \
  --layout template --bg nebula-velvet --format x-landscape \
  --out ./templates/social/nebula-velvet/x-landscape-1600x900.png
```
Supported `--layout` values: `quote`, `list`, `levels`, `all12`, `manifesto`, `micro`, `template`.

### Option 2: External AI Image Prompts (1 Prompt per Background Theme)
- **Theme 1 (`midnight-cosmos`)**: *"Minimalist luxury astrology graphic ([ASPECT RATIO]). Deep midnight navy (#0f172a) fading to obsidian (#05070a) radial sky with fine gold stardust, subtle golden line-art [SIGN] constellation, fine double gold rectangular frame with 4-point corner stars, centered luminous champagne-gold (#edd078) Playfair Display serif typography reading: '[TEXT]', footer '[HANDLE] ✦ astroinsight.space'."*
- **Theme 2 (`eclipse-halo`)**: *"Minimalist luxury tarot-inspired astrology graphic ([ASPECT RATIO]). Velvety obsidian black (#05070a) backdrop with a soft luminous golden solar-eclipse corona ring behind center, ornate antique-gold (#d4af37) cathedral arch hairline frame, centered champagne-gold (#edd078) Playfair Display serif typography reading: '[TEXT]', footer '[HANDLE] ✦ astroinsight.space'."*
- **Theme 3 (`nebula-velvet`)**: *"Minimalist luxury editorial astrology graphic ([ASPECT RATIO]). Nocturnal deep indigo-plum cosmos with faint warm golden diagonal stardust galaxy stream, minimalist open Art-Deco antique-gold L-shaped corner brackets with tiny star jewels, centered champagne-gold (#edd078) Playfair Display serif typography reading: '[TEXT]', footer '[HANDLE] ✦ astroinsight.space'."*
- **Theme 4 (`celestial-grid`)**: *"Minimalist antique celestial observatory astrology graphic ([ASPECT RATIO]). Charcoal obsidian (#06080d) backdrop with ultra-faint antique-gold concentric astronomical meridian circles and degree ticks, clean horizontal top and bottom gold hairline dividers with centered 4-point diamond star (no box frame), centered champagne-gold (#edd078) Playfair Display serif typography reading: '[TEXT]', footer '[HANDLE] ✦ astroinsight.space'."*

---

## 9. Deliverable Format & Quality Checklist

Whenever this skill is invoked, always output:
1. **Post Concept**: Sign, Archetype, Chosen Background Theme (`midnight-cosmos` / `eclipse-halo` / `nebula-velvet` / `celestial-grid` / `shuffle`), Target Platform(s) & Size(s).
2. **On-Image Copy**: Exact text formatted with `**gold highlight**` and `*italic*` cues (or slide-by-slide breakdown for carousels).
3. **Ready-to-Post Copy**: Platform-adapted Instagram caption, Facebook post, and/or X post (+ hashtags).
4. **Rendered Graphic(s)** (when running locally with `render_post.py`) **OR** matching theme visual prompt.

**Pre-Delivery Checks**:
- [ ] Dark cosmic background + golden typography (never white/black).
- [ ] Background theme reshuffles cleanly (never the exact same theme back-to-back in a batch or carousel unless requested).
- [ ] All 12 signs appear once in canonical order on any 12-sign post.
- [ ] Correct handle for each platform (`@_astroinsight_` IG, `Astro Insight` FB, `@_Astro_Insight_` X).
- [ ] Caption expands the insight rather than repeating the graphic verbatim.
