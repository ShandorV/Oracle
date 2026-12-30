# Astro Insight

Live site: **[astroinsight.space](https://astroinsight.space)**

Static astrology platform featuring daily/weekly/monthly horoscopes, a 78-pair zodiac compatibility matrix with live birth-date synastry, interactive astrology calculators (including the 2026–2028 Eclipse Calculator), Cosmic Arcade games, and an editorial library of zodiac, planet, element, and transit guides.

---

## Key Features & Live URLs

| Feature | Path | Description |
| --- | --- | --- |
| Home & Live Readings | `/` | Interactive daily reading modal, Tarot spread, and hub navigation |
| Daily, Weekly & Monthly Horoscopes | `/horoscopes/` | All 12 signs with live Worker forecasts + static editorial guidance |
| Zodiac Compatibility Matrix | `/compatibility/` | All 78 unique pairings with aspect/element breakdowns & natal synastry |
| 2026–2028 Eclipse Calculator | `/eclipse-calculator` | Personal Sun-degree aspect checker, Whole Sign Houses & eclipse calendar |
| Astrology Calculators | `/pages/calculators.html` | Moon, Venus & Mars signs, Saturn Return timeline, and Life Path Number |
| Cosmic Arcade | `/pages/games.html` | 6 multi-level astrology & tarot mini-games |
| Editorial Library | `/pages/articles.html` | 60+ guides across zodiac signs, planets, elements, finance & transits |

---

## Repository Structure

```text
.
├── index.html                 # Main landing page
├── 404.html                   # Custom 404 page
├── eclipse-calculator/        # Standalone 2026–2028 Eclipse Calculator (/eclipse-calculator)
├── horoscopes/                # Hub + 12 sign horoscope pages
├── compatibility/             # Hub + 78 unique sign-pair compatibility pages
├── articles/
│   ├── zodiac/                # 12 zodiac sign deep-dive guides
│   ├── planets/               # 10 planetary guides
│   ├── elements/              # 4 element guides (Fire, Earth, Air, Water)
│   └── guides/                # Transit, Tarot, relationship & finance guides
├── pages/                     # Core hubs & legal pages (articles, calculators, games, about, privacy, terms, support)
├── css/                       # Stylesheets (style.css, sub.css)
├── js/                        # Client scripts (UI, canvas, calculators, share cards, cookie consent)
├── image/                     # Article artwork & Open Graph images (WebP / PNG)
├── icon/                      # App icons & favicons
├── manifest.json              # PWA manifest
├── sw.js                      # Service worker
├── robots.txt                 # Crawler directives
├── sitemap.xml                # XML sitemap (165 URLs)
└── _redirects                 # 301 redirect rules (Cloudflare Pages)
```

### Legacy Root Redirect Stubs
A small set of root HTML files (`about.html`, `articles.html`, `calculators.html`, `games.html`, `helpcenter.html`, `intro-astrology-guide.html`, `privacy.html`, `quiz.html`, `support.html`, `terms.html`) remain intentionally at the root as instant meta-refresh + canonical redirects to `/pages/*`. Keeping them prevents broken bookmarks and 404s on hosts that do not process `_redirects`.

---

## Deployment & Remotes

- **Test repo (`origin`):** `Modified242/Astro-insight-test-rendszer` — preview changes here first.
- **Production (`oracle`):** `ShandorV/Oracle` — live production branch (`main`). Local dev/agent folders are excluded from production.

### Notes
- Daily horoscopes and birth-date synastry pull live ephemeris readings from Cloudflare Workers (`celestialreadings.astroinsight.workers.dev` and `natal-engine.astroinsight.workers.dev`).
- Update `<lastmod>` in `sitemap.xml` only for pages whose content actually changed.
- When consolidating or retiring a URL, add a `301` rule in `_redirects`, update internal links, and remove the old URL from `sitemap.xml`.

---

© 2026 Astro Insight. For entertainment and self-reflection purposes only.
