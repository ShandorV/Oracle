// ==========================================
// ASTRO INSIGHT — CELESTIAL GOLD SVG TAROT ARTWORK
// Bespoke vector emblems for all 22 Major Arcana & 4 Minor Suits
// ==========================================

(function () {
    const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI"];

    const MAJOR_MOTIFS = {
        0: `<circle cx="50" cy="24" r="9"/><path d="M50 11V6M50 38v4M36 24h-4M68 24h-4M39 14l-3-3M61 14l3-3"/><path d="M22 86 L46 56 L62 70 L78 52"/><circle cx="50" cy="50" r="3" fill="currentColor"/>`,
        1: `<path d="M30 24 C30 16, 44 16, 50 24 C56 32, 70 32, 70 24 C70 16, 56 16, 50 24 C44 32, 30 32, 30 24 Z"/><line x1="50" y1="38" x2="50" y2="82"/><polygon points="50,34 55,44 50,41 45,44" fill="currentColor"/><circle cx="32" cy="64" r="4"/><circle cx="68" cy="64" r="4"/>`,
        2: `<path d="M56 26 A18 18 0 1 0 56 62 A13 13 0 1 1 56 26 Z"/><line x1="26" y1="20" x2="26" y2="82"/><line x1="74" y1="20" x2="74" y2="82"/><path d="M22 20h8M70 20h8M22 82h8M70 82h8"/>`,
        3: `<circle cx="50" cy="40" r="16"/><line x1="50" y1="56" x2="50" y2="82"/><line x1="38" y1="70" x2="62" y2="70"/><path d="M34 22 L42 14 L50 20 L58 14 L66 22"/>`,
        4: `<path d="M30 78 V38 L50 22 L70 38 V78 Z"/><line x1="50" y1="22" x2="50" y2="78"/><circle cx="50" cy="48" r="7"/><path d="M36 24 C28 16, 20 24, 26 32 M64 24 C72 16, 80 24, 74 32"/>`,
        5: `<line x1="50" y1="16" x2="50" y2="84"/><line x1="36" y1="28" x2="64" y2="28"/><line x1="32" y1="42" x2="68" y2="42"/><line x1="38" y1="56" x2="62" y2="56"/><circle cx="34" cy="74" r="5"/><circle cx="66" cy="74" r="5"/>`,
        6: `<circle cx="50" cy="24" r="9"/><path d="M50 38 C38 38, 28 52, 34 68 C40 76, 50 82, 50 82 C50 82, 60 76, 66 68 C72 52, 62 38, 50 38 Z"/><circle cx="34" cy="54" r="3" fill="currentColor"/><circle cx="66" cy="54" r="3" fill="currentColor"/>`,
        7: `<polygon points="50,16 74,40 66,76 34,76 26,40"/><circle cx="30" cy="76" r="8"/><circle cx="70" cy="76" r="8"/><polygon points="50,30 54,42 66,42 56,50 60,62 50,54 40,62 44,50 34,42 46,42"/>`,
        8: `<path d="M30 26 C30 18, 44 18, 50 26 C56 34, 70 34, 70 26 C70 18, 56 18, 50 26 C44 34, 30 34, 30 26 Z"/><circle cx="50" cy="58" r="18"/><circle cx="50" cy="58" r="10"/><path d="M50 40 V34 M50 76 V82 M32 58 H26 M68 58 H74"/>`,
        9: `<path d="M40 30 H60 L66 62 L50 78 L34 62 Z"/><line x1="50" y1="14" x2="50" y2="30"/><polygon points="50,42 53,51 62,51 55,56 58,65 50,60 42,65 45,56 38,51 47,51" fill="currentColor"/>`,
        10: `<circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="16"/><circle cx="50" cy="50" r="4" fill="currentColor"/><line x1="50" y1="22" x2="50" y2="78"/><line x1="22" y1="50" x2="78" y2="50"/><line x1="30" y1="30" x2="70" y2="70"/><line x1="70" y1="30" x2="30" y2="70"/>`,
        11: `<line x1="50" y1="16" x2="50" y2="82"/><line x1="24" y1="34" x2="76" y2="34"/><path d="M24 34 L16 56 H32 Z M76 34 L68 56 H84 Z"/><line x1="36" y1="82" x2="64" y2="82"/>`,
        12: `<line x1="24" y1="22" x2="76" y2="22"/><line x1="50" y1="22" x2="50" y2="62"/><polygon points="50,78 38,60 62,60"/><circle cx="50" cy="78" r="7"/>`,
        13: `<path d="M54 22 A22 22 0 1 0 54 66 A16 16 0 1 1 54 22 Z"/><circle cx="54" cy="44" r="6"/><path d="M54 50 V80 M44 68 C50 64, 58 64, 64 68"/>`,
        14: `<path d="M30 24 H46 L42 44 H34 Z M54 54 H70 L66 74 H58 Z"/><path d="M38 44 C46 50, 54 50, 62 54" stroke-dasharray="3 3"/><polygon points="50,18 55,28 45,28"/>`,
        15: `<polygon points="50,76 28,32 72,32"/><polygon points="50,24 68,60 32,60"/><circle cx="50" cy="50" r="5" fill="currentColor"/>`,
        16: `<rect x="36" y="34" width="28" height="48"/><path d="M32 34 L40 22 L50 30 L60 22 L68 34"/><path d="M68 14 L52 36 L60 38 L44 58" stroke-width="2.5"/>`,
        17: `<polygon points="50,16 55,39 78,44 55,49 50,72 45,49 22,44 45,39"/><circle cx="28" cy="24" r="2.5" fill="currentColor"/><circle cx="72" cy="24" r="2.5" fill="currentColor"/><circle cx="28" cy="68" r="2.5" fill="currentColor"/><circle cx="72" cy="68" r="2.5" fill="currentColor"/><path d="M24 82 Q37 76 50 82 T76 82"/>`,
        18: `<path d="M54 20 A16 16 0 1 0 54 52 A11 11 0 1 1 54 20 Z"/><rect x="22" y="54" width="12" height="28"/><rect x="66" y="54" width="12" height="28"/><path d="M40 82 Q50 66 60 82"/>`,
        19: `<circle cx="50" cy="48" r="16"/><path d="M50 16 V26 M50 70 V80 M18 48 H28 M72 48 H82 M27 25 L34 32 M66 64 L73 71 M73 25 L66 32 M34 64 L27 71"/>`,
        20: `<path d="M50 18 V54 M38 54 L50 76 L62 54 Z"/><path d="M24 34 C34 26, 42 30, 50 36 C58 30, 66 26, 76 34"/><path d="M30 82 Q50 72 70 82"/>`,
        21: `<ellipse cx="50" cy="50" rx="22" ry="32"/><circle cx="50" cy="50" r="10"/><circle cx="24" cy="24" r="3" fill="currentColor"/><circle cx="76" cy="24" r="3" fill="currentColor"/><circle cx="24" cy="76" r="3" fill="currentColor"/><circle cx="76" cy="76" r="3" fill="currentColor"/>`
    };

    const SUIT_MOTIFS = {
        wands: `<line x1="50" y1="18" x2="50" y2="82" stroke-width="2.6"/><path d="M50 28 C42 22, 36 26, 38 32 M50 42 C58 36, 64 40, 62 46 M50 56 C42 50, 36 54, 38 60"/><polygon points="50,12 54,20 46,20" fill="currentColor"/>`,
        cups: `<path d="M30 24 H70 C70 46, 60 56, 50 56 C40 56, 30 46, 30 24 Z"/><line x1="50" y1="56" x2="50" y2="76"/><line x1="36" y1="76" x2="64" y2="76"/><path d="M36 32 Q50 38 64 32"/>`,
        swords: `<line x1="50" y1="14" x2="50" y2="80" stroke-width="2.4"/><polygon points="50,10 55,22 45,22" fill="currentColor"/><line x1="32" y1="64" x2="68" y2="64" stroke-width="2.4"/><circle cx="50" cy="83" r="3.5" fill="currentColor"/>`,
        pentacles: `<circle cx="50" cy="50" r="28"/><polygon points="50,24 57,44 76,44 61,55 66,74 50,62 34,74 39,55 24,44 43,44"/>`
    };

    window.getTarotCardSvg = function (card) {
        if (!card || !card.id) return '';
        let motif = '';
        let badge = '✦';

        if (card.id.startsWith('major_')) {
            const idx = parseInt(card.id.split('_')[1], 10);
            motif = MAJOR_MOTIFS[idx] || MAJOR_MOTIFS[17];
            badge = ROMAN[idx] || '✦';
        } else {
            const parts = card.id.split('_');
            const suit = parts[1] || 'pentacles';
            const num = parseInt(parts[2], 10) || 1;
            motif = SUIT_MOTIFS[suit] || SUIT_MOTIFS.pentacles;
            badge = num === 1 ? 'A' : num <= 10 ? String(num) : ['P', 'Kn', 'Q', 'K'][num - 11] || '✦';
        }

        return `
            <svg class="tarot-svg-art" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="4" y="4" width="92" height="92" rx="6" stroke-opacity="0.35" stroke-width="1"/>
                <text x="50" y="13" text-anchor="middle" fill="currentColor" stroke="none" font-size="8" font-family="Playfair Display, Georgia, serif" letter-spacing="1">${badge}</text>
                ${motif}
            </svg>
        `;
    };
})();
