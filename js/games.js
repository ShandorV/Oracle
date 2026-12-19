// ==========================================
// ASTRO INSIGHT — COSMIC ARCADE ENGINE
// Clean, editorial multi-level astrology games (NYT Games / CHANI clarity)
// ==========================================

function shuffleArray(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function safeGetHighScore(key) {
    return parseInt(safeStorageGet(localStorage, key), 10) || 0;
}

function safeSetHighScore(key, val) {
    safeStorageSet(localStorage, key, String(val));
}

function escapeModalHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

// ==========================================
// COMPACT ARCADE RANK & XP
// ==========================================
const ARCADE_RANKS = [
    { name: "Stargazer", minXp: 0 },
    { name: "Lunar Adept", minXp: 200 },
    { name: "Celestial Alchemist", minXp: 500 },
    { name: "Arcana Master", minXp: 1000 },
    { name: "Grand Oracle", minXp: 2000 }
];

function getArcadeProfile() {
    return safeJsonParse(safeStorageGet(localStorage, 'astro_arcade_profile'), {
        xp: 0,
        bestCombo: 0,
        challenges: {}
    });
}

function saveArcadeProfile(prof) {
    safeStorageSet(localStorage, 'astro_arcade_profile', JSON.stringify(prof));
    renderArcadeHeader();
}

function awardArcadeXP(points, comboHit = 0, challengeKey = null) {
    const prof = getArcadeProfile();
    prof.xp = (prof.xp || 0) + Math.max(0, Math.round(points));
    if (comboHit > (prof.bestCombo || 0)) prof.bestCombo = comboHit;
    if (comboHit >= 5) prof.challenges.combo5 = true;
    if (challengeKey) prof.challenges[challengeKey] = true;
    saveArcadeProfile(prof);
}

function renderArcadeHeader() {
    const bar = document.getElementById('arcadeRankBar');
    if (!bar) return;
    const prof = getArcadeProfile();
    const xp = prof.xp || 0;
    let rankIdx = 0;
    for (let i = 0; i < ARCADE_RANKS.length; i++) {
        if (xp >= ARCADE_RANKS[i].minXp) rankIdx = i;
    }
    const cur = ARCADE_RANKS[rankIdx];
    const next = ARCADE_RANKS[rankIdx + 1];
    const pct = next ? Math.min(100, Math.round(((xp - cur.minXp) / (next.minXp - cur.minXp)) * 100)) : 100;
    const nextLabel = next ? `${xp} / ${next.minXp} XP` : `${xp} XP · Max Rank`;

    bar.innerHTML = `
        <div class="arcade-rank-row">
            <span class="arcade-rank-label">Rank</span>
            <strong class="arcade-rank-name">${cur.name}</strong>
            <div class="arcade-xp-track"><div class="arcade-xp-fill" style="width:${pct}%"></div></div>
            <span class="arcade-xp-meta">${nextLabel}</span>
        </div>
    `;
}

// ==========================================
// SUBTLE INLINE FEEDBACK & CLEAN END MODAL
// ==========================================
function setGameFeedback(elId, text, tone = 'neutral') {
    const el = document.getElementById(elId);
    if (!el) return;
    el.textContent = text;
    el.className = 'arcade-feedback ' + (tone === 'good' ? 'is-good' : tone === 'bad' ? 'is-bad' : '');
}

function renderLives(elId, lives, maxLives = 3) {
    const el = document.getElementById(elId);
    if (!el) return;
    let html = '';
    for (let i = 0; i < maxLives; i++) {
        html += `<span class="life-dot ${i < lives ? 'active' : 'lost'}" aria-hidden="true"></span>`;
    }
    el.innerHTML = html;
    el.setAttribute('aria-label', `${lives} of ${maxLives} lives remaining`);
}

function renderStreak(elId, combo) {
    const el = document.getElementById(elId);
    if (!el) return;
    const mult = Math.min(5, 1 + Math.floor(combo / 2));
    el.textContent = combo >= 2 ? `${mult}x` : '1x';
    el.style.color = combo >= 2 ? 'var(--glow-color)' : 'var(--text-main)';
}

function showCosmicModal(title, message, primaryLabel, onPrimary, secondaryLabel = null, onSecondary = null) {
    const existing = document.getElementById('cosmicGameModal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'cosmicGameModal';
    modal.className = 'arcade-modal-backdrop';
    modal.innerHTML = `
        <div class="arcade-modal-card">
            <h2 class="arcade-modal-title">${escapeModalHtml(title)}</h2>
            <p class="arcade-modal-body">${escapeModalHtml(message)}</p>
            <div class="arcade-modal-actions">
                <button id="modalPrimaryBtn" class="glow-btn">${escapeModalHtml(primaryLabel || 'Play Again')}</button>
                ${secondaryLabel ? `<button id="modalSecondaryBtn" class="glow-btn outline">${escapeModalHtml(secondaryLabel)}</button>` : ''}
                <button id="modalHubBtn" class="arcade-ghost-btn">Back to Arcade</button>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('modalPrimaryBtn').onclick = () => { modal.remove(); if (onPrimary) onPrimary(); };
    if (secondaryLabel && onSecondary) {
        document.getElementById('modalSecondaryBtn').onclick = () => { modal.remove(); onSecondary(); };
    }
    document.getElementById('modalHubBtn').onclick = () => { modal.remove(); returnToHub(); };
}

// ==========================================
// HUB NAVIGATION
// ==========================================
const ACTIVE_GAME_IDS = ['blitz', 'tarot', 'tracer', 'moon', 'alchemist', 'archetype'];

function clearGameTimers(state) {
    if (!state) return;
    if (state.timerInterval) { clearInterval(state.timerInterval); state.timerInterval = null; }
    if (state.pendingTimeout) { clearTimeout(state.pendingTimeout); state.pendingTimeout = null; }
    state.timerActive = false;
}

function stopAllGames() {
    [blitzState, tarotState, tracerState, moonState, alchemistState, archetypeState].forEach(clearGameTimers);
}

function openGame(gameId) {
    stopAllGames();
    const hub = document.getElementById('hubView');
    if (hub) hub.style.display = 'none';
    ACTIVE_GAME_IDS.forEach(id => {
        const el = document.getElementById(id + 'View');
        if (el) el.style.display = 'none';
    });
    const dv = document.getElementById('dailyChallengeView');
    const av = document.getElementById('arcanaQuizView');
    if (dv) dv.style.display = 'none';
    if (av) av.style.display = 'none';

    const target = document.getElementById(gameId + 'View');
    if (target) target.style.display = 'block';

    if (gameId === 'blitz') initBlitzGame(1);
    else if (gameId === 'tarot') initTarotGame(1);
    else if (gameId === 'tracer') initTracerGame(1);
    else if (gameId === 'moon') initMoonGame(1);
    else if (gameId === 'alchemist') initAlchemistGame(1);
    else if (gameId === 'archetype') initArchetypeGame(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function returnToHub() {
    stopAllGames();
    ACTIVE_GAME_IDS.forEach(id => {
        const el = document.getElementById(id + 'View');
        if (el) el.style.display = 'none';
    });
    const dv = document.getElementById('dailyChallengeView');
    const av = document.getElementById('arcanaQuizView');
    if (dv) dv.style.display = 'none';
    if (av) av.style.display = 'none';
    const hub = document.getElementById('hubView');
    if (hub) hub.style.display = 'block';
    renderArcadeHeader();
}

// ==========================================
// GAME 1: ZODIAC MATCH BLITZ (4 LEVELS)
// ==========================================
const BLITZ_LEVELS = [
    { level: 1, pairs: 4, time: 35, label: "Level 1 of 4 · 4 Pairs" },
    { level: 2, pairs: 6, time: 45, label: "Level 2 of 4 · 6 Pairs" },
    { level: 3, pairs: 8, time: 55, label: "Level 3 of 4 · 8 Pairs" },
    { level: 4, pairs: 12, time: 75, label: "Level 4 of 4 · All 12 Signs" }
];
let blitzState = {};

function initBlitzGame(level = 1, carryScore = 0) {
    clearGameTimers(blitzState);
    const cfg = BLITZ_LEVELS[Math.min(level - 1, BLITZ_LEVELS.length - 1)];
    blitzState = {
        level: cfg.level, pairsTarget: cfg.pairs, score: carryScore, combo: 0,
        matchedPairs: 0, selectedSymbol: null, selectedName: null,
        timeLeft: cfg.time, timerActive: true, timerInterval: null, pendingTimeout: null, hasStarted: false
    };

    document.getElementById('blitz-level').innerText = cfg.label;
    document.getElementById('blitz-highscore').innerText = safeGetHighScore('astroBlitzHighScore');
    document.getElementById('blitz-score').innerText = blitzState.score;
    document.getElementById('blitz-timer').innerText = `${String(Math.floor(cfg.time / 60)).padStart(2, '0')}:${String(cfg.time % 60).padStart(2, '0')}`;
    renderStreak('blitz-combo', 0);
    setGameFeedback('blitz-feedback', 'Select a glyph and its matching sign name.');

    const symbolsCol = document.getElementById('symbolsCol');
    const namesCol = document.getElementById('namesCol');
    symbolsCol.innerHTML = ''; namesCol.innerHTML = '';

    const picked = shuffleArray(Object.keys(zodiacData)).slice(0, cfg.pairs);
    shuffleArray(picked).forEach(sign => {
        const div = document.createElement('div');
        div.className = 'blitz-card blitz-icon-card';
        div.dataset.sign = sign;
        div.setAttribute('role', 'button');
        div.setAttribute('tabindex', '0');
        div.setAttribute('aria-label', `${zodiacData[sign].name} zodiac symbol`);
        div.innerHTML = `<div class="blitz-svg-icon" style="color:${zodiacData[sign].aura};">${zodiacData[sign].svgIcon}</div>`;
        div.onclick = () => handleBlitzSelection(div, 'symbol');
        symbolsCol.appendChild(div);
    });
    shuffleArray(picked).forEach(sign => {
        const div = document.createElement('div');
        div.className = 'blitz-card name-card';
        div.dataset.sign = sign;
        div.setAttribute('role', 'button');
        div.setAttribute('tabindex', '0');
        div.innerText = zodiacData[sign].name;
        div.onclick = () => handleBlitzSelection(div, 'name');
        namesCol.appendChild(div);
    });
}
window.resetBlitzGame = () => initBlitzGame(1, 0);

function startBlitzTimer() {
    blitzState.timerInterval = setInterval(() => {
        blitzState.timeLeft--;
        document.getElementById('blitz-timer').innerText = `${String(Math.floor(blitzState.timeLeft / 60)).padStart(2, '0')}:${String(blitzState.timeLeft % 60).padStart(2, '0')}`;
        if (blitzState.timeLeft <= 0) endBlitzGame(false);
    }, 1000);
}

function handleBlitzSelection(el, type) {
    if (!blitzState.timerActive || el.classList.contains('matched')) return;
    if (!blitzState.hasStarted) { blitzState.hasStarted = true; startBlitzTimer(); }
    if (type === 'symbol') {
        if (blitzState.selectedSymbol) blitzState.selectedSymbol.classList.remove('selected');
        blitzState.selectedSymbol = el; el.classList.add('selected');
    } else {
        if (blitzState.selectedName) blitzState.selectedName.classList.remove('selected');
        blitzState.selectedName = el; el.classList.add('selected');
    }
    if (blitzState.selectedSymbol && blitzState.selectedName) checkBlitzMatch();
}

function checkBlitzMatch() {
    const sym = blitzState.selectedSymbol;
    const nam = blitzState.selectedName;
    if (sym.dataset.sign === nam.dataset.sign) {
        blitzState.combo++;
        const mult = Math.min(5, 1 + Math.floor(blitzState.combo / 2));
        const pts = 10 * mult;
        blitzState.score += pts;
        blitzState.matchedPairs++;
        sym.classList.remove('selected'); nam.classList.remove('selected');
        sym.classList.add('matched'); nam.classList.add('matched');
        setGameFeedback('blitz-feedback', `Matched ${nam.innerText} (+${pts})`, 'good');
        if (blitzState.combo >= 5) awardArcadeXP(0, blitzState.combo);
    } else {
        blitzState.combo = 0;
        blitzState.score = Math.max(0, blitzState.score - 5);
        sym.classList.add('wrong'); nam.classList.add('wrong');
        setGameFeedback('blitz-feedback', 'Not a match (-5)', 'bad');
        setTimeout(() => { sym.classList.remove('wrong', 'selected'); nam.classList.remove('wrong', 'selected'); }, 360);
    }
    blitzState.selectedSymbol = null; blitzState.selectedName = null;
    document.getElementById('blitz-score').innerText = blitzState.score;
    renderStreak('blitz-combo', blitzState.combo);
    if (blitzState.matchedPairs >= blitzState.pairsTarget) {
        blitzState.pendingTimeout = setTimeout(() => endBlitzGame(true), 420);
    }
}

function endBlitzGame(isWin) {
    clearGameTimers(blitzState);
    const timeBonus = isWin ? blitzState.timeLeft * 2 : 0;
    blitzState.score += timeBonus;
    document.getElementById('blitz-score').innerText = blitzState.score;
    awardArcadeXP(isWin ? 40 + blitzState.level * 20 : 15, blitzState.combo);

    if (blitzState.score > safeGetHighScore('astroBlitzHighScore')) {
        safeSetHighScore('astroBlitzHighScore', blitzState.score);
        document.getElementById('blitz-highscore').innerText = blitzState.score;
    }

    if (isWin && blitzState.level < BLITZ_LEVELS.length) {
        showCosmicModal(
            `Level ${blitzState.level} Complete`,
            `Time bonus: +${timeBonus}\nTotal score: ${blitzState.score}\n\nNext up: ${BLITZ_LEVELS[blitzState.level].label}`,
            'Continue to Next Level', () => initBlitzGame(blitzState.level + 1, blitzState.score),
            'Restart Level 1', () => initBlitzGame(1, 0)
        );
    } else {
        showCosmicModal(
            isWin ? 'All 4 Levels Cleared' : "Time's Up",
            `Reached Level ${blitzState.level} of 4\nFinal score: ${blitzState.score}`,
            'Play Again', () => initBlitzGame(1, 0)
        );
    }
}

// ==========================================
// GAME 2: TAROT MEMORY MATRIX (3 LEVELS)
// ==========================================
const TAROT_MATRIX_POOL = [
    { id: "major_0", name: "The Fool" }, { id: "major_1", name: "The Magician" },
    { id: "major_2", name: "High Priestess" }, { id: "major_3", name: "The Empress" },
    { id: "major_6", name: "The Lovers" }, { id: "major_9", name: "The Hermit" },
    { id: "major_10", name: "Wheel of Fortune" }, { id: "major_17", name: "The Star" },
    { id: "major_18", name: "The Moon" }, { id: "major_19", name: "The Sun" }
];
const TAROT_LEVELS = [
    { level: 1, pairs: 6, time: 55, cols: 4, label: "Level 1 of 3 · 6 Pairs" },
    { level: 2, pairs: 8, time: 70, cols: 4, label: "Level 2 of 3 · 8 Pairs" },
    { level: 3, pairs: 10, time: 85, cols: 5, label: "Level 3 of 3 · 10 Pairs" }
];
let tarotState = {};

function initTarotGame(level = 1, carryScore = 0) {
    clearGameTimers(tarotState);
    const cfg = TAROT_LEVELS[Math.min(level - 1, TAROT_LEVELS.length - 1)];
    tarotState = {
        level: cfg.level, pairsTarget: cfg.pairs, matchedCount: 0, score: carryScore, combo: 0,
        timeLeft: cfg.time, timerActive: true, timerInterval: null, pendingTimeout: null,
        hasStarted: false, firstCard: null, secondCard: null, lockBoard: false
    };

    document.getElementById('tarot-level').innerText = cfg.label;
    document.getElementById('tarot-highscore').innerText = safeGetHighScore('astroTarotHighScore');
    document.getElementById('tarot-score').innerText = tarotState.score;
    document.getElementById('tarot-timer').innerText = `${String(Math.floor(cfg.time / 60)).padStart(2, '0')}:${String(cfg.time % 60).padStart(2, '0')}`;
    renderStreak('tarot-combo', 0);
    setGameFeedback('tarot-feedback', 'Flip two cards to locate matching Major Arcana pairs.');

    const grid = document.getElementById('tarot-grid');
    grid.innerHTML = '';
    grid.style.gridTemplateColumns = `repeat(${cfg.cols}, minmax(0, 1fr))`;

    const chosen = shuffleArray(TAROT_MATRIX_POOL).slice(0, cfg.pairs);
    const deck = shuffleArray([...chosen, ...chosen]);

    deck.forEach((item, idx) => {
        const card = document.createElement('div');
        card.className = 'tarot-mem-card';
        card.dataset.id = item.id;
        card.dataset.name = item.name;
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        card.setAttribute('aria-label', `Tarot card ${idx + 1}`);
        const svgArt = typeof window.getTarotCardSvg === 'function' ? window.getTarotCardSvg(item) : '';
        card.innerHTML = `
            <div class="tarot-mem-inner">
                <div class="tarot-mem-front"><div class="tarot-mem-emblem"></div></div>
                <div class="tarot-mem-back">
                    ${svgArt}
                    <div class="tarot-mem-name">${item.name}</div>
                </div>
            </div>
        `;
        card.onclick = () => handleTarotFlip(card);
        card.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleTarotFlip(card); } };
        grid.appendChild(card);
    });
}

function startTarotTimer() {
    tarotState.timerInterval = setInterval(() => {
        tarotState.timeLeft--;
        document.getElementById('tarot-timer').innerText = `${String(Math.floor(tarotState.timeLeft / 60)).padStart(2, '0')}:${String(tarotState.timeLeft % 60).padStart(2, '0')}`;
        if (tarotState.timeLeft <= 0) endTarotGame(false);
    }, 1000);
}

function handleTarotFlip(card) {
    if (!tarotState.timerActive || tarotState.lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) return;
    if (!tarotState.hasStarted) { tarotState.hasStarted = true; startTarotTimer(); }

    card.classList.add('flipped');
    if (!tarotState.firstCard) { tarotState.firstCard = card; return; }
    tarotState.secondCard = card;
    tarotState.lockBoard = true;

    if (tarotState.firstCard.dataset.id === tarotState.secondCard.dataset.id) {
        tarotState.combo++;
        const pts = 25 * Math.min(4, tarotState.combo);
        tarotState.score += pts;
        tarotState.matchedCount++;
        tarotState.firstCard.classList.add('matched');
        tarotState.secondCard.classList.add('matched');
        setGameFeedback('tarot-feedback', `Pair found: ${card.dataset.name} (+${pts})`, 'good');
        document.getElementById('tarot-score').innerText = tarotState.score;
        renderStreak('tarot-combo', tarotState.combo);
        tarotState.firstCard = null; tarotState.secondCard = null; tarotState.lockBoard = false;

        if (tarotState.matchedCount >= tarotState.pairsTarget) {
            tarotState.pendingTimeout = setTimeout(() => endTarotGame(true), 450);
        }
    } else {
        tarotState.combo = 0;
        renderStreak('tarot-combo', 0);
        setGameFeedback('tarot-feedback', 'No match — keep observing.');
        tarotState.pendingTimeout = setTimeout(() => {
            tarotState.pendingTimeout = null;
            if (tarotState.firstCard) tarotState.firstCard.classList.remove('flipped');
            if (tarotState.secondCard) tarotState.secondCard.classList.remove('flipped');
            tarotState.firstCard = null; tarotState.secondCard = null; tarotState.lockBoard = false;
        }, 680);
    }
}

function endTarotGame(isWin) {
    clearGameTimers(tarotState);
    const bonus = isWin ? tarotState.timeLeft * 3 : 0;
    tarotState.score += bonus;
    document.getElementById('tarot-score').innerText = tarotState.score;
    awardArcadeXP(isWin ? 50 + tarotState.level * 25 : 15, tarotState.combo, (isWin && tarotState.level >= 2) ? 'tarotL2' : null);

    if (tarotState.score > safeGetHighScore('astroTarotHighScore')) {
        safeSetHighScore('astroTarotHighScore', tarotState.score);
        document.getElementById('tarot-highscore').innerText = tarotState.score;
    }

    if (isWin && tarotState.level < TAROT_LEVELS.length) {
        showCosmicModal(
            `Level ${tarotState.level} Complete`,
            `Time bonus: +${bonus}\nTotal score: ${tarotState.score}\n\nNext up: ${TAROT_LEVELS[tarotState.level].label}`,
            'Continue to Next Level', () => initTarotGame(tarotState.level + 1, tarotState.score),
            'Restart Level 1', () => initTarotGame(1, 0)
        );
    } else {
        showCosmicModal(
            isWin ? 'Tarot Matrix Mastered' : "Time's Up",
            `Reached Level ${tarotState.level} of 3\nFinal score: ${tarotState.score}`,
            'Play Again', () => initTarotGame(1, 0)
        );
    }
}

// ==========================================
// GAME 3: CONSTELLATION TRACER (3 LEVELS)
// ==========================================
const starMaps = {
    "Aries": { lines: ["20,80 40,50 80,40 90,50"], stars: [[20,80,3],[40,50,3.5],[80,40,4],[90,50,3]] },
    "Taurus": { lines: ["90,14 60,40 40,50 30,62 18,82", "60,40 82,62"], stars: [[90,14,3],[60,40,4.5],[40,50,3],[30,62,3],[18,82,3.5],[82,62,3]] },
    "Gemini": { lines: ["20,82 30,52 40,28 60,18 80,28", "30,52 50,62 70,52 80,28"], stars: [[20,82,3],[30,52,3],[40,28,4.5],[60,18,3],[80,28,4.5],[50,62,3],[70,52,3]] },
    "Cancer": { lines: ["20,40 42,50 62,40 82,60", "42,50 52,74"], stars: [[20,40,3],[42,50,4.5],[62,40,3],[82,60,3],[52,74,3.5]] },
    "Leo": { lines: ["88,40 70,20 42,28 20,50 30,80 60,70 88,40", "42,28 60,70"], stars: [[88,40,3],[70,20,3],[42,28,3.5],[20,50,3],[30,80,4.5],[60,70,3]] },
    "Virgo": { lines: ["78,12 60,30 40,40 20,60 30,82 52,72 70,52 88,72", "40,40 70,52"], stars: [[78,12,3],[60,30,3],[40,40,4],[20,60,3],[30,82,4.5],[52,72,3],[70,52,3.5],[88,72,3]] },
    "Libra": { lines: ["20,60 50,36 80,60", "50,36 38,82 62,82 50,36"], stars: [[20,60,3.5],[50,36,4.5],[80,60,3.5],[38,82,3],[62,82,3]] },
    "Scorpio": { lines: ["82,20 62,28 42,38 22,50 30,70 50,82 70,72 80,54 64,60"], stars: [[82,20,3],[62,28,3.5],[42,38,4.5],[22,50,3],[30,70,3],[50,82,3.5],[70,72,3],[80,54,3.5],[64,60,3]] },
    "Sagittarius": { lines: ["20,80 40,60 30,40 50,28 70,20 80,40 60,50 40,60", "50,28 60,50 80,72"], stars: [[20,80,3],[40,60,3.5],[30,40,3],[50,28,4],[70,20,3.5],[80,40,3],[60,50,3.5],[80,72,3]] },
    "Capricorn": { lines: ["82,38 60,20 38,30 18,50 40,70 60,82 82,60 82,38", "38,30 82,60"], stars: [[82,38,3.5],[60,20,3],[38,30,3.5],[18,50,4],[40,70,3],[60,82,3.5],[82,60,3]] },
    "Aquarius": { lines: ["18,50 40,40 52,18 70,28 88,18", "40,40 50,60 40,82 20,72", "50,60 70,70 88,82"], stars: [[18,50,3],[40,40,4],[52,18,3.5],[70,28,3],[88,18,3],[50,60,3.5],[40,82,3],[20,72,3],[70,70,3],[88,82,3]] },
    "Pisces": { lines: ["18,20 40,30 30,52 18,20", "40,30 60,70", "82,82 60,70 72,50 82,82"], stars: [[18,20,3.5],[40,30,3.5],[30,52,3],[60,70,4],[82,82,3.5],[72,50,3]] }
};
const TRACER_LEVELS = [
    { level: 1, count: 6, time: 50, lineOpacity: 0.65, label: "Level 1 of 3 · Guided Sky" },
    { level: 2, count: 8, time: 55, lineOpacity: 0.22, label: "Level 2 of 3 · Faint Lines" },
    { level: 3, count: 8, time: 60, lineOpacity: 0, label: "Level 3 of 3 · Stars Only" }
];
let tracerState = {};

function renderStarMapSvg(signName, lineOpacity) {
    const data = starMaps[signName];
    const grid = `<circle cx="50" cy="50" r="44" fill="none" stroke="rgba(212,175,55,0.12)" stroke-width="0.6"/><line x1="50" y1="6" x2="50" y2="94" stroke="rgba(255,255,255,0.05)" stroke-width="0.5"/><line x1="6" y1="50" x2="94" y2="50" stroke="rgba(255,255,255,0.05)" stroke-width="0.5"/>`;
    const lines = data.lines.map(pts => `<polyline class="constellation-line" points="${pts}" fill="none" stroke="#d4af37" stroke-width="1.4" opacity="${lineOpacity}"/>`).join('');
    const stars = data.stars.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="#d4af37" opacity="0.16"/><circle cx="${x}" cy="${y}" r="${r * 0.78}" fill="#f8fafc"/>`).join('');
    return `<svg viewBox="0 0 100 100" style="width:100%;height:100%;">${grid}${lines}${stars}</svg>`;
}

function initTracerGame(level = 1, carryScore = 0) {
    clearGameTimers(tracerState);
    const cfg = TRACER_LEVELS[Math.min(level - 1, TRACER_LEVELS.length - 1)];
    tracerState = {
        level: cfg.level, target: cfg.count, lineOpacity: cfg.lineOpacity,
        score: carryScore, combo: 0, lives: 3, matchedCount: 0,
        timeLeft: cfg.time, timerActive: true, timerInterval: null, pendingTimeout: null,
        hasStarted: false, currentSignName: null, signPool: shuffleArray(Object.keys(starMaps)).slice(0, cfg.count)
    };
    document.getElementById('tracer-level').innerText = cfg.label;
    document.getElementById('tracer-highscore').innerText = safeGetHighScore('astroTracerHighScore');
    document.getElementById('tracer-score').innerText = tracerState.score;
    document.getElementById('tracer-timer').innerText = `00:${String(cfg.time).padStart(2, '0')}`;
    renderLives('tracer-hearts', 3);
    renderStreak('tracer-combo', 0);
    setGameFeedback('tracer-feedback', 'Identify the zodiac constellation plotted below.');
    loadNextTracerCard();
}

function startTracerTimer() {
    tracerState.timerInterval = setInterval(() => {
        tracerState.timeLeft--;
        document.getElementById('tracer-timer').innerText = `${String(Math.floor(tracerState.timeLeft / 60)).padStart(2, '0')}:${String(tracerState.timeLeft % 60).padStart(2, '0')}`;
        if (tracerState.timeLeft <= 0) endTracerGame(false);
    }, 1000);
}

function loadNextTracerCard() {
    const signName = tracerState.signPool.pop();
    tracerState.currentSignName = signName;
    document.getElementById('tracer-card-icon').innerHTML = renderStarMapSvg(signName, tracerState.lineOpacity);

    const wrongSigns = shuffleArray(Object.keys(starMaps).filter(s => s !== signName)).slice(0, 3);
    const options = shuffleArray([signName, ...wrongSigns]);
    const btnContainer = document.getElementById('tracer-buttons');
    btnContainer.innerHTML = '';
    options.forEach(sign => {
        const btn = document.createElement('button');
        btn.className = 'arcade-choice-btn';
        btn.innerText = sign;
        btn.onclick = () => handleTracerGuess(sign, btn);
        btnContainer.appendChild(btn);
    });
}

function handleTracerGuess(guessedSign, btnEl) {
    if (!tracerState.timerActive) return;
    if (!tracerState.hasStarted) { tracerState.hasStarted = true; startTracerTimer(); }
    const card = document.getElementById('tracer-current-card');
    card.querySelectorAll('.constellation-line').forEach(l => { l.style.transition = 'opacity 0.35s'; l.setAttribute('opacity', '0.9'); });

    const allBtns = Array.from(document.getElementById('tracer-buttons').children);
    allBtns.forEach(b => b.disabled = true);

    if (guessedSign === tracerState.currentSignName) {
        tracerState.combo++;
        const pts = 15 * Math.min(4, 1 + Math.floor(tracerState.combo / 2));
        tracerState.score += pts;
        btnEl.classList.add('is-correct');
        setGameFeedback('tracer-feedback', `Correct — ${tracerState.currentSignName} (+${pts})`, 'good');
    } else {
        tracerState.combo = 0;
        tracerState.lives--;
        renderLives('tracer-hearts', tracerState.lives);
        btnEl.classList.add('is-wrong');
        allBtns.forEach(b => { if (b.innerText === tracerState.currentSignName) b.classList.add('is-correct'); });
        setGameFeedback('tracer-feedback', `That constellation is ${tracerState.currentSignName}.`, 'bad');
    }
    tracerState.matchedCount++;
    document.getElementById('tracer-score').innerText = tracerState.score;
    renderStreak('tracer-combo', tracerState.combo);

    tracerState.pendingTimeout = setTimeout(() => {
        tracerState.pendingTimeout = null;
        if (!tracerState.timerActive) return;
        if (tracerState.lives <= 0) endTracerGame(false);
        else if (tracerState.matchedCount >= tracerState.target || tracerState.signPool.length === 0) endTracerGame(true);
        else loadNextTracerCard();
    }, 800);
}

function endTracerGame(isWin) {
    clearGameTimers(tracerState);
    const bonus = isWin ? tracerState.timeLeft * 2 : 0;
    tracerState.score += bonus;
    document.getElementById('tracer-score').innerText = tracerState.score;
    awardArcadeXP(isWin ? 45 + tracerState.level * 25 : 15, tracerState.combo, (isWin && tracerState.level === 3) ? 'tracerL3' : null);

    if (tracerState.score > safeGetHighScore('astroTracerHighScore')) {
        safeSetHighScore('astroTracerHighScore', tracerState.score);
        document.getElementById('tracer-highscore').innerText = tracerState.score;
    }

    if (isWin && tracerState.level < TRACER_LEVELS.length) {
        showCosmicModal(
            `Level ${tracerState.level} Complete`,
            `Score: ${tracerState.score} (+${bonus} time bonus)\n\nNext up: ${TRACER_LEVELS[tracerState.level].label}`,
            'Continue to Next Level', () => initTracerGame(tracerState.level + 1, tracerState.score),
            'Restart Level 1', () => initTracerGame(1, 0)
        );
    } else {
        showCosmicModal(
            isWin ? 'Constellation Tracer Mastered' : (tracerState.lives <= 0 ? 'Out of Lives' : "Time's Up"),
            `Reached Level ${tracerState.level} of 3\nFinal score: ${tracerState.score}`,
            'Play Again', () => initTracerGame(1, 0)
        );
    }
}

// ==========================================
// GAME 4: MOON PHASE MASTER (REALISTIC SHADED LUNAR SPHERE SVG)
// ==========================================
const MOON_PHASES = [
    { phase: "New Moon", illum: "0% illuminated · Conjunction with the Sun", meaning: "Set new intentions, plant seeds, and welcome fresh beginnings.", litPath: null, full: false },
    { phase: "Waxing Crescent", illum: "Growing from the right · ~20% illuminated", meaning: "Take the first small action step and nurture your intentions.", litPath: "M50 10 A40 40 0 0 1 50 90 A24 40 0 0 0 50 10 Z", full: false },
    { phase: "First Quarter", illum: "Right half lit · 50% illuminated", meaning: "Push through early resistance and make decisive choices.", litPath: "M50 10 A40 40 0 0 1 50 90 Z", full: false },
    { phase: "Waxing Gibbous", illum: "Growing toward full · ~78% illuminated", meaning: "Refine, edit, and polish your work right before launch.", litPath: "M50 10 A40 40 0 0 1 50 90 A20 40 0 0 1 50 10 Z", full: false },
    { phase: "Full Moon", illum: "100% illuminated · Opposite the Sun", meaning: "Peak illumination, emotional culmination, celebration, and release.", litPath: null, full: true },
    { phase: "Waning Gibbous", illum: "Shrinking from the right · ~78% illuminated", meaning: "Express gratitude, share wisdom, and integrate recent lessons.", litPath: "M50 10 A40 40 0 0 0 50 90 A20 40 0 0 0 50 10 Z", full: false },
    { phase: "Last Quarter", illum: "Left half lit · 50% illuminated", meaning: "Let go of outgrown habits, forgive, and clear clutter.", litPath: "M50 10 A40 40 0 0 0 50 90 Z", full: false },
    { phase: "Waning Crescent", illum: "Shrinking to the left · ~20% illuminated", meaning: "Rest deeply, dream, surrender, and recharge before the next cycle.", litPath: "M50 10 A40 40 0 0 0 50 90 A24 40 0 0 1 50 10 Z", full: false }
];

function renderRealisticMoonSvg(item, uid) {
    const clipId = `moon-lit-${uid}`;
    const sphereId = `moon-grad-${uid}`;
    const maria = `
        <g opacity="0.22" fill="#475569">
            <ellipse cx="38" cy="34" rx="11" ry="8" transform="rotate(-18 38 34)"/>
            <ellipse cx="58" cy="40" rx="13" ry="10" transform="rotate(14 58 40)"/>
            <ellipse cx="44" cy="58" rx="9" ry="7"/>
            <ellipse cx="64" cy="64" rx="8" ry="6" transform="rotate(-10 64 64)"/>
            <circle cx="31" cy="53" r="4.5"/>
            <circle cx="52" cy="24" r="4"/>
        </g>
    `;
    let litLayer = '';
    if (item.full) {
        litLayer = `<circle cx="50" cy="50" r="40" fill="url(#${sphereId})"/>${maria}`;
    } else if (item.litPath) {
        litLayer = `
            <defs><clipPath id="${clipId}"><path d="${item.litPath}"/></clipPath></defs>
            <g clip-path="url(#${clipId})">
                <circle cx="50" cy="50" r="40" fill="url(#${sphereId})"/>
                ${maria}
            </g>
        `;
    }
    return `
        <svg viewBox="0 0 100 100" class="realistic-moon-svg" aria-hidden="true">
            <defs>
                <radialGradient id="${sphereId}" cx="42%" cy="38%" r="62%">
                    <stop offset="0%" stop-color="#f8fafc"/>
                    <stop offset="68%" stop-color="#e2e8f0"/>
                    <stop offset="100%" stop-color="#94a3b8"/>
                </radialGradient>
            </defs>
            <!-- Unlit earthshine disc -->
            <circle cx="50" cy="50" r="40" fill="#0b1120" stroke="rgba(226, 232, 240, 0.24)" stroke-width="1.2"/>
            ${litLayer}
            <!-- Subtle rim definition -->
            <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(248, 250, 252, 0.22)" stroke-width="1"/>
        </svg>
    `;
}

const MOON_LEVELS = [
    { level: 1, mode: 'visual', time: 45, label: "Level 1 of 3 · Identify the Phase" },
    { level: 2, mode: 'ritual', time: 55, label: "Level 2 of 3 · Lunar Meanings" },
    { level: 3, mode: 'mixed', time: 50, label: "Level 3 of 3 · Mixed Cycle" }
];
let moonState = {};

function initMoonGame(level = 1, carryScore = 0) {
    clearGameTimers(moonState);
    const cfg = MOON_LEVELS[Math.min(level - 1, MOON_LEVELS.length - 1)];
    moonState = {
        level: cfg.level, mode: cfg.mode, score: carryScore, combo: 0, lives: 3, matchedCount: 0,
        timeLeft: cfg.time, timerActive: true, timerInterval: null, pendingTimeout: null,
        hasStarted: false, currentPhase: null, pool: shuffleArray([...MOON_PHASES])
    };
    document.getElementById('moon-level').innerText = cfg.label;
    document.getElementById('moon-highscore').innerText = safeGetHighScore('astroMoonHighScore');
    document.getElementById('moon-score').innerText = moonState.score;
    document.getElementById('moon-timer').innerText = `00:${String(cfg.time).padStart(2, '0')}`;
    renderLives('moon-hearts', 3);
    renderStreak('moon-combo', 0);
    setGameFeedback('moon-feedback', 'Select the phase matching the illuminated portion below.');
    loadNextMoonCard();
}

function startMoonTimer() {
    moonState.timerInterval = setInterval(() => {
        moonState.timeLeft--;
        document.getElementById('moon-timer').innerText = `00:${String(Math.max(0, moonState.timeLeft)).padStart(2, '0')}`;
        if (moonState.timeLeft <= 0) endMoonGame(false);
    }, 1000);
}

function loadNextMoonCard() {
    const item = moonState.pool.pop();
    moonState.currentPhase = item;
    const iconEl = document.getElementById('moon-icon');
    const meaningEl = document.getElementById('moon-meaning');
    const captionEl = document.getElementById('moon-caption');
    const showVisual = moonState.mode === 'visual' || (moonState.mode === 'mixed' && moonState.matchedCount % 2 === 0);

    if (showVisual) {
        iconEl.style.display = 'flex';
        iconEl.innerHTML = renderRealisticMoonSvg(item, moonState.matchedCount + '_' + moonState.level);
        meaningEl.innerText = "Which lunar phase is shown?";
        if (captionEl) captionEl.innerText = "Northern Hemisphere · Waxing illuminates from the right";
    } else {
        iconEl.style.display = 'none';
        meaningEl.innerText = `"${item.meaning}"`;
        if (captionEl) captionEl.innerText = "Match this ritual intention to its lunar phase";
    }

    const wrong = shuffleArray(MOON_PHASES.filter(m => m.phase !== item.phase)).slice(0, 3).map(m => m.phase);
    const opts = shuffleArray([item.phase, ...wrong]);
    const wrap = document.getElementById('moon-buttons');
    wrap.innerHTML = '';
    opts.forEach(p => {
        const btn = document.createElement('button');
        btn.className = 'arcade-choice-btn';
        btn.innerText = p;
        btn.onclick = () => handleMoonGuess(p, btn);
        wrap.appendChild(btn);
    });
}

function handleMoonGuess(guess, btnEl) {
    if (!moonState.timerActive) return;
    if (!moonState.hasStarted) { moonState.hasStarted = true; startMoonTimer(); }
    const allBtns = Array.from(document.getElementById('moon-buttons').children);
    allBtns.forEach(b => b.disabled = true);

    if (guess === moonState.currentPhase.phase) {
        moonState.combo++;
        const pts = 15 * Math.min(4, 1 + Math.floor(moonState.combo / 2));
        moonState.score += pts;
        btnEl.classList.add('is-correct');
        setGameFeedback('moon-feedback', `${moonState.currentPhase.phase} — ${moonState.currentPhase.illum} (+${pts})`, 'good');
    } else {
        moonState.combo = 0;
        moonState.lives--;
        renderLives('moon-hearts', moonState.lives);
        btnEl.classList.add('is-wrong');
        allBtns.forEach(b => { if (b.innerText === moonState.currentPhase.phase) b.classList.add('is-correct'); });
        setGameFeedback('moon-feedback', `Answer: ${moonState.currentPhase.phase} (${moonState.currentPhase.illum})`, 'bad');
    }
    moonState.matchedCount++;
    document.getElementById('moon-score').innerText = moonState.score;
    renderStreak('moon-combo', moonState.combo);

    moonState.pendingTimeout = setTimeout(() => {
        moonState.pendingTimeout = null;
        if (!moonState.timerActive) return;
        if (moonState.lives <= 0) endMoonGame(false);
        else if (moonState.pool.length === 0) endMoonGame(true);
        else loadNextMoonCard();
    }, 850);
}

function endMoonGame(isWin) {
    clearGameTimers(moonState);
    const bonus = isWin ? moonState.timeLeft * 2 : 0;
    moonState.score += bonus;
    document.getElementById('moon-score').innerText = moonState.score;
    awardArcadeXP(isWin ? 45 + moonState.level * 20 : 15, moonState.combo);

    if (moonState.score > safeGetHighScore('astroMoonHighScore')) {
        safeSetHighScore('astroMoonHighScore', moonState.score);
        document.getElementById('moon-highscore').innerText = moonState.score;
    }

    if (isWin && moonState.level < MOON_LEVELS.length) {
        showCosmicModal(
            `Level ${moonState.level} Complete`,
            `Score: ${moonState.score} (+${bonus} time bonus)\n\nNext up: ${MOON_LEVELS[moonState.level].label}`,
            'Continue to Next Level', () => initMoonGame(moonState.level + 1, moonState.score),
            'Restart Level 1', () => initMoonGame(1, 0)
        );
    } else {
        showCosmicModal(
            isWin ? 'Moon Phase Mastered' : (moonState.lives <= 0 ? 'Out of Lives' : "Time's Up"),
            `Reached Level ${moonState.level} of 3\nFinal score: ${moonState.score}`,
            'Play Again', () => initMoonGame(1, 0)
        );
    }
}

// ==========================================
// GAME 5: ELEMENT ALCHEMIST (3 LEVELS)
// ==========================================
const ELEMENT_VIBES = [
    { text: "Spontaneous road trip with zero planning.", ans: "Fire" },
    { text: "Baking sourdough bread and tending to house plants.", ans: "Earth" },
    { text: "Debating philosophy over coffee for four hours.", ans: "Air" },
    { text: "Crying while listening to a nostalgic indie playlist.", ans: "Water" },
    { text: "Starting a high-intensity workout at 5 AM.", ans: "Fire" },
    { text: "Color-coding your budget spreadsheet for the year.", ans: "Earth" },
    { text: "Reading three books and 27 open browser tabs at once.", ans: "Air" },
    { text: "Trusting an instant gut feeling about a stranger.", ans: "Water" },
    { text: "Defending a friend with zero hesitation.", ans: "Fire" },
    { text: "Building a solid wooden bookshelf from scratch.", ans: "Earth" },
    { text: "Turning a casual chat into a two-hour podcast idea.", ans: "Air" },
    { text: "Writing poetry about a vivid 3 AM dream.", ans: "Water" }
];
const ALCHEMIST_LEVELS = [
    { level: 1, time: 50, label: "Level 1 of 3 · Zodiac Signs" },
    { level: 2, time: 55, label: "Level 2 of 3 · Elemental Traits" },
    { level: 3, time: 50, label: "Level 3 of 3 · Mixed Sorting" }
];
let alchemistState = {};

function initAlchemistGame(level = 1, carryScore = 0) {
    clearGameTimers(alchemistState);
    const cfg = ALCHEMIST_LEVELS[Math.min(level - 1, ALCHEMIST_LEVELS.length - 1)];
    let pool = [];
    if (level === 1) {
        pool = shuffleArray(Object.values(zodiacData)).map(s => ({ kind: 'sign', data: s, ans: s.element }));
    } else if (level === 2) {
        pool = shuffleArray(ELEMENT_VIBES).map(v => ({ kind: 'vibe', text: v.text, ans: v.ans }));
    } else {
        const sPool = shuffleArray(Object.values(zodiacData)).slice(0, 8).map(s => ({ kind: 'sign', data: s, ans: s.element }));
        const vPool = shuffleArray(ELEMENT_VIBES).slice(0, 8).map(v => ({ kind: 'vibe', text: v.text, ans: v.ans }));
        pool = shuffleArray([...sPool, ...vPool]);
    }

    alchemistState = {
        level: cfg.level, score: carryScore, combo: 0, lives: 3,
        timeLeft: cfg.time, timerActive: true, timerInterval: null, pendingTimeout: null,
        hasStarted: false, current: null, pool, lockInput: false
    };
    document.getElementById('alchemist-level').innerText = cfg.label;
    document.getElementById('alchemist-highscore').innerText = safeGetHighScore('astroAlchemistHighScore');
    document.getElementById('alchemist-score').innerText = alchemistState.score;
    document.getElementById('alchemist-timer').innerText = `00:${String(cfg.time).padStart(2, '0')}`;
    renderLives('alchemist-hearts', 3);
    renderStreak('alchemist-combo', 0);
    setGameFeedback('alchemist-feedback', 'Sort each card into Fire, Earth, Air, or Water.');
    loadNextAlchemistCard();
}

function startAlchemistTimer() {
    alchemistState.timerInterval = setInterval(() => {
        alchemistState.timeLeft--;
        document.getElementById('alchemist-timer').innerText = `00:${String(Math.max(0, alchemistState.timeLeft)).padStart(2, '0')}`;
        if (alchemistState.timeLeft <= 0) endAlchemistGame(false);
    }, 1000);
}

function loadNextAlchemistCard() {
    const item = alchemistState.pool.pop();
    alchemistState.current = item;
    const iconEl = document.getElementById('alchemist-card-icon');
    const nameEl = document.getElementById('alchemist-card-name');
    document.querySelectorAll('#alchemistView .arcade-choice-btn').forEach(b => {
        b.disabled = false;
        b.classList.remove('is-correct', 'is-wrong');
    });

    if (item.kind === 'sign') {
        iconEl.style.display = 'flex';
        iconEl.style.color = item.data.aura;
        iconEl.innerHTML = item.data.svgIcon;
        nameEl.style.fontSize = '1.6rem';
        nameEl.innerText = item.data.name;
    } else {
        iconEl.style.display = 'none';
        nameEl.style.fontSize = '1.2rem';
        nameEl.innerText = `"${item.text}"`;
    }
}

function handleAlchemistGuess(guessedElement, btnEl) {
    if (!alchemistState.timerActive || alchemistState.lockInput) return;
    if (!alchemistState.hasStarted) { alchemistState.hasStarted = true; startAlchemistTimer(); }
    alchemistState.lockInput = true;
    const allBtns = Array.from(document.querySelectorAll('#alchemistView .arcade-choice-btn'));
    allBtns.forEach(b => b.disabled = true);

    if (guessedElement === alchemistState.current.ans) {
        alchemistState.combo++;
        const pts = 12 * Math.min(4, 1 + Math.floor(alchemistState.combo / 2));
        alchemistState.score += pts;
        if (btnEl) btnEl.classList.add('is-correct');
        setGameFeedback('alchemist-feedback', `Correct — ${guessedElement} (+${pts})`, 'good');
    } else {
        alchemistState.combo = 0;
        alchemistState.lives--;
        renderLives('alchemist-hearts', alchemistState.lives);
        if (btnEl) btnEl.classList.add('is-wrong');
        allBtns.forEach(b => { if (b.dataset.elem === alchemistState.current.ans) b.classList.add('is-correct'); });
        setGameFeedback('alchemist-feedback', `Belongs to ${alchemistState.current.ans}.`, 'bad');
    }
    document.getElementById('alchemist-score').innerText = alchemistState.score;
    renderStreak('alchemist-combo', alchemistState.combo);

    alchemistState.pendingTimeout = setTimeout(() => {
        alchemistState.pendingTimeout = null;
        alchemistState.lockInput = false;
        if (!alchemistState.timerActive) return;
        if (alchemistState.lives <= 0) endAlchemistGame(false);
        else if (alchemistState.pool.length === 0) endAlchemistGame(true);
        else loadNextAlchemistCard();
    }, 550);
}

function endAlchemistGame(isWin) {
    clearGameTimers(alchemistState);
    const bonus = isWin ? alchemistState.timeLeft * 2 : 0;
    alchemistState.score += bonus;
    document.getElementById('alchemist-score').innerText = alchemistState.score;
    awardArcadeXP(isWin ? 45 + alchemistState.level * 20 : 15, alchemistState.combo);

    if (alchemistState.score > safeGetHighScore('astroAlchemistHighScore')) {
        safeSetHighScore('astroAlchemistHighScore', alchemistState.score);
        document.getElementById('alchemist-highscore').innerText = alchemistState.score;
    }

    if (isWin && alchemistState.level < ALCHEMIST_LEVELS.length) {
        showCosmicModal(
            `Level ${alchemistState.level} Complete`,
            `Score: ${alchemistState.score} (+${bonus} time bonus)\n\nNext up: ${ALCHEMIST_LEVELS[alchemistState.level].label}`,
            'Continue to Next Level', () => initAlchemistGame(alchemistState.level + 1, alchemistState.score),
            'Restart Level 1', () => initAlchemistGame(1, 0)
        );
    } else {
        showCosmicModal(
            isWin ? 'Element Alchemist Mastered' : (alchemistState.lives <= 0 ? 'Out of Lives' : "Time's Up"),
            `Reached Level ${alchemistState.level} of 3\nFinal score: ${alchemistState.score}`,
            'Play Again', () => initAlchemistGame(1, 0)
        );
    }
}

// ==========================================
// GAME 6: ARCHETYPE ORACLE (3 LEVELS + HINT)
// ==========================================
const ARCHETYPE_BANK = [
    { text: "Starts a 5-year business plan at 2 AM because they felt inspired.", ans: "Aries" },
    { text: "Refuses to move from the couch because their blanket angle is finally perfect.", ans: "Taurus" },
    { text: "Has 47 browser tabs open and is debating in three group chats at once.", ans: "Gemini" },
    { text: "Remembers the exact tone you used in a text message from 2021.", ans: "Cancer" },
    { text: "Turns a casual walk to the grocery store into a main-character runway.", ans: "Leo" },
    { text: "Reorganizes their friend's spice rack alphabetically without being asked.", ans: "Virgo" },
    { text: "Spends 45 minutes deciding where to eat, then says they are fine with anything.", ans: "Libra" },
    { text: "Already knows your childhood pet's name before the first date begins.", ans: "Scorpio" },
    { text: "Books a one-way flight to another continent because work felt slightly dull.", ans: "Sagittarius" },
    { text: "Treats a relaxing weekend getaway like a scheduled executive summit.", ans: "Capricorn" },
    { text: "Disappears from the group chat for three days, then returns at 3 AM with a theory.", ans: "Aquarius" },
    { text: "Falls for a fictional character and stares out a rainy window thinking about them.", ans: "Pisces" },
    { text: "Turns a friendly board game night into a full-contact championship.", ans: "Aries" },
    { text: "Judges an entire restaurant on its bread basket and ambient lighting.", ans: "Taurus" },
    { text: "Picks up a brand-new hobby and buys all the gear in one afternoon.", ans: "Gemini" },
    { text: "Packs snacks, bandages, and tissues for everyone else on the trip.", ans: "Cancer" },
    { text: "Quietly checks their reflection in every shop window they walk past.", ans: "Leo" },
    { text: "Spots a single typo on page four of a menu within three seconds.", ans: "Virgo" },
    { text: "Plays devil's advocate purely to keep a debate balanced.", ans: "Libra" },
    { text: "Answers 'How are you?' with 'Fine' while quietly planning a full life reinvention.", ans: "Scorpio" },
    { text: "Delivers blunt honesty with a warm grin and immediately changes the topic.", ans: "Sagittarius" },
    { text: "Maintains a ten-year plan, a backup plan, and a backup for the backup.", ans: "Capricorn" },
    { text: "Refuses to watch a hit show strictly because everyone recommended it.", ans: "Aquarius" },
    { text: "Gets misty-eyed at a dog food commercial and apologizes to a bumped chair.", ans: "Pisces" }
];
const ARCHETYPE_LEVELS = [
    { level: 1, count: 6, time: 60, label: "Level 1 of 3 · Classic Traits" },
    { level: 2, count: 8, time: 65, label: "Level 2 of 3 · Deep Cuts" },
    { level: 3, count: 10, time: 70, label: "Level 3 of 3 · Full Roster" }
];
let archetypeState = {};

function initArchetypeGame(level = 1, carryScore = 0) {
    clearGameTimers(archetypeState);
    const cfg = ARCHETYPE_LEVELS[Math.min(level - 1, ARCHETYPE_LEVELS.length - 1)];
    archetypeState = {
        level: cfg.level, score: carryScore, combo: 0, lives: 3, hintsLeft: 1,
        timeLeft: cfg.time, timerActive: true, timerInterval: null, pendingTimeout: null,
        hasStarted: false, current: null, pool: shuffleArray(ARCHETYPE_BANK).slice(0, cfg.count)
    };
    document.getElementById('archetype-level').innerText = cfg.label;
    document.getElementById('archetype-highscore').innerText = safeGetHighScore('astroArchetypeHighScore');
    document.getElementById('archetype-score').innerText = archetypeState.score;
    document.getElementById('archetype-timer').innerText = `${String(Math.floor(cfg.time / 60)).padStart(2, '0')}:${String(cfg.time % 60).padStart(2, '0')}`;
    renderLives('archetype-hearts', 3);
    renderStreak('archetype-combo', 0);
    setGameFeedback('archetype-feedback', 'Which zodiac sign fits this scenario best?');
    const hintBtn = document.getElementById('archetype-hint-btn');
    if (hintBtn) { hintBtn.disabled = false; hintBtn.innerText = 'Use Hint (1 left)'; }
    loadNextArchetype();
}

function startArchetypeTimer() {
    archetypeState.timerInterval = setInterval(() => {
        archetypeState.timeLeft--;
        document.getElementById('archetype-timer').innerText = `${String(Math.floor(archetypeState.timeLeft / 60)).padStart(2, '0')}:${String(archetypeState.timeLeft % 60).padStart(2, '0')}`;
        if (archetypeState.timeLeft <= 0) endArchetypeGame(false);
    }, 1000);
}

function loadNextArchetype() {
    const item = archetypeState.pool.pop();
    archetypeState.current = item;
    document.getElementById('archetype-scenario').innerText = `"${item.text}"`;
    const hintText = document.getElementById('archetype-hint-text');
    if (hintText) hintText.innerText = '';

    const wrong = shuffleArray(Object.keys(zodiacData).filter(s => s !== item.ans)).slice(0, 3);
    const opts = shuffleArray([item.ans, ...wrong]);
    const wrap = document.getElementById('archetype-buttons');
    wrap.innerHTML = '';
    opts.forEach(s => {
        const btn = document.createElement('button');
        btn.className = 'arcade-choice-btn';
        btn.innerText = s;
        btn.onclick = () => handleArchetypeGuess(s, btn);
        wrap.appendChild(btn);
    });
}

window.useArchetypeHint = function () {
    if (!archetypeState.timerActive || archetypeState.hintsLeft <= 0 || !archetypeState.current) return;
    archetypeState.hintsLeft--;
    const signInfo = zodiacData[archetypeState.current.ans];
    const hintText = document.getElementById('archetype-hint-text');
    if (hintText && signInfo) {
        const article = /^[AEIOU]/i.test(signInfo.element) ? 'an' : 'a';
        const planetLabel = (signInfo.planet === 'Sun' || signInfo.planet === 'Moon') ? `the ${signInfo.planet}` : signInfo.planet;
        hintText.innerText = `Hint: ${article} ${signInfo.element} sign ruled by ${planetLabel}.`;
    }
    const hintBtn = document.getElementById('archetype-hint-btn');
    if (hintBtn) { hintBtn.disabled = true; hintBtn.innerText = 'Hint Used'; }
};

function handleArchetypeGuess(guess, btnEl) {
    if (!archetypeState.timerActive) return;
    if (!archetypeState.hasStarted) { archetypeState.hasStarted = true; startArchetypeTimer(); }
    const allBtns = Array.from(document.getElementById('archetype-buttons').children);
    allBtns.forEach(b => b.disabled = true);

    if (guess === archetypeState.current.ans) {
        archetypeState.combo++;
        const pts = 15 * Math.min(4, 1 + Math.floor(archetypeState.combo / 2));
        archetypeState.score += pts;
        btnEl.classList.add('is-correct');
        setGameFeedback('archetype-feedback', `Correct — ${archetypeState.current.ans} (+${pts})`, 'good');
    } else {
        archetypeState.combo = 0;
        archetypeState.lives--;
        renderLives('archetype-hearts', archetypeState.lives);
        btnEl.classList.add('is-wrong');
        allBtns.forEach(b => { if (b.innerText === archetypeState.current.ans) b.classList.add('is-correct'); });
        setGameFeedback('archetype-feedback', `Answer: ${archetypeState.current.ans}.`, 'bad');
    }
    document.getElementById('archetype-score').innerText = archetypeState.score;
    renderStreak('archetype-combo', archetypeState.combo);

    archetypeState.pendingTimeout = setTimeout(() => {
        archetypeState.pendingTimeout = null;
        if (!archetypeState.timerActive) return;
        if (archetypeState.lives <= 0) endArchetypeGame(false);
        else if (archetypeState.pool.length === 0) endArchetypeGame(true);
        else loadNextArchetype();
    }, 750);
}

function endArchetypeGame(isWin) {
    clearGameTimers(archetypeState);
    const bonus = isWin ? archetypeState.timeLeft * 2 : 0;
    archetypeState.score += bonus;
    document.getElementById('archetype-score').innerText = archetypeState.score;
    awardArcadeXP(isWin ? 45 + archetypeState.level * 20 : 15, archetypeState.combo);

    if (archetypeState.score > safeGetHighScore('astroArchetypeHighScore')) {
        safeSetHighScore('astroArchetypeHighScore', archetypeState.score);
        document.getElementById('archetype-highscore').innerText = archetypeState.score;
    }

    if (isWin && archetypeState.level < ARCHETYPE_LEVELS.length) {
        showCosmicModal(
            `Level ${archetypeState.level} Complete`,
            `Score: ${archetypeState.score} (+${bonus} time bonus)\n\nNext up: ${ARCHETYPE_LEVELS[archetypeState.level].label}`,
            'Continue to Next Level', () => initArchetypeGame(archetypeState.level + 1, archetypeState.score),
            'Restart Level 1', () => initArchetypeGame(1, 0)
        );
    } else {
        showCosmicModal(
            isWin ? 'Archetype Oracle Mastered' : (archetypeState.lives <= 0 ? 'Out of Lives' : "Time's Up"),
            `Reached Level ${archetypeState.level} of 3\nFinal score: ${archetypeState.score}`,
            'Play Again', () => initArchetypeGame(1, 0)
        );
    }
}

document.addEventListener('DOMContentLoaded', renderArcadeHeader);
