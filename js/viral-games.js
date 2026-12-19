// ==========================================
// ASTRO INSIGHT — VIRAL GAMES & QUIZZES
// 1. Daily Cosmic Challenge (Wordle-style shareable daily puzzle)
// 2. "Which Major Arcana Card Are You?" Personality Quiz
// ==========================================

(function () {
    const DAILY_BANK = [
        { q: "Which planet is the traditional ruler of Scorpio?", opts: ["Mars", "Venus", "Mercury", "Jupiter"], ans: 0 },
        { q: "Which astrological house governs partnerships and marriage?", opts: ["4th House", "7th House", "9th House", "11th House"], ans: 1 },
        { q: "Which three signs belong to the Cardinal modality alongside Aries?", opts: ["Leo, Sagittarius, Aquarius", "Cancer, Libra, Capricorn", "Taurus, Leo, Scorpio", "Gemini, Virgo, Pisces"], ans: 1 },
        { q: "At roughly what age does your first Saturn Return peak?", opts: ["18–20", "27–30", "35–38", "42–45"], ans: 1 },
        { q: "In which zodiac sign is Venus exalted?", opts: ["Aries", "Virgo", "Pisces", "Capricorn"], ans: 2 },
        { q: "What aspect forms a 120° angle of natural harmony between two planets?", opts: ["Square", "Opposition", "Trine", "Sextile"], ans: 2 },
        { q: "Which Major Arcana card is traditionally linked to Sagittarius?", opts: ["Temperance", "The Hermit", "The Chariot", "The Tower"], ans: 0 },
        { q: "Which element is shared by Taurus, Virgo, and Capricorn?", opts: ["Fire", "Water", "Air", "Earth"], ans: 3 },
        { q: "Your Rising Sign (Ascendant) is determined by which birth detail?", opts: ["Birth Year", "Exact Birth Time & Location", "Moon Phase", "Day of Week"], ans: 1 },
        { q: "Which planet rules communication, travel, and Gemini & Virgo?", opts: ["Mercury", "Mars", "Saturn", "Uranus"], ans: 0 },
        { q: "What is the opposite (sister) sign of Leo?", opts: ["Scorpio", "Aquarius", "Taurus", "Libra"], ans: 1 },
        { q: "Which house represents career, public reputation, and legacy?", opts: ["2nd House", "6th House", "10th House", "12th House"], ans: 2 },
        { q: "A New Moon occurs when the Sun and Moon are in which aspect?", opts: ["Conjunction (0°)", "Square (90°)", "Trine (120°)", "Opposition (180°)"], ans: 0 },
        { q: "Which planet is associated with expansion, luck, and philosophy?", opts: ["Saturn", "Jupiter", "Neptune", "Pluto"], ans: 1 },
        { q: "Which sign is the Mutable Water sign of the zodiac?", opts: ["Cancer", "Scorpio", "Pisces", "Aquarius"], ans: 2 },
        { q: "In Tarot, which Minor Arcana suit corresponds to the Fire element?", opts: ["Cups", "Swords", "Pentacles", "Wands"], ans: 3 },
        { q: "Which planet rules Libra and Taurus?", opts: ["Venus", "Moon", "Sun", "Mercury"], ans: 0 },
        { q: "What does the North Node in a natal chart symbolize?", opts: ["Past-life comfort zone", "Soul growth & destiny direction", "Daily routine", "Financial inheritance"], ans: 1 },
        { q: "Which sign begins the astrological new year at the Spring Equinox?", opts: ["Capricorn", "Pisces", "Aries", "Leo"], ans: 2 },
        { q: "A 90° aspect that creates productive friction and drive is called a:", opts: ["Sextile", "Square", "Trine", "Quincunx"], ans: 1 },
        { q: "Which planet governs structure, discipline, and karmic lessons?", opts: ["Saturn", "Uranus", "Mars", "Jupiter"], ans: 0 },
        { q: "Which zodiac sign is ruled by the Moon?", opts: ["Pisces", "Libra", "Cancer", "Taurus"], ans: 2 },
        { q: "In Tarot, Cups represent which element?", opts: ["Air", "Earth", "Fire", "Water"], ans: 3 },
        { q: "Which astrological house governs subconscious dreams and solitude?", opts: ["1st House", "5th House", "8th House", "12th House"], ans: 3 },
        { q: "Which sign is the Fixed Air sign?", opts: ["Gemini", "Libra", "Aquarius", "Sagittarius"], ans: 2 }
    ];

    const ARCANA_QUESTIONS = [
        {
            q: "When you face an unexpected turning point in life, what is your first instinct?",
            opts: [
                { text: "Make a bold plan and turn resources into momentum.", key: "magician" },
                { text: "Pause, listen to my intuition, and read between the lines.", key: "priestess" },
                { text: "Create comfort and check in on the people I love.", key: "empress" },
                { text: "Step back alone to think deeply until the truth clicks.", key: "hermit" }
            ]
        },
        {
            q: "What kind of energy do friends come to you for most?",
            opts: [
                { text: "Warmth, optimism, and hype when they doubt themselves.", key: "sun" },
                { text: "Calm hope and perspective when everything feels heavy.", key: "star" },
                { text: "Sharp strategy and help making something happen fast.", key: "magician" },
                { text: "Deep, judgment-free listening and uncanny insight.", key: "priestess" }
            ]
        },
        {
            q: "Pick your ideal midnight ritual:",
            opts: [
                { text: "Journaling under soft lamplight with total silence.", key: "hermit" },
                { text: "Stargazing on a balcony and dreaming about the future.", key: "star" },
                { text: "Pulling tarot cards or decoding a vivid dream.", key: "priestess" },
                { text: "Sketching, cooking, or surrounding myself with beauty.", key: "empress" }
            ]
        },
        {
            q: "Which compliment hits closest to home?",
            opts: [
                { text: "\"You light up every room without even trying.\"", key: "sun" },
                { text: "\"You always know how to manifest what you envision.\"", key: "magician" },
                { text: "\"Being around you feels like exhaling after a long week.\"", key: "empress" },
                { text: "\"You see things nobody else notices.\"", key: "hermit" }
            ]
        },
        {
            q: "What is your biggest cosmic shadow when you're off-balance?",
            opts: [
                { text: "Withdrawing too far into my own head.", key: "hermit" },
                { text: "Spreading my energy across too many projects at once.", key: "magician" },
                { text: "Over-giving until my own cup runs dry.", key: "empress" },
                { text: "Idealizing possibilities instead of acting today.", key: "star" }
            ]
        },
        {
            q: "Choose the celestial image that feels most familiar right now:",
            opts: [
                { text: "Morning sunlight breaking cleanly across an open horizon", key: "sun" },
                { text: "A crescent moon reflected on completely still dark water", key: "priestess" },
                { text: "A single clear star visible in a quiet midnight sky", key: "star" },
                { text: "A steady lantern lighting a steep mountain trail", key: "hermit" }
            ]
        },
        {
            q: "How do you measure a truly successful year?",
            opts: [
                { text: "Joy, unforgettable memories, and living unapologetically.", key: "sun" },
                { text: "Mastering a new skill and bringing a bold vision to life.", key: "magician" },
                { text: "Healing deeply and feeling aligned with my purpose.", key: "star" },
                { text: "Building abundance, peace, and nurturing my inner circle.", key: "empress" }
            ]
        }
    ];

    const ARCANA_PROFILES = {
        magician: {
            key: "magician",
            symbol: "⚡",
            color: "#d4af37",
            title: "The Magician",
            tagline: "Manifestation, Resourcefulness & Pure Willpower",
            description: "You are a natural catalyst. Where others see obstacles, you see raw materials waiting to be shaped. With sharp focus and creative adaptability, you bridge ideas and reality faster than almost anyone around you.",
            traits: "Resourceful • Magnetic • Visionary"
        },
        priestess: {
            key: "priestess",
            symbol: "🌙",
            color: "#a855f7",
            title: "The High Priestess",
            tagline: "Intuition, Mystery & Quiet Knowing",
            description: "Your superpower is perception. You sense shifts in energy long before words are spoken, and your inner compass rarely steers you wrong. You thrive when you protect your peace and trust your subtle instincts.",
            traits: "Intuitive • Perceptive • Enigmatic"
        },
        empress: {
            key: "empress",
            symbol: "🌿",
            color: "#10b981",
            title: "The Empress",
            tagline: "Abundance, Creativity & Warm Magnetism",
            description: "You bring life, beauty, and emotional richness to everything you touch. People gravitate toward your grounded warmth and creative eye. Your highest power blooms when you nourish yourself as generously as others.",
            traits: "Nurturing • Creative • Abundant"
        },
        hermit: {
            key: "hermit",
            symbol: "🕯️",
            color: "#38bdf8",
            title: "The Hermit",
            tagline: "Wisdom, Depth & Inner Illumination",
            description: "You are an old soul who values authenticity over noise. Solitude isn't loneliness for you—it's where your sharpest clarity is forged. When you speak, people listen because your insight comes from real depth.",
            traits: "Wise • Independent • Reflective"
        },
        star: {
            key: "star",
            symbol: "✨",
            color: "#60a5fa",
            title: "The Star",
            tagline: "Hope, Renewal & Celestial Alignment",
            description: "You carry quiet resilience and visionary grace. Even after storms, you find the silver thread forward and inspire others to believe in better chapters. Your presence feels like fresh air and renewed faith.",
            traits: "Hopeful • Healing • Inspiring"
        },
        sun: {
            key: "sun",
            symbol: "☀️",
            color: "#f59e0b",
            title: "The Sun",
            tagline: "Radiance, Vitality & Unapologetic Joy",
            description: "You are pure solar momentum. Honest, bold, and full of warmth, you remind everyone around you that life is meant to be experienced vividly. When you embrace your authentic confidence, doors open effortlessly.",
            traits: "Radiant • Bold • Joyful"
        }
    };

    function getTodayKeyAndNumber() {
        let key = new Date().toISOString().slice(0, 10);
        if (typeof getNyDateParts === 'function') {
            const p = getNyDateParts();
            key = p.dateKey || `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
        }
        const epoch = new Date('2026-01-01T00:00:00Z').getTime();
        const cur = new Date(key + 'T00:00:00Z').getTime();
        const dayNum = Math.max(1, Math.floor((cur - epoch) / 86400000) + 1);
        return { key, dayNum };
    }

    function getDailyQuestions(dayNum) {
        let seed = dayNum * 9301 + 49297;
        const pool = [...DAILY_BANK];
        const picked = [];
        for (let i = 0; i < 5; i++) {
            seed = (seed * 16807) % 2147483647;
            const idx = seed % pool.length;
            picked.push(pool.splice(idx, 1)[0]);
        }
        return picked;
    }

    let dailyState = { index: 0, results: [], questions: [], finished: false };
    let arcanaState = { index: 0, scores: {} };
    let lastArcanaProfile = null;

    function hideAllViews() {
        const hub = document.getElementById('hubView');
        if (hub) hub.style.display = 'none';
        document.querySelectorAll('[id$="View"]').forEach(el => {
            if (el.id !== 'hubView') el.style.display = 'none';
        });
    }

    window.openViralMode = function (mode) {
        hideAllViews();
        if (mode === 'daily') {
            const view = document.getElementById('dailyChallengeView');
            if (view) view.style.display = 'block';
            initDailyChallenge();
        } else if (mode === 'arcana') {
            const view = document.getElementById('arcanaQuizView');
            if (view) view.style.display = 'block';
            initArcanaQuiz();
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Patch returnToHub so it also hides our new views
    const origReturnToHub = window.returnToHub;
    window.returnToHub = function () {
        const dv = document.getElementById('dailyChallengeView');
        const av = document.getElementById('arcanaQuizView');
        if (dv) dv.style.display = 'none';
        if (av) av.style.display = 'none';
        if (typeof origReturnToHub === 'function') {
            origReturnToHub();
        } else {
            const hub = document.getElementById('hubView');
            if (hub) hub.style.display = 'block';
        }
    };

    function initDailyChallenge() {
        const { key, dayNum } = getTodayKeyAndNumber();
        const dayEl = document.getElementById('daily-day-num');
        if (dayEl) dayEl.textContent = `#${dayNum}`;

        const saved = safeJsonParse(safeStorageGet(localStorage, 'astro_daily_challenge'), null);
        dailyState.questions = getDailyQuestions(dayNum);

        if (saved && saved.dateKey === key && Array.isArray(saved.results) && saved.results.length === 5) {
            dailyState.results = saved.results;
            dailyState.finished = true;
            renderDailySummary(dayNum, saved.streak || 1);
            return;
        }

        dailyState.index = 0;
        dailyState.results = [];
        dailyState.finished = false;
        renderDailyQuestion();
    }

    function renderDailyQuestion() {
        const body = document.getElementById('daily-challenge-body');
        if (!body) return;
        const item = dailyState.questions[dailyState.index];
        const pips = [0, 1, 2, 3, 4].map(i => {
            if (i < dailyState.results.length) return `<span class="daily-pip ${dailyState.results[i] ? 'is-ok' : 'is-no'}"></span>`;
            return `<span class="daily-pip ${i === dailyState.index ? 'is-cur' : ''}"></span>`;
        }).join('');

        body.innerHTML = `
            <div class="daily-pips-row">${pips}</div>
            <div class="arcade-prompt-caption" style="margin-bottom: 12px;">Question ${dailyState.index + 1} of 5</div>
            <h3 class="arcade-prompt-text" style="margin-bottom: 24px;">${escapeHtml(item.q)}</h3>
            <div class="arcade-choices-grid">
                ${item.opts.map((opt, idx) => `<button type="button" class="arcade-choice-btn" onclick="answerDailyQuestion(${idx})">${escapeHtml(opt)}</button>`).join('')}
            </div>
        `;
    }

    window.answerDailyQuestion = function (choiceIdx) {
        if (dailyState.finished) return;
        const item = dailyState.questions[dailyState.index];
        const isCorrect = choiceIdx === item.ans;
        dailyState.results.push(isCorrect);

        const btns = document.querySelectorAll('#daily-challenge-body .arcade-choice-btn');
        btns.forEach((b, idx) => {
            b.disabled = true;
            if (idx === item.ans) b.classList.add('is-correct');
            else if (idx === choiceIdx && !isCorrect) b.classList.add('is-wrong');
        });

        setTimeout(() => {
            dailyState.index += 1;
            if (dailyState.index >= 5) {
                dailyState.finished = true;
                const { key, dayNum } = getTodayKeyAndNumber();
                const prev = safeJsonParse(safeStorageGet(localStorage, 'astro_daily_challenge'), {});
                let streak = 1;
                if (prev && prev.dateKey) {
                    const diff = Math.round((new Date(key) - new Date(prev.dateKey)) / 86400000);
                    if (diff === 1) streak = (prev.streak || 0) + 1;
                    else if (diff === 0) streak = prev.streak || 1;
                }
                safeStorageSet(localStorage, 'astro_daily_challenge', JSON.stringify({
                    dateKey: key,
                    results: dailyState.results,
                    streak
                }));
                if (typeof awardArcadeXP === 'function') awardArcadeXP(dailyState.results.filter(Boolean).length * 15);
                renderDailySummary(dayNum, streak);
            } else {
                renderDailyQuestion();
            }
        }, 650);
    };

    function renderDailySummary(dayNum, streak) {
        const body = document.getElementById('daily-challenge-body');
        if (!body) return;
        const score = dailyState.results.filter(Boolean).length;
        const grid = dailyState.results.map(ok => ok ? '🟩' : '⬛').join('');
        const pips = dailyState.results.map(ok => `<span class="daily-pip ${ok ? 'is-ok' : 'is-no'}"></span>`).join('');
        const rank = score === 5 ? 'Celestial Master' : score >= 4 ? 'Star Navigator' : score >= 3 ? 'Cosmic Seeker' : 'Apprentice Stargazer';

        body.innerHTML = `
            <div class="daily-pips-row" style="margin-bottom: 18px;">${pips}</div>
            <h3 style="color: var(--glow-color); font-size: 1.9rem; margin: 0 0 8px;">${score} / 5 — ${rank}</h3>
            <p class="arcade-prompt-caption" style="margin-bottom: 26px;">Challenge #${dayNum} complete · ${streak}-day streak · A new set unlocks tomorrow.</p>
            <div class="share-card-actions">
                <button type="button" class="glow-btn" onclick="shareDailyChallengeResult(${dayNum}, ${score}, ${streak}, '${grid}', this)">Copy Shareable Result</button>
                <button type="button" class="glow-btn outline" onclick="openViralMode('arcana')">Try Major Arcana Quiz</button>
            </div>
        `;
    }

    window.shareDailyChallengeResult = function (dayNum, score, streak, grid, btnEl) {
        const url = window.location.origin + window.location.pathname;
        const text = `Astro Insight Daily #${dayNum} 🌕✨\n${score}/5 · 🔥 ${streak}d Streak\n${grid}\nPlay today's cosmic challenge: ${url}`;
        const orig = btnEl ? btnEl.textContent : '';
        if (navigator.share) {
            navigator.share({ title: `Astro Insight Daily #${dayNum}`, text }).catch(() => {});
            return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => {
                if (btnEl) {
                    btnEl.textContent = 'Copied Grid to Clipboard ✦';
                    setTimeout(() => { btnEl.textContent = orig; }, 2200);
                }
            }).catch(() => {});
        }
    };

    // --- MAJOR ARCANA PERSONALITY QUIZ ---
    function initArcanaQuiz() {
        arcanaState = { index: 0, scores: {} };
        lastArcanaProfile = null;
        renderArcanaQuestion();
    }

    function renderArcanaQuestion() {
        const body = document.getElementById('arcana-quiz-body');
        if (!body) return;
        const item = ARCANA_QUESTIONS[arcanaState.index];
        const pct = Math.round((arcanaState.index / ARCANA_QUESTIONS.length) * 100);
        body.innerHTML = `
            <div class="arcade-xp-track" style="margin-bottom: 20px;"><div class="arcade-xp-fill" style="width:${pct}%"></div></div>
            <div class="arcade-prompt-caption" style="margin-bottom: 12px;">Question ${arcanaState.index + 1} of ${ARCANA_QUESTIONS.length}</div>
            <h3 class="arcade-prompt-text" style="margin-bottom: 24px;">${escapeHtml(item.q)}</h3>
            <div class="arcade-choices-grid">
                ${item.opts.map(opt => `<button type="button" class="arcade-choice-btn" onclick="answerArcanaQuestion('${opt.key}')">${escapeHtml(opt.text)}</button>`).join('')}
            </div>
        `;
    }

    window.answerArcanaQuestion = function (key) {
        arcanaState.scores[key] = (arcanaState.scores[key] || 0) + 1;
        arcanaState.index += 1;
        if (arcanaState.index >= ARCANA_QUESTIONS.length) {
            const topKey = Object.entries(arcanaState.scores).sort((a, b) => b[1] - a[1])[0]?.[0] || 'star';
            lastArcanaProfile = ARCANA_PROFILES[topKey] || ARCANA_PROFILES.star;
            if (typeof awardArcadeXP === 'function') awardArcadeXP(40);
            renderArcanaResult(lastArcanaProfile);
        } else {
            renderArcanaQuestion();
        }
    };

    function renderArcanaResult(profile) {
        const body = document.getElementById('arcana-quiz-body');
        if (!body) return;
        const cardIdMap = { magician: 'major_1', priestess: 'major_2', empress: 'major_3', hermit: 'major_9', star: 'major_17', sun: 'major_19' };
        const svgArt = typeof window.getTarotCardSvg === 'function' ? window.getTarotCardSvg({ id: cardIdMap[profile.key] || 'major_17' }) : '';
        body.innerHTML = `
            <div style="width: 112px; margin: 0 auto 14px; color: var(--glow-color);">${svgArt}</div>
            <div class="editorial-eyebrow">Your Major Arcana Archetype</div>
            <h3 style="color: var(--glow-color); font-size: 2.2rem; margin: 8px 0 6px;">${escapeHtml(profile.title)}</h3>
            <p style="font-style: italic; color: #cbd5e1; margin-bottom: 18px;">"${escapeHtml(profile.tagline)}"</p>
            <p style="color: var(--text-main); line-height: 1.75; max-width: 580px; margin: 0 auto 20px; font-size: 1.05rem;">${escapeHtml(profile.description)}</p>
            <div class="arcade-traits-line">${escapeHtml(profile.traits)}</div>
            <div class="share-card-actions">
                <button type="button" class="glow-btn" onclick="shareMyArcanaCard(this)">Save Portrait Card</button>
                <button type="button" class="glow-btn outline" onclick="openViralMode('arcana')">Retake Quiz</button>
                <a href="../index.html#tarot" class="arcade-ghost-btn" style="text-decoration: none;">Draw 3-Card Tarot Spread</a>
            </div>
        `;
    }

    window.shareMyArcanaCard = function (btnEl) {
        if (lastArcanaProfile && typeof window.generateArchetypeShareCard === 'function') {
            window.generateArchetypeShareCard(lastArcanaProfile, btnEl);
        }
    };
})();
