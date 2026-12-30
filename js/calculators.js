// ==========================================
// ASTRO INSIGHT — FREE ASTROLOGY CALCULATORS
// 1. Moon, Venus & Mars Sign Calculator (reuses natal-engine Worker)
// 2. Saturn Return Calculator (29.4571-year orbital cycle)
// 3. Life Path Number Calculator (with Master Numbers 11/22/33)
// ==========================================

(function () {
    const NATAL_WORKER_URL = "https://natal-engine.astroinsight.workers.dev/";

    function getSunSignFromDate(dateStr) {
        const parts = dateStr.split('-').map(Number);
        if (parts.length !== 3) return 'Aries';
        const m = parts[1], d = parts[2];
        if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return 'Aries';
        if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return 'Taurus';
        if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return 'Gemini';
        if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return 'Cancer';
        if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return 'Leo';
        if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return 'Virgo';
        if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return 'Libra';
        if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return 'Scorpio';
        if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return 'Sagittarius';
        if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return 'Capricorn';
        if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return 'Aquarius';
        return 'Pisces';
    }

    window.switchCalcTab = function (key, btn) {
        document.querySelectorAll('.calc-tab').forEach(b => {
            b.classList.remove('active');
            b.setAttribute('aria-selected', 'false');
        });
        if (btn) {
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
        }
        document.querySelectorAll('.calc-panel').forEach(p => p.classList.remove('active'));
        const panel = document.getElementById('calc-panel-' + key);
        if (panel) panel.classList.add('active');
    };

    document.addEventListener('DOMContentLoaded', () => {
        const hash = (window.location.hash || '').toLowerCase();
        if (hash.includes('saturn')) {
            switchCalcTab('saturn', document.querySelectorAll('.calc-tab')[1]);
        } else if (hash.includes('life')) {
            switchCalcTab('lifepath', document.querySelectorAll('.calc-tab')[2]);
        } else if (hash.includes('cusp') || hash.includes('birthday')) {
            switchCalcTab('cusp', document.querySelectorAll('.calc-tab')[3]);
        }
        // Keep all 4 birth date inputs synchronized so the user only enters their date once
        const dateIds = ['calcBirthDate', 'saturnBirthDate', 'lifePathDate', 'cuspBirthDate'];
        const inputs = dateIds.map(id => document.getElementById(id)).filter(Boolean);
        inputs.forEach(inp => {
            inp.addEventListener('change', () => {
                inputs.forEach(other => { if (other !== inp) other.value = inp.value; });
            });
        });
    });

    // 1. MOON, VENUS & MARS PLACEMENTS
    window.calculateNatalPlacements = async function () {
        const input = document.getElementById('calcBirthDate');
        const out = document.getElementById('placementsResult');
        const btn = document.getElementById('calcPlacementsBtn');
        if (!input || !out) return;

        const dateVal = input.value;
        if (!dateVal) {
            out.innerHTML = '<p style="color:#ef4444;">Please enter your birth date first.</p>';
            return;
        }
        const sunSign = getSunSignFromDate(dateVal);
        if (btn) btn.disabled = true;
        out.innerHTML = '<p style="color:var(--glow-color); font-style:italic;">Calculating planetary ephemeris positions...</p>';

        try {
            const response = await fetch(NATAL_WORKER_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sign1: sunSign, date1: dateVal, sign2: sunSign, date2: dateVal })
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (!data.success || !data.person1) throw new Error(data.error || 'Calculation unavailable');

            const p = data.person1;
            const linkSign = (s) => {
                const slug = String(s || '').toLowerCase().trim();
                return `<a href="../articles/zodiac/${slug}.html" style="color:var(--glow-color); text-decoration:underline;">${escapeHtml(s)}</a>`;
            };

            out.innerHTML = `
                <div class="calc-result-grid">
                    <div class="calc-pill"><span>Sun Sign</span><strong>${linkSign(sunSign)}</strong><small>Core identity &amp; vitality</small></div>
                    <div class="calc-pill"><span>Moon Sign</span><strong>${linkSign(p.moon)}</strong><small>Emotional rhythm &amp; needs</small></div>
                    <div class="calc-pill"><span>Venus Sign</span><strong>${linkSign(p.venus)}</strong><small>Love, taste &amp; values</small></div>
                    <div class="calc-pill"><span>Mars Sign</span><strong>${linkSign(p.mars)}</strong><small>Drive, instinct &amp; ambition</small></div>
                </div>
                <div class="share-card-actions">
                    <a href="../horoscopes/${sunSign.toLowerCase()}-daily-horoscope.html" class="glow-btn" style="text-decoration:none;">Today's ${escapeHtml(sunSign)} Horoscope</a>
                    <a href="../compatibility/index.html?sign=${sunSign.toLowerCase()}" class="glow-btn outline" style="text-decoration:none;">Explore ${escapeHtml(sunSign)} Compatibility</a>
                </div>
            `;
        } catch (err) {
            out.innerHTML = `<p style="color:#ef4444;">Unable to reach the Natal Engine right now (${escapeHtml(err.message)}). Your Sun sign is <strong>${escapeHtml(sunSign)}</strong>.</p>`;
        } finally {
            if (btn) btn.disabled = false;
        }
    };

    // 2. SATURN RETURN CALCULATOR
    window.calculateSaturnReturn = function () {
        const input = document.getElementById('saturnBirthDate');
        const out = document.getElementById('saturnResult');
        if (!input || !out) return;

        const val = input.value;
        if (!val) {
            out.innerHTML = '<p style="color:#ef4444;">Please enter your birth date.</p>';
            return;
        }
        const birth = new Date(val + 'T12:00:00Z');
        const now = new Date();
        const ageYears = (now.getTime() - birth.getTime()) / (365.2425 * 86400000);
        if (ageYears < 0 || ageYears > 125) {
            out.innerHTML = '<p style="color:#ef4444;">Please enter a valid birth date.</p>';
            return;
        }

        const ORBIT = 29.4571;
        const firstPeak = new Date(birth.getTime() + ORBIT * 365.2425 * 86400000);
        const firstStart = new Date(birth.getTime() + (ORBIT - 1.5) * 365.2425 * 86400000);
        const firstEnd = new Date(birth.getTime() + (ORBIT + 1.0) * 365.2425 * 86400000);

        const secondPeak = new Date(birth.getTime() + ORBIT * 2 * 365.2425 * 86400000);
        const secondStart = new Date(birth.getTime() + (ORBIT * 2 - 1.5) * 365.2425 * 86400000);
        const secondEnd = new Date(birth.getTime() + (ORBIT * 2 + 1.0) * 365.2425 * 86400000);

        const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        let status = '';
        if (now >= firstStart && now <= firstEnd) {
            status = 'Your First Saturn Return is currently active—a defining chapter of restructuring, responsibility, and alignment.';
        } else if (now >= secondStart && now <= secondEnd) {
            status = 'Your Second Saturn Return is currently active—an era of legacy, wisdom, and long-term mastery.';
        } else if (now < firstStart) {
            const yrs = Math.max(0.1, (firstStart - now) / (365.2425 * 86400000)).toFixed(1);
            status = `Your First Saturn Return begins in approximately ${yrs} years (${fmt(firstStart)}).`;
        } else if (now < secondStart) {
            const yrs = Math.max(0.1, (secondStart - now) / (365.2425 * 86400000)).toFixed(1);
            status = `You have completed your First Saturn Return. Your Second Saturn Return begins in approximately ${yrs} years (${fmt(secondStart)}).`;
        } else {
            status = 'You have navigated both major Saturn Return cycles.';
        }

        out.innerHTML = `
            <p class="calc-status-lead">${status}</p>
            <div class="calc-result-grid">
                <div class="calc-pill"><span>First Saturn Return</span><strong>${fmt(firstStart)} – ${fmt(firstEnd)}</strong><small>Exact peak around ${fmt(firstPeak)}</small></div>
                <div class="calc-pill"><span>Second Saturn Return</span><strong>${fmt(secondStart)} – ${fmt(secondEnd)}</strong><small>Exact peak around ${fmt(secondPeak)}</small></div>
            </div>
            <div class="share-card-actions">
                <a href="../articles/guides/saturn-return.html" class="glow-btn outline" style="text-decoration:none;">Read the Saturn Return Guide</a>
            </div>
        `;
    };

    // 3. LIFE PATH NUMBER CALCULATOR
    const LIFE_PATH_MEANINGS = {
        1: { title: "The Pioneer", desc: "Independent, original, and driven to lead. Your life lesson is trusting your own vision without waiting for permission." },
        2: { title: "The Diplomat", desc: "Intuitive, empathetic, and harmonizing. You thrive in partnerships, healing environments, and subtle emotional intelligence." },
        3: { title: "The Creator", desc: "Expressive, charismatic, and imaginative. Joy, communication, art, and storytelling are your natural channels of abundance." },
        4: { title: "The Architect", desc: "Disciplined, grounded, and dependable. You turn chaos into lasting foundations and build wealth through steady mastery." },
        5: { title: "The Explorer", desc: "Dynamic, curious, and freedom-loving. Change, travel, reinvention, and adaptability fuel your highest evolution." },
        6: { title: "The Nurturer", desc: "Devoted, protective, and beauty-oriented. Home, community, justice, and heartfelt responsibility anchor your purpose." },
        7: { title: "The Mystic", desc: "Analytical, spiritual, and deeply perceptive. You seek hidden truths beneath the surface and thrive with space for reflection." },
        8: { title: "The Powerhouse", desc: "Ambitious, strategic, and resilient. You are here to master material abundance, leadership, and ethical influence." },
        9: { title: "The Humanitarian", desc: "Compassionate, wise, and old-souled. You carry a broad perspective meant to uplift, heal, and inspire the collective." },
        11: { title: "Master Intuitive (11)", desc: "A Master Number of heightened intuition, spiritual illumination, and electric inspiration. You act as a bridge between worlds." },
        22: { title: "Master Builder (22)", desc: "A Master Number combining visionary ideals with practical execution—capable of manifesting large-scale, lasting impact." },
        33: { title: "Master Teacher (33)", desc: "A rare Master Number of unconditional compassion, creative healing, and uplifting leadership through service." }
    };

    function reduceNum(n) {
        while (n > 9 && n !== 11 && n !== 22 && n !== 33) {
            n = String(n).split('').reduce((acc, ch) => acc + Number(ch), 0);
        }
        return n;
    }

    window.calculateLifePath = function () {
        const input = document.getElementById('lifePathDate');
        const out = document.getElementById('lifePathResult');
        if (!input || !out) return;

        const val = input.value;
        if (!val) {
            out.innerHTML = '<p style="color:#ef4444;">Please enter your birth date.</p>';
            return;
        }
        const [y, m, d] = val.split('-').map(Number);
        const total = reduceNum(y) + reduceNum(m) + reduceNum(d);
        const lifePath = reduceNum(total);
        const info = LIFE_PATH_MEANINGS[lifePath] || LIFE_PATH_MEANINGS[1];

        out.innerHTML = `
            <div style="font-size: 3rem; font-weight: bold; color: var(--glow-color); margin-bottom: 6px;">Life Path ${lifePath}</div>
            <h4 style="color: var(--text-main); font-size: 1.35rem; margin: 0 0 10px;">${escapeHtml(info.title)}</h4>
            <p style="color: var(--text-muted); max-width: 600px; margin: 0 auto 18px; line-height: 1.65;">${escapeHtml(info.desc)}</p>
            <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center;">
                <a href="../index.html#analyzer" class="glow-btn outline" style="text-decoration:none;">Try Name Numerology →</a>
                <a href="../articles/guides/name-numerology-explained.html" class="glow-btn outline" style="text-decoration:none;">Read Numerology Guide</a>
            </div>
        `;
    };

    // 4. BIRTHDAY & CUSP SIGN FINDER (Solar Longitude Estimation — UTC Noon)
    const ZODIAC_ORDER = [
        'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
        'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
    ];
    const ZODIAC_DATES = {
        Aries: 'Mar 21 – Apr 19', Taurus: 'Apr 20 – May 20', Gemini: 'May 21 – Jun 20',
        Cancer: 'Jun 21 – Jul 22', Leo: 'Jul 23 – Aug 22', Virgo: 'Aug 23 – Sep 22',
        Libra: 'Sep 23 – Oct 22', Scorpio: 'Oct 23 – Nov 21', Sagittarius: 'Nov 22 – Dec 21',
        Capricorn: 'Dec 22 – Jan 19', Aquarius: 'Jan 20 – Feb 18', Pisces: 'Feb 19 – Mar 20'
    };

    function solarLongitudeDeg(dateUTC) {
        const jd = dateUTC.getTime() / 86400000 + 2440587.5;
        const n = jd - 2451545.0;
        const L = ((280.460 + 0.9856474 * n) % 360 + 360) % 360;
        const g = (((357.528 + 0.9856003 * n) % 360 + 360) % 360) * Math.PI / 180;
        const lambda = L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g);
        return ((lambda % 360) + 360) % 360;
    }

    window.calculateCuspSign = function () {
        const input = document.getElementById('cuspBirthDate');
        const out = document.getElementById('cuspResult');
        if (!input || !out) return;

        const val = input.value;
        if (!val) {
            out.innerHTML = '<p style="color:#ef4444;">Please enter your birth date.</p>';
            return;
        }
        const [y, m, d] = val.split('-').map(Number);
        const startUTC = new Date(Date.UTC(y, m - 1, d, 0, 0, 0));
        const noonUTC = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
        const endUTC = new Date(Date.UTC(y, m - 1, d, 23, 59, 0));

        const lonStart = solarLongitudeDeg(startUTC);
        const lonNoon = solarLongitudeDeg(noonUTC);
        const lonEnd = solarLongitudeDeg(endUTC);

        const idxStart = Math.floor(lonStart / 30);
        const idxNoon = Math.floor(lonNoon / 30);
        const idxEnd = Math.floor(lonEnd / 30);
        const degInSign = (lonNoon % 30).toFixed(1);

        const mainSign = ZODIAC_ORDER[idxNoon];
        const isExactShiftDay = idxStart !== idxEnd;
        const nearBoundary = (lonNoon % 30) <= 1.5 || (lonNoon % 30) >= 28.5;

        let neighborSign = null;
        if (isExactShiftDay) {
            neighborSign = ZODIAC_ORDER[idxStart !== idxNoon ? idxStart : idxEnd];
        } else if (nearBoundary) {
            neighborSign = (lonNoon % 30) <= 1.5
                ? ZODIAC_ORDER[(idxNoon + 11) % 12]
                : ZODIAC_ORDER[(idxNoon + 1) % 12];
        }

        const cuspBanner = neighborSign
            ? `<div style="background: rgba(212,175,55,0.12); border: 1px solid rgba(212,175,55,0.45); border-radius: 10px; padding: 14px 16px; max-width: 620px; margin: 14px auto; color: var(--text-main); line-height: 1.65;">
                <strong>Cusp Alert (${escapeHtml(mainSign)} / ${escapeHtml(neighborSign)}):</strong>
                ${isExactShiftDay
                    ? `On ${escapeHtml(val)}, the Sun actually shifted between <strong>${escapeHtml(ZODIAC_ORDER[idxStart])}</strong> and <strong>${escapeHtml(ZODIAC_ORDER[idxEnd])}</strong>. Your exact birth <em>time and timezone</em> decide which side of the line you fall on.`
                    : `At roughly <strong>${degInSign}° ${escapeHtml(mainSign)}</strong>, your birthday sits right next to the <strong>${escapeHtml(neighborSign)}</strong> boundary. An exact birth time double-checks which sign holds your Sun.`}
              </div>`
            : `<p style="color: var(--text-muted); max-width: 580px; margin: 10px auto 14px; line-height: 1.65;">At roughly <strong>${degInSign}° ${escapeHtml(mainSign)}</strong> (${escapeHtml(ZODIAC_DATES[mainSign])}), your birthday sits solidly inside ${escapeHtml(mainSign)} regardless of birth time.</p>`;

        const neighborLinks = neighborSign
            ? `<a href="../articles/zodiac/${neighborSign.toLowerCase()}.html" class="glow-btn outline" style="text-decoration:none;">${escapeHtml(neighborSign)} Guide</a>`
            : '';

        out.innerHTML = `
            <div style="font-size: 2.3rem; font-weight: bold; color: var(--glow-color); margin-bottom: 4px;">${escapeHtml(mainSign)}</div>
            <p style="color: var(--text-muted); margin: 0 0 8px;">Estimated Sun Position: ${degInSign}° ${escapeHtml(mainSign)} (UTC noon, ${escapeHtml(val)})</p>
            ${cuspBanner}
            <div style="display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; margin-top: 16px;">
                <a href="../articles/zodiac/${mainSign.toLowerCase()}.html" class="glow-btn" style="text-decoration:none;">${escapeHtml(mainSign)} Full Guide</a>
                <a href="../horoscopes/${mainSign.toLowerCase()}-daily-horoscope.html" class="glow-btn outline" style="text-decoration:none;">${escapeHtml(mainSign)} Horoscope</a>
                ${neighborLinks}
            </div>
        `;
    };
})();
