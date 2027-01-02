function toggleMobileMenu() {
    const menu = document.getElementById('mobileMenu');
    if (!menu) return;
    const isOpen = menu.classList.toggle('open');
    const hamburger = document.querySelector('.hamburger');
    if (hamburger) hamburger.setAttribute('aria-expanded', String(isOpen));
}
// ==========================================
// WIDGETS
// ==========================================

function getLiveMoonPhase(date = new Date()) {
    const synodicMonth = 29.53058867;
    const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
    const diffDays = (date.getTime() - knownNewMoon) / 86400000;
    const age = ((diffDays % synodicMonth) + synodicMonth) % synodicMonth;
    const illumination = Math.round(((1 - Math.cos((2 * Math.PI * age) / synodicMonth)) / 2) * 100);
    const daysToFull = age <= synodicMonth / 2
        ? Math.ceil(synodicMonth / 2 - age)
        : Math.ceil(synodicMonth * 1.5 - age);

    let name = 'New Moon', icon = '🌑';
    if (age < 1.85 || age >= 27.68) { name = 'New Moon'; icon = '🌑'; }
    else if (age < 5.54) { name = 'Waxing Crescent'; icon = '🌒'; }
    else if (age < 9.23) { name = 'First Quarter'; icon = '🌓'; }
    else if (age < 12.92) { name = 'Waxing Gibbous'; icon = '🌔'; }
    else if (age < 16.61) { name = 'Full Moon'; icon = '🌕'; }
    else if (age < 20.30) { name = 'Waning Gibbous'; icon = '🌖'; }
    else if (age < 23.99) { name = 'Last Quarter'; icon = '🌗'; }
    else { name = 'Waning Crescent'; icon = '🌘'; }
    return { name, icon, illumination, daysToFull };
}

function getCurrentZodiacSeason(date = new Date()) {
    const m = date.getMonth() + 1;
    const d = date.getDate();
    if ((m === 3 && d >= 21) || (m === 4 && d <= 19)) return { sign: 'Aries', glyph: '♈' };
    if ((m === 4 && d >= 20) || (m === 5 && d <= 20)) return { sign: 'Taurus', glyph: '♉' };
    if ((m === 5 && d >= 21) || (m === 6 && d <= 20)) return { sign: 'Gemini', glyph: '♊' };
    if ((m === 6 && d >= 21) || (m === 7 && d <= 22)) return { sign: 'Cancer', glyph: '♋' };
    if ((m === 7 && d >= 23) || (m === 8 && d <= 22)) return { sign: 'Leo', glyph: '♌' };
    if ((m === 8 && d >= 23) || (m === 9 && d <= 22)) return { sign: 'Virgo', glyph: '♍' };
    if ((m === 9 && d >= 23) || (m === 10 && d <= 22)) return { sign: 'Libra', glyph: '♎' };
    if ((m === 10 && d >= 23) || (m === 11 && d <= 21)) return { sign: 'Scorpio', glyph: '♏' };
    if ((m === 11 && d >= 22) || (m === 12 && d <= 21)) return { sign: 'Sagittarius', glyph: '♐' };
    if ((m === 12 && d >= 22) || (m === 1 && d <= 19)) return { sign: 'Capricorn', glyph: '♑' };
    if ((m === 1 && d >= 20) || (m === 2 && d <= 18)) return { sign: 'Aquarius', glyph: '♒' };
    return { sign: 'Pisces', glyph: '♓' };
}

function getRetrogradeStatus(date = new Date()) {
    const iso = date.toISOString().slice(0, 10);
    const windows = [
        { planet: 'Mercury', start: '2026-02-26', end: '2026-03-20' },
        { planet: 'Mercury', start: '2026-06-29', end: '2026-07-23' },
        { planet: 'Venus',   start: '2026-10-03', end: '2026-11-14' },
        { planet: 'Mercury', start: '2026-10-24', end: '2026-11-13' },
        { planet: 'Mercury', start: '2027-02-09', end: '2027-03-03' },
        { planet: 'Mercury', start: '2027-06-10', end: '2027-07-04' },
        { planet: 'Mercury', start: '2027-10-07', end: '2027-10-28' }
    ];
    const active = windows.filter(w => iso >= w.start && iso <= w.end);
    if (active.length > 0) {
        return { active: true, label: active.map(w => `${w.planet} Rx`).join(' & ') };
    }
    return { active: false, label: 'Mercury & Venus Direct' };
}

function updateVisitStreak() {
    const today = typeof getNyDateParts === 'function' ? getNyDateParts().dateKey : new Date().toISOString().slice(0, 10);
    const data = safeJsonParse(safeStorageGet(localStorage, 'astro_visit_streak'), { lastDate: null, streak: 0 });
    if (data.lastDate !== today) {
        let nextStreak = 1;
        if (data.lastDate) {
            const diff = Math.round((new Date(today) - new Date(data.lastDate)) / 86400000);
            if (diff === 1) nextStreak = (data.streak || 0) + 1;
        }
        data.lastDate = today;
        data.streak = nextStreak;
        safeStorageSet(localStorage, 'astro_visit_streak', JSON.stringify(data));
    }
    return data.streak || 1;
}

function updateCosmicProfilePill() {
    const pill = document.getElementById('cosmicProfilePill');
    if (!pill) return;
    const savedSign = safeStorageGet(localStorage, 'selectedSign') || safeStorageGet(sessionStorage, 'selectedSign');
    const streak = updateVisitStreak();
    if (savedSign && typeof zodiacData !== 'undefined' && zodiacData[savedSign]) {
        pill.innerHTML = `<span class="sky-label">Your Sign · Day ${streak}</span><button type="button" class="weather-profile-btn" onclick="openModal('${savedSign}')">${escapeHtml(savedSign)} Reading</button>`;
        pill.style.display = 'flex';
    } else {
        pill.style.display = 'none';
    }
}

function initCosmicWeatherBar() {
    const bar = document.getElementById('cosmicWeatherBar');
    if (!bar) return;
    const moon = getLiveMoonPhase();
    const season = getCurrentZodiacSeason();
    const rx = getRetrogradeStatus();

    const moonEl = document.getElementById('weatherMoon');
    const seasonEl = document.getElementById('weatherSeason');
    const rxEl = document.getElementById('weatherRx');
    if (moonEl) {
        const fullText = moon.name === 'Full Moon' ? 'Tonight' : `Full in ${moon.daysToFull}d`;
        moonEl.textContent = `${moon.name} (${moon.illumination}%) · ${fullText}`;
    }
    if (seasonEl) {
        seasonEl.textContent = `${season.sign} Season`;
    }
    if (rxEl) {
        rxEl.textContent = rx.active ? `${rx.label}` : `Mercury & Venus Direct`;
        rxEl.classList.toggle('rx-active', rx.active);
    }
    updateCosmicProfilePill();
}

function handleDeepLinks() {
    const params = new URLSearchParams(window.location.search);
    const signParam = params.get('sign');
    if (signParam && typeof zodiacData !== 'undefined') {
        const match = Object.keys(zodiacData).find(k => k.toLowerCase() === signParam.trim().toLowerCase());
        if (match && typeof openModal === 'function') {
            setTimeout(() => {
                openModal(match);
            }, 450);
        }
    }
    const synParam = params.get('synastry');
    if (synParam && typeof zodiacData !== 'undefined') {
        const parts = synParam.split(/[,-]/).map(s => s.trim().toLowerCase()).filter(Boolean);
        if (parts.length >= 2) {
            const s1 = Object.keys(zodiacData).find(k => k.toLowerCase() === parts[0]);
            const s2 = Object.keys(zodiacData).find(k => k.toLowerCase() === parts[1]);
            const applyDrop = (dropId, signKey) => {
                const wrapper = document.getElementById(dropId);
                if (!wrapper || !signKey) return;
                const hidden = wrapper.querySelector('input[type="hidden"]');
                const selected = wrapper.querySelector('.selected-content');
                if (hidden) hidden.value = signKey;
                if (selected && zodiacData[signKey]) {
                    selected.innerHTML = `<span class="dropdown-svg-icon">${zodiacData[signKey].svgIcon}</span> <span>${escapeHtml(zodiacData[signKey].name)}</span>`;
                }
            };
            if (s1 && s2) {
                setTimeout(() => {
                    applyDrop('custom-dropdown-1', s1);
                    applyDrop('custom-dropdown-2', s2);
                    const syncEl = document.getElementById('sync');
                    if (syncEl) syncEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 400);
            }
        }
    }
}

window.addEventListener('DOMContentLoaded', () => {
    safeStorageRemove(localStorage, 'selectedAura');
    safeStorageRemove(sessionStorage, 'selectedAura');
    initCustomDropdowns();
    initCosmicWeatherBar();
    handleDeepLinks();
});

// ==========================================
// CUSTOM DROPDOWN LOGIC
// ==========================================

function initCustomDropdowns() {
    const signs = Object.keys(zodiacData);
    
    function closeAllDropdowns(exceptList = null) {
        document.querySelectorAll('.custom-select').forEach(dd => {
            const list = dd.querySelector('.custom-options');
            const trig = dd.querySelector('.select-trigger');
            if (list && list !== exceptList) {
                list.classList.remove('open');
                if (trig) trig.setAttribute('aria-expanded', 'false');
            }
        });
    }

    ['custom-dropdown-1', 'custom-dropdown-2', 'custom-dropdown-newsletter'].forEach(dropdownId => {
        const dropdown = document.getElementById(dropdownId);
        if (!dropdown) return;
        const isOptional = dropdownId === 'custom-dropdown-newsletter';
        
        const trigger = dropdown.querySelector('.select-trigger');
        const selectedContent = dropdown.querySelector('.selected-content');
        const optionsList = dropdown.querySelector('.custom-options');
        const hiddenInput = dropdown.querySelector('input[type="hidden"]');
        if (!trigger || !selectedContent || !optionsList || !hiddenInput) return;

        function selectSign(sign) {
            hiddenInput.value = sign;
            if (!sign && isOptional) {
                selectedContent.innerHTML = `<span>Your Sign (optional)</span>`;
            } else {
                selectedContent.innerHTML = `
                    <div class="dropdown-icon">${zodiacData[sign].svgIcon}</div>
                    <span>${escapeHtml(sign)}</span>
                `;
            }
            optionsList.querySelectorAll('.custom-option').forEach(opt => {
                opt.setAttribute('aria-selected', opt.dataset.sign === sign ? 'true' : 'false');
            });
            optionsList.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
        }

        if (isOptional) {
            const noneLi = document.createElement('li');
            noneLi.className = 'custom-option';
            noneLi.setAttribute('role', 'option');
            noneLi.setAttribute('aria-selected', 'true');
            noneLi.dataset.sign = '';
            noneLi.innerHTML = `<span>Your Sign (optional)</span>`;
            noneLi.addEventListener('click', (e) => {
                e.stopPropagation();
                selectSign('');
            });
            optionsList.appendChild(noneLi);
        }
        
        signs.forEach(sign => {
            const li = document.createElement('li');
            li.className = 'custom-option';
            li.setAttribute('role', 'option');
            li.setAttribute('aria-selected', 'false');
            li.dataset.sign = sign;
            
            li.innerHTML = `
                <div class="dropdown-icon">${zodiacData[sign].svgIcon}</div>
                <span>${escapeHtml(sign)}</span>
            `;
            
            li.addEventListener('click', (e) => {
                e.stopPropagation(); 
                selectSign(sign);
            });
            
            optionsList.appendChild(li);
        });
        
        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            closeAllDropdowns(optionsList);
            const isOpen = optionsList.classList.toggle('open');
            trigger.setAttribute('aria-expanded', String(isOpen));
        });

        trigger.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                closeAllDropdowns(optionsList);
                const isOpen = optionsList.classList.toggle('open');
                trigger.setAttribute('aria-expanded', String(isOpen));
            } else if (e.key === 'Escape') {
                optionsList.classList.remove('open');
                trigger.setAttribute('aria-expanded', 'false');
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                const currentIdx = signs.indexOf(hiddenInput.value);
                const nextIdx = e.key === 'ArrowDown'
                    ? (currentIdx + 1) % signs.length
                    : (currentIdx - 1 + signs.length) % signs.length;
                selectSign(signs[nextIdx]);
            }
        });
    });
    
    document.addEventListener('click', () => closeAllDropdowns());
}

// ==========================================
// SHARE FATE (DESTINY) FUNCTIONALITY
// ==========================================
let shareResetTimeout = null;

function showCopiedState(shareBtn) {
    if (!shareBtn) return;
    if (!shareBtn.dataset.originalText) {
        shareBtn.dataset.originalText = shareBtn.innerText;
    }
    if (shareResetTimeout) {
        clearTimeout(shareResetTimeout);
    }
    shareBtn.innerText = 'Copied to Clipboard! 🔮';
    shareBtn.style.borderColor = 'var(--glow-color, #d4af37)';
    shareBtn.style.color = 'var(--glow-color, #d4af37)';

    shareResetTimeout = setTimeout(() => {
        shareBtn.innerText = shareBtn.dataset.originalText || 'Share Fate';
        shareBtn.style.borderColor = '';
        shareBtn.style.color = '';
        shareResetTimeout = null;
    }, 2000);
}

function fallbackCopyText(text) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try {
        ok = document.execCommand('copy');
    } catch (e) {
        ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
}

function shareDestiny() {
    const savedSign = safeStorageGet(localStorage, 'selectedSign') || safeStorageGet(sessionStorage, 'selectedSign');
    const signName = savedSign || "my Zodiac Sign";
    const signData = zodiacData[savedSign];
    const motto = signData && signData.motto ? ` (${signData.motto})` : '';
    
    const shareText = `✨ I just uncovered my cosmic destiny for ${signName}${motto} on Astro Insight! Check your celestial readings here:`;
    const baseUrl = window.location.origin + window.location.pathname;
    const shareUrl = savedSign ? `${baseUrl}?sign=${encodeURIComponent(savedSign)}` : baseUrl;
    const shareBtn = document.getElementById('shareBtn');

    if (navigator.share) {
        navigator.share({
            title: 'Astro Insight - Celestial Readings',
            text: shareText,
            url: shareUrl
        })
        .then(() => console.log('Successful share'))
        .catch((error) => console.log('Error sharing', error));
    } 
    else {
        const fullShareContent = `${shareText} ${shareUrl}`;
        
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(fullShareContent)
                .then(() => showCopiedState(shareBtn))
                .catch(err => {
                    if (fallbackCopyText(fullShareContent)) {
                        showCopiedState(shareBtn);
                    } else {
                        console.error('Could not copy text: ', err);
                    }
                });
        } else if (fallbackCopyText(fullShareContent)) {
            showCopiedState(shareBtn);
        }
    }
}

// ==========================================
// WIDGETS: MOON PHASE & ASTRO WEATHER
// ==========================================

// --- SUPPORT FORM GOOGLE APPS SCRIPT BEKÜLDÉS ---
document.addEventListener('DOMContentLoaded', () => {
    const supportForm = document.getElementById('support-form');
    const responseDiv = document.getElementById('form-response');

    if (supportForm) {
        supportForm.addEventListener('submit', function(e) {
            e.preventDefault(); 

            const scriptURL = 'https://script.google.com/macros/s/AKfycbxcRUvUiiVmMbhS4d31enDkfHLGp9Cj0xVHzOvL6029xGlY2VojsQ0nmB7CIRGENIVOzQ/exec'; 
            const formData = new FormData(supportForm);

            const submitButton = supportForm.querySelector('button[type="submit"]');
            const originalText = submitButton ? submitButton.textContent : '';
            
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = 'Sending...';
            }

            fetch(scriptURL, { method: 'POST', body: formData })
                .then(response => {
                    if (!response.ok) throw new Error('HTTP ' + response.status);
                    return response.json();
                })
                .then(data => {
                    if (data.result === 'success') {
                        if (responseDiv) responseDiv.innerHTML = '<p style="color: #4CAF50;">Your message has been sent successfully!</p>';
                        supportForm.reset();
                    } else {
                        if (responseDiv) responseDiv.innerHTML = '<p style="color: #f44336;">There was an error sending your message.</p>';
                    }
                })
                .catch(error => {
                    console.error('Error!', error.message);
                    if (responseDiv) responseDiv.innerHTML = '<p style="color: #f44336;">Network error occurred.</p>';
                })
                .finally(() => {
                    if (submitButton) {
                        submitButton.disabled = false;
                        submitButton.textContent = originalText;
                    }
                });
        });
    }
});

// ==========================================
// INSIGHTS HUB: ARTICLE FILTERING
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    const filterBtns = document.querySelectorAll(".selector-group .glow-btn");
    const articles = document.querySelectorAll(".insight-card");
    const filterTimeouts = new WeakMap();

    if(filterBtns.length > 0 && articles.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                // Remove active class from all buttons
                filterBtns.forEach(b => b.classList.remove("active-filter", "active"));
                
                // Add active class to clicked button
                btn.classList.add("active-filter");

                const filterValue = btn.getAttribute("data-filter");

                articles.forEach(article => {
                    const prevTimer = filterTimeouts.get(article);
                    if (prevTimer) clearTimeout(prevTimer);

                    // Check category
                    if (filterValue === "all" || article.getAttribute("data-category") === filterValue) {
                        article.style.display = "flex";
                        // Small animation delay for smooth appearance
                        const t = setTimeout(() => {
                            article.style.opacity = "1";
                            article.style.transform = "scale(1)";
                            filterTimeouts.delete(article);
                        }, 50);
                        filterTimeouts.set(article, t);
                    } else {
                        article.style.opacity = "0";
                        article.style.transform = "scale(0.95)";
                        // Hide element after animation finishes
                        const t = setTimeout(() => {
                            article.style.display = "none";
                            filterTimeouts.delete(article);
                        }, 300);
                        filterTimeouts.set(article, t);
                    }
                });
            });
        });
    }
});
// ==========================================
// AUTOMATIC ZODIAC SVG & AURA INJECTOR
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    const zodiacCards = document.querySelectorAll('.insight-card[data-zodiac]');

    zodiacCards.forEach(card => {
        const signKey = card.getAttribute('data-zodiac');
        const imgBox = card.querySelector('.svg-box');

        if (zodiacData && zodiacData[signKey] && imgBox) {
            const data = zodiacData[signKey];

            // 1. Вставляємо SVG-іконку перед баджем
            const badge = imgBox.querySelector('.insight-badge');
            const svgWrapper = document.createElement('div');
            svgWrapper.className = 'zodiac-svg-wrapper';
            svgWrapper.innerHTML = data.svgIcon;

            imgBox.insertBefore(svgWrapper, badge);

        }
    });

    const zodiacPills = document.querySelectorAll('[data-zodiac-pill]');
    zodiacPills.forEach(pill => {
        const signKey = pill.getAttribute('data-zodiac-pill');
        const iconSlot = pill.querySelector('.pill-zodiac-icon');
        if (typeof zodiacData !== 'undefined' && zodiacData[signKey] && iconSlot) {
            iconSlot.innerHTML = zodiacData[signKey].svgIcon;
        }
    });

    const zodiacIconSlots = document.querySelectorAll('[data-zodiac-icon]');
    zodiacIconSlots.forEach(slot => {
        const signKey = slot.getAttribute('data-zodiac-icon');
        if (typeof zodiacData !== 'undefined' && zodiacData[signKey] && zodiacData[signKey].svgIcon) {
            slot.innerHTML = zodiacData[signKey].svgIcon;
        }
    });
});
// ==========================================
// SEAMLESS INFINITE CAROUSEL GENERATOR
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
    const relatedContainer = document.getElementById("relatedArticlesGrid");
    if (!relatedContainer) return;

    const allArticles = [
        { slug: "intro-astrology-guide.html", title: "Astrology for Beginners", badge: "Main Guide", type: "img", src: "cica.webp", desc: "Foundations of natal charts & cosmic paths." },
        { slug: "aries.html", title: "Aries: Courage & Fire", badge: "Zodiac", type: "zodiac", sign: "Aries", desc: "Traits, passion, and spiritual drive of the Ram." },
        { slug: "taurus.html", title: "Taurus: Stability & Senses", badge: "Zodiac", type: "zodiac", sign: "Taurus", desc: "Sensual appreciation, loyalty, and grounded power." },
        { slug: "gemini.html", title: "Gemini: Curiosity & Mind", badge: "Zodiac", type: "zodiac", sign: "Gemini", desc: "Intellectual agility and dual perception." },
        { slug: "cancer.html", title: "Cancer: Emotional Tides", badge: "Zodiac", type: "zodiac", sign: "Cancer", desc: "Intuitive depth and ancestral protection." },
        { slug: "leo.html", title: "Leo: Radiant Sovereignty", badge: "Zodiac", type: "zodiac", sign: "Leo", desc: "Creative passion, royal heart energy, and confidence." },
        { slug: "virgo.html", title: "Virgo: Precision & Service", badge: "Zodiac", type: "zodiac", sign: "Virgo", desc: "Sacred order, analytical mind, and bodily wisdom." },
        { slug: "libra.html", title: "Libra: Balance & Charm", badge: "Zodiac", type: "zodiac", sign: "Libra", desc: "Aesthetic mastery and relational alchemy." },
        { slug: "scorpio.html", title: "Scorpio: Deep Transformation", badge: "Zodiac", type: "zodiac", sign: "Scorpio", desc: "Emotional power, rebirth, and hidden truths." },
        { slug: "sagittarius.html", title: "Sagittarius: Truth & Freedom", badge: "Zodiac", type: "zodiac", sign: "Sagittarius", desc: "Philosophical expansion and wild optimism." },
        { slug: "capricorn.html", title: "Capricorn: Mastery of Time", badge: "Zodiac", type: "zodiac", sign: "Capricorn", desc: "Disciplined ambition and structural mastery." },
        { slug: "aquarius.html", title: "Aquarius: Cosmic Innovation", badge: "Zodiac", type: "zodiac", sign: "Aquarius", desc: "Visionary rebellion and collective mind." },
        { slug: "pisces.html", title: "Pisces: Universal Dreams", badge: "Zodiac", type: "zodiac", sign: "Pisces", desc: "Mystic compassion and artistic transcendence." },
        { slug: "sun.html", title: "Sun: Core Purpose & Identity", badge: "Planet", type: "img", src: "sun.webp", desc: "The central star of vitality and soul purpose." },
        { slug: "moon.html", title: "Moon: Subconscious & Instinct", badge: "Planet", type: "img", src: "moon.webp", desc: "Inner emotional realm and ancestral memory." },
        { slug: "mercury.html", title: "Mercury: Mind & Intellect", badge: "Planet", type: "img", src: "mercury.webp", desc: "Communication styles and mental processing." },
        { slug: "venus.html", title: "Venus: Love & Harmony", badge: "Planet", type: "img", src: "venus.webp", desc: "Attraction, aesthetic appreciation, and relationships." },
        { slug: "mars.html", title: "Mars: Willpower & Drive", badge: "Planet", type: "img", src: "mars.webp", desc: "Navigating ambition, conflict, and physical drive." },
        { slug: "jupiter.html", title: "Jupiter: Expansion & Fortune", badge: "Planet", type: "img", src: "jupiter.webp", desc: "Unlocking opportunities, wisdom, and growth." },
        { slug: "saturn.html", title: "Saturn: Discipline & Time", badge: "Planet", type: "img", src: "saturn.webp", desc: "Karmic lessons, boundaries, and long-term endurance." },
        { slug: "uranus.html", title: "Uranus: Awakening & Change", badge: "Planet", type: "img", src: "uranus.webp", desc: "Breakthroughs, individuality, and sudden shifts." },
        { slug: "neptune.html", title: "Neptune: Dreams & Illusion", badge: "Planet", type: "img", src: "neptune.webp", desc: "Spiritual connection, intuition, and mysticism." },
        { slug: "pluto.html", title: "Pluto: Rebirth & Power", badge: "Planet", type: "img", src: "pluto.webp", desc: "Generational shifts, shadow work, and evolution." },
        { slug: "fire.html", title: "Fire: Spark & Courage", badge: "Element", type: "img", src: "fire.webp", desc: "Instinct, vitality, courage, and the hunger to begin." },
        { slug: "earth.html", title: "Earth: Patience & Craft", badge: "Element", type: "img", src: "earth.webp", desc: "Stability, practical endurance, and the gravity of what lasts." },
        { slug: "air.html", title: "Air: Thought & Curiosity", badge: "Element", type: "img", src: "air.webp", desc: "Intellect, communication, perspective, and connection." },
        { slug: "water.html", title: "Water: Depth & Intuition", badge: "Element", type: "img", src: "water.webp", desc: "Emotion, empathy, memory, and the tide beneath words." },
        { slug: "big-three.html", title: "The Big Three: Sun, Moon & Rising", badge: "Guide", type: "img", src: "big-three.webp", desc: "Why your Moon and Rising signs tell the real story beyond your Sun sign." },
        { slug: "astrological-houses.html", title: "The 12 Houses of Astrology", badge: "Guide", type: "img", src: "astrological-houses.webp", desc: "A practical tour through the twelve rooms of your birth chart." },
        { slug: "retrograde-planets.html", title: "Natal Retrograde Planets", badge: "Guide", type: "img", src: "retrograde-planets.webp", desc: "What it means if you were born with retrograde planets in your chart." },
        { slug: "saturn-return.html", title: "Saturn Return Survival Guide", badge: "Guide", type: "img", src: "saturn-return.webp", desc: "Turning late-twenties life crises into lasting milestones (ages 27–30)." },
        { slug: "lunar-nodes.html", title: "The North & South Nodes", badge: "Guide", type: "img", src: "lunar-nodes.webp", desc: "Navigating your comfort zone versus your true growth edge." },
        { slug: "tarot-spreads.html", title: "Tarot Spreads for Beginners", badge: "Guide", type: "img", src: "tarot-spreads.webp", desc: "Simple 3-card layouts for daily clarity and tough decisions." },
        { slug: "venus-mars-chemistry.html", title: "Venus & Mars Chemistry", badge: "Guide", type: "img", src: "venus-mars-chemistry.webp", desc: "How Venus and Mars shape flirting style and romantic chemistry." },
        { slug: "synastry-vs-composite-charts.html", title: "Synastry vs. Composite Charts", badge: "Guide", type: "img", src: "synastry-vs-composite-charts.webp", desc: "Reading personal chemistry vs. long-term relationship purpose." },
        { slug: "zodiac-dating-flags.html", title: "Zodiac Red Flags vs. Green Flags", badge: "Guide", type: "img", src: "zodiac-dating-flags.webp", desc: "Healthy strengths and shadow traps of all 12 zodiac signs in dating." },
        { slug: "karmic-relationships.html", title: "Karmic Relationships in Astrology", badge: "Guide", type: "img", src: "karmic-relationships.webp", desc: "Spotting Vertex, Chiron, and Pluto contacts in synastry charts." },
        { slug: "sister-signs-astrology.html", title: "Why Sister Signs Attract & Repel", badge: "Guide", type: "img", src: "sister-signs-astrology.webp", desc: "How opposite zodiac axes mirror each other in love and growth." },
        { slug: "sagittarius-compatibility.html", title: "Sagittarius Compatibility Guide", badge: "Guide", type: "img", src: "sagittarius-compatibility.webp", desc: "Best zodiac matches and relationship dynamics for Sagittarius." },
        { slug: "temperance-and-the-archer.html", title: "Temperance & the Archer in Tarot", badge: "Guide", type: "img", src: "temperance-and-the-archer.webp", desc: "How Major Arcana Temperance reflects Sagittarius energy in Tarot." },
        { slug: "sagittarius-season-guide.html", title: "Sagittarius Season Guide", badge: "Guide", type: "img", src: "sagittarius-season-guide.webp", desc: "Dates, themes, and grounded meaning of Sagittarius season." },
        { slug: "how-to-use-sagittarius-season.html", title: "How to Use Sagittarius Season", badge: "Guide", type: "img", src: "how-to-use-sagittarius-season.webp", desc: "5 practical ways to channel Sagittarius season before the New Year." },
        { slug: "sagittarius-personality-decoded.html", title: "Sagittarius Personality Decoded", badge: "Guide", type: "img", src: "sagittarius-personality-decoded.webp", desc: "Inside Sagittarius psychology: truth-telling, humor, and shadow traps." },
        { slug: "mutable-fire-ninth-house-sagittarius.html", title: "Mutable Fire & Ninth House Philosophy", badge: "Guide", type: "img", src: "mutable-fire-ninth-house-sagittarius.webp", desc: "A practical guide to Sagittarius season, rising sign houses, and lunar intentions." },
        { slug: "cardinal-water-fourth-house-cancer.html", title: "Cardinal Water & Fourth House Home", badge: "Guide", type: "img", src: "cardinal-water-fourth-house-cancer.webp", desc: "Cancer’s Moon rulership, Fourth House roots, and grounded lunar rituals." },
        { slug: "cardinal-earth-winter-solstice-capricorn.html", title: "Cardinal Earth & Winter Solstice 2026", badge: "Guide", type: "img", src: "cardinal-earth-winter-solstice-capricorn.webp", desc: "Capricorn’s Saturn rulership, Winter Solstice 2026 reset, and core traits." },
        { slug: "eclipse-season-explained.html", title: "Eclipse Season Explained", badge: "Guide", type: "img", src: "eclipse-season-explained.webp", desc: "Why solar and lunar eclipses arrive in pairs and feel like plot twists." },
        { slug: "mercury-retrograde-survival-guide.html", title: "Mercury Retrograde Survival Protocol", badge: "Guide", type: "img", src: "mercury-retrograde-survival-guide.webp", desc: "Mythbusting Mercury retrograde with practical dos, don’ts, and hidden opportunities." },
        { slug: "venus-retrograde-guide.html", title: "Venus Retrograde Guide", badge: "Guide", type: "img", src: "venus-retrograde-guide.webp", desc: "Why old lovers, forgotten dreams, and self-worth resurface for review." },
        { slug: "new-moon-vs-full-moon-rituals.html", title: "New Moon vs. Full Moon Rituals", badge: "Guide", type: "img", src: "new-moon-vs-full-moon-rituals.webp", desc: "Grounded lunar practices for setting intentions, auditing progress, and release." },
        { slug: "how-tarot-actually-works.html", title: "How Tarot Actually Works", badge: "Guide", type: "img", src: "how-tarot-actually-works.webp", desc: "Major and Minor Arcana, the four suits, and grounded reflection without clichés." },
        { slug: "how-to-keep-a-modern-grimoire.html", title: "How to Keep a Modern Grimoire", badge: "Guide", type: "img", src: "how-to-keep-a-modern-grimoire.webp", desc: "Journaling transits, Tarot pulls, and personal patterns without the fluff." },
        { slug: "name-numerology-explained.html", title: "Name Numerology Explained", badge: "Guide", type: "img", src: "name-numerology-explained.webp", desc: "Pythagorean letters, Expression, Soul Urge, and Personality numbers decoded." },
        { slug: "scrying-seers-sphere-guide.html", title: "Scrying & The Seer’s Sphere", badge: "Guide", type: "img", src: "scrying-seers-sphere-guide.webp", desc: "What crystal balls and scrying symbolize for stillness and intuitive focus." },
        { slug: "four-elements-astrology-tarot.html", title: "Four Elements in Astrology & Tarot", badge: "Guide", type: "img", src: "four-elements-astrology-tarot.webp", desc: "Balancing Fire (Wands), Earth (Pentacles), Air (Swords), and Water (Cups)." },
        { slug: "tarot-cards-for-money-bowl.html", title: "Best Tarot Cards for a Money Bowl", badge: "Guide", type: "img", src: "tarot-cards-for-money-bowl.webp", desc: "Top Pentacles & Major Arcana for abundance, safe setup tips, and cards to avoid." },
        { slug: "money-blockage-tarot-spread.html", title: "Money Blockage Tarot Spread", badge: "Guide", type: "img", src: "money-blockage-tarot-spread.webp", desc: "A 5-card diagnostic reading to spot hidden financial blocks by Tarot suit." },
        { slug: "jupiter-transit-2nd-house-leo.html", title: "Jupiter Transit 2nd House in Leo (2026–2027)", badge: "Guide", type: "img", src: "jupiter-transit-2nd-house-leo.webp", desc: "Money growth, the Dec 2026–Apr 2027 retrograde audit, and Rising sign impacts." },
        { slug: "saturn-transit-2nd-house-aries.html", title: "Saturn Transit 2nd House in Aries (2026–2028)", badge: "Guide", type: "img", src: "saturn-transit-2nd-house-aries.webp", desc: "Surviving the 2026–2028 financial squeeze, key dates, and building durable wealth." },
        { slug: "pluto-in-aquarius-money.html", title: "Pluto in Aquarius & Money (2027)", badge: "Guide", type: "img", src: "pluto-in-aquarius-money.webp", desc: "Generational wealth, the AI shift, and Pluto in the 2nd House for 2027." },
        { slug: "north-node-uranus-2nd-house-transit.html", title: "North Node & Uranus in 2nd House", badge: "Guide", type: "img", src: "north-node-uranus-2nd-house-transit.webp", desc: "Financial autonomy, sudden Uranus income shifts, and navigating 2nd House transits." },
        { slug: "part-of-fortune-in-2nd-house.html", title: "Part of Fortune in the 2nd House", badge: "Guide", type: "img", src: "part-of-fortune-in-2nd-house.webp", desc: "The hidden Hellenistic wealth indicator in your birth chart decoded by sign and element." },
        { slug: "does-saturn-in-2nd-house-give-wealth.html", title: "Does Saturn in the 2nd House Give Wealth?", badge: "Guide", type: "img", src: "does-saturn-in-2nd-house-give-wealth.webp", desc: "The grounded truth about natal Saturn in the 2nd House, self-worth, and lasting wealth." },
        { slug: "2027-transits-astrology.html", title: "2027 Transits Astrology Calendar", badge: "Guide", type: "img", src: "2027-transits-astrology.webp", desc: "Every major 2027 transit, eclipse, retrograde, and sign ingress in one grounded calendar." },
        { slug: "eclipses-2027-astrology-dates.html", title: "Eclipses 2027: Dates & Meanings", badge: "Guide", type: "img", src: "eclipses-2027-astrology-dates.webp", desc: "Every solar and lunar eclipse in 2027 with exact dates, zodiac signs, and grounded guidance." },
        { slug: "mercury-retrograde-2027-dates.html", title: "Mercury Retrograde 2027 Dates", badge: "Guide", type: "img", src: "mercury-retrograde-2027-dates.webp", desc: "Exact 2027 Mercury retrograde calendar, shadow periods, signs affected, and grounded tips." },
        { slug: "mars-retrograde-2027-shadow-period.html", title: "Mars Retrograde 2027 Shadow Period", badge: "Guide", type: "img", src: "mars-retrograde-2027-shadow-period.webp", desc: "Exact dates, degrees, and sign-by-sign meaning of the 2027 Mars retrograde shadow period." },
        { slug: "venus-retrograde-2027-dates.html", title: "Venus Retrograde 2027 Dates", badge: "Guide", type: "img", src: "venus-retrograde-2027-dates.webp", desc: "Why Venus stays direct all year in 2027, key love & money dates, and what comes next." },
        { slug: "full-moon-calendar-2027.html", title: "Full Moon Calendar 2027", badge: "Guide", type: "img", src: "full-moon-calendar-2027.webp", desc: "All 12 full moons of 2027 with peak times, zodiac signs, eclipses, and monthly prompts." },
        { slug: "saturn-retrograde-2027.html", title: "Saturn Retrograde 2027 Audit", badge: "Guide", type: "img", src: "saturn-retrograde-2027.webp", desc: "Exact 2027 Saturn retrograde dates and a practical career, boundaries, and money audit." },
        { slug: "saturn-transit-8th-house-aries.html", title: "Saturn in 8th House Aries (2026–2028)", badge: "Guide", type: "img", src: "saturn-transit-8th-house-aries.webp", desc: "A practical debt and shared-finances detox guide for Saturn in the 8th house in Aries." },
        { slug: "venus-square-saturn-money.html", title: "Venus Square Saturn & Money", badge: "Guide", type: "img", src: "venus-square-saturn-money.webp", desc: "Overcoming scarcity mindset, undercharging, and money hesitation with Venus square Saturn." },
        { slug: "full-moon-money-ritual.html", title: "Full Moon Money Ritual", badge: "Guide", type: "img", src: "full-moon-money-ritual.webp", desc: "A grounded Full Moon money ritual for releasing financial clutter and building steady habits." },
        { slug: "2027-horoscope-predictions.html", title: "2027 Horoscope Predictions (All 12 Signs)", badge: "2027 Hub", type: "img", src: "2027-horoscope-predictions.webp", desc: "Complete 2027 zodiac hub: major transit dates, Sun/Moon/Rising guidance, and all 12 sign forecasts." },
        { slug: "2027-horoscope-aries.html", title: "2027 Horoscope Aries", badge: "2027", type: "img", src: "aries-2027-horoscope.webp", desc: "Earned autonomy, bold Venus-direct romance, Saturn in Aries pacing, and key 2027 dates." },
        { slug: "2027-horoscope-taurus.html", title: "2027 Horoscope Taurus", badge: "2027", type: "img", src: "taurus-2027-horoscope.webp", desc: "Home and career pivots, clearer Venus-direct love, September focus, and steady reinvention." },
        { slug: "2027-horoscope-gemini.html", title: "2027 Horoscope Gemini", badge: "2027", type: "img", src: "gemini-2027-horoscope.webp", desc: "Editing plans across Mercury retrogrades, sharper communication, love & money timing." },
        { slug: "2027-horoscope-cancer.html", title: "2027 Horoscope for Cancer", badge: "2027", type: "img", src: "cancer-2027-horoscope.webp", desc: "Earned income growth, steadier love without Venus retrograde, and sharper career authority." },
        { slug: "2027-horoscope-leo.html", title: "2027 Horoscope Leo", badge: "2027", type: "img", src: "leo-2027-horoscope.webp", desc: "Personal reinvention, love & career clarity, and your August 2 total solar eclipse year." },
        { slug: "2027-horoscope-virgo.html", title: "2027 Horoscope Virgo", badge: "2027", type: "img", src: "virgo-2027-horoscope.webp", desc: "Clearing the deck in spring before Jupiter enters Virgo on July 26 for a 12-year reset." },
        { slug: "2027-horoscope-libra.html", title: "2027 Horoscope Libra", badge: "2027", type: "img", src: "libra-2027-horoscope.webp", desc: "Cleaner relationship boundaries, direct Venus love momentum, and fair financial exchanges." },
        { slug: "2027-horoscope-scorpio.html", title: "2027 Horoscope Scorpio", badge: "2027", type: "img", src: "scorpio-2027-horoscope.webp", desc: "Mars retrograde strategy, major career turning points, clearer love, and key 2027 dates." },
        { slug: "2027-horoscope-sagittarius.html", title: "2027 Horoscope Sagittarius", badge: "2027", type: "img", src: "sagittarius-2027-horoscope.webp", desc: "Turning big Leo-season horizons into tangible career momentum once Jupiter enters Virgo." },
        { slug: "2027-horoscope-capricorn.html", title: "2027 Horoscope Capricorn", badge: "2027", type: "img", src: "capricorn-2027-horoscope.webp", desc: "Shared finance resets, grounded ambition, January & November career focus, and leverage." },
        { slug: "2027-horoscope-aquarius.html", title: "2027 Horoscope Aquarius", badge: "2027", type: "img", src: "aquarius-2027-horoscope.webp", desc: "Personal reinvention across twin Aquarius eclipses (Feb 6 & Aug 17) and clearer love." },
        { slug: "2027-horoscope-pisces.html", title: "2027 Horoscope Pisces", badge: "2027", type: "img", src: "pisces-2027-horoscope.webp", desc: "Pricing your worth under Saturn in Aries, clearer love, and stepping onto sturdy ground." }
    ];

    const currentPath = window.location.pathname.split("/").pop() || "index.html";
    const availableArticles = allArticles.filter(item => item.slug !== currentPath);
    let pathHash = 0;
    for (let i = 0; i < currentPath.length; i++) {
        pathHash = ((pathHash << 5) - pathHash + currentPath.charCodeAt(i)) | 0;
    }
    const startIdx = Math.abs(pathHash) % availableArticles.length;
    const rotated = [
        ...availableArticles.slice(startIdx),
        ...availableArticles.slice(0, startIdx)
    ];
    const selectedArticles = rotated.slice(0, 9);

    const rootPrefix = typeof getRootPrefix === "function" ? getRootPrefix() : "";

    function resolveArticleHref(slug) {
        if (slug === "intro-astrology-guide.html") {
            return rootPrefix + "pages/" + slug;
        }
        const planets = ["sun.html", "moon.html", "mercury.html", "venus.html", "mars.html", "jupiter.html", "saturn.html", "uranus.html", "neptune.html", "pluto.html"];
        const elements = ["fire.html", "earth.html", "air.html", "water.html"];
        const guides = [
            "big-three.html", "astrological-houses.html", "retrograde-planets.html", "saturn-return.html", "lunar-nodes.html", "tarot-spreads.html",
            "venus-mars-chemistry.html", "synastry-vs-composite-charts.html", "zodiac-dating-flags.html", "karmic-relationships.html", "sister-signs-astrology.html",
            "sagittarius-compatibility.html", "temperance-and-the-archer.html", "sagittarius-season-guide.html", "how-to-use-sagittarius-season.html", "sagittarius-personality-decoded.html",
            "mutable-fire-ninth-house-sagittarius.html", "cardinal-water-fourth-house-cancer.html", "cardinal-earth-winter-solstice-capricorn.html",
            "eclipse-season-explained.html", "mercury-retrograde-survival-guide.html", "venus-retrograde-guide.html",
            "new-moon-vs-full-moon-rituals.html", "how-tarot-actually-works.html", "how-to-keep-a-modern-grimoire.html",
            "name-numerology-explained.html", "scrying-seers-sphere-guide.html", "four-elements-astrology-tarot.html",
            "tarot-cards-for-money-bowl.html", "money-blockage-tarot-spread.html", "jupiter-transit-2nd-house-leo.html",
            "saturn-transit-2nd-house-aries.html", "pluto-in-aquarius-money.html", "north-node-uranus-2nd-house-transit.html",
            "part-of-fortune-in-2nd-house.html", "does-saturn-in-2nd-house-give-wealth.html",
            "2027-transits-astrology.html", "eclipses-2027-astrology-dates.html", "mercury-retrograde-2027-dates.html",
            "mars-retrograde-2027-shadow-period.html", "venus-retrograde-2027-dates.html", "full-moon-calendar-2027.html",
            "saturn-retrograde-2027.html", "saturn-transit-8th-house-aries.html", "venus-square-saturn-money.html",
            "full-moon-money-ritual.html",
            "2027-horoscope-predictions.html", "2027-horoscope-aries.html", "2027-horoscope-taurus.html",
            "2027-horoscope-gemini.html", "2027-horoscope-cancer.html", "2027-horoscope-leo.html",
            "2027-horoscope-virgo.html", "2027-horoscope-libra.html", "2027-horoscope-scorpio.html",
            "2027-horoscope-sagittarius.html", "2027-horoscope-capricorn.html", "2027-horoscope-aquarius.html",
            "2027-horoscope-pisces.html"
        ];
        let folder = "zodiac/";
        if (planets.includes(slug)) folder = "planets/";
        else if (elements.includes(slug)) folder = "elements/";
        else if (guides.includes(slug)) folder = "guides/";
        return rootPrefix + "articles/" + folder + slug;
    }

    function createCardElement(item) {
        const card = document.createElement("article");
        card.className = "insight-card article-card";

        let mediaBoxHtml = "";

        if (item.type === "zodiac" && typeof zodiacData !== "undefined" && zodiacData[item.sign]) {
            card.setAttribute("data-zodiac", item.sign);
            mediaBoxHtml = `
                <div class="insight-img-box svg-box">
                    <div class="zodiac-svg-wrapper">${zodiacData[item.sign].svgIcon}</div>
                    <span class="insight-badge">${item.badge}</span>
                </div>
            `;
        } else {
            mediaBoxHtml = `
                <div class="insight-img-box">
                    <img src="${rootPrefix}image/${item.src}" alt="${escapeHtml(item.title)}" loading="lazy">
                    <span class="insight-badge">${item.badge}</span>
                </div>
            `;
        }

        card.innerHTML = `
            <a href="${resolveArticleHref(item.slug)}">
                ${mediaBoxHtml}
                <div class="insight-body">
                    <h3>${item.title}</h3>
                    <p>${item.desc}</p>
                    <div class="insight-footer">
                        <span>Read Guide</span>
                        <span class="read-more">&rarr;</span>
                    </div>
                </div>
            </a>
        `;
        return card;
    }

    // Створюємо зациклений потрійний масив (9 + 9 + 9 = 27 карток)
    const infiniteSequence = [...selectedArticles, ...selectedArticles, ...selectedArticles];
    
    relatedContainer.innerHTML = "";
    infiniteSequence.forEach(item => {
        relatedContainer.appendChild(createCardElement(item));
    });

    // Динамічні змінні розмірів
    let oneSetWidth = 0;
    let singleCardWidth = 0;

    // Розрахунок точних розмірів прямо з DOM
    function updateMetrics() {
        const cards = relatedContainer.querySelectorAll('.article-card');
        if (cards.length < 27) return;

        // Точний крок однієї картки (ширина + реальний CSS gap)
        singleCardWidth = cards[1].offsetLeft - cards[0].offsetLeft;
        
        // Точна ширина 1 повноцінного набору з 9 карток
        oneSetWidth = cards[selectedArticles.length].offsetLeft - cards[0].offsetLeft;
    }

    // Допоміжна функція миттєвого перескоку
    function jumpTo(x) {
        const prevBehavior = relatedContainer.style.scrollBehavior;
        relatedContainer.style.scrollBehavior = "auto";
        relatedContainer.scrollLeft = x;
        void relatedContainer.offsetHeight; // форсуємо reflow
        relatedContainer.style.scrollBehavior = prevBehavior || "";
    }

    // Початковий розрахунок і стартова позиція у 2-му блоці
    requestAnimationFrame(() => {
        updateMetrics();
        if (oneSetWidth > 0) {
            jumpTo(oneSetWidth);
        }
    });

    // Оновлюємо розрахунки при зміні розміру екрана або орієнтації
    window.addEventListener("resize", updateMetrics);

    // Безшовна корекція позиції під час скролу
    let ticking = false;
    relatedContainer.addEventListener("scroll", () => {
        if (ticking || oneSetWidth === 0) return;
        ticking = true;
        
        requestAnimationFrame(() => {
            const sl = relatedContainer.scrollLeft;

            // Перескок з 3-го на 2-й блок
            if (sl >= oneSetWidth * 2) {
                jumpTo(sl - oneSetWidth);
            }
            // Перескок з 1-го на 2-й блок
            else if (sl <= oneSetWidth * 0.5) {
                jumpTo(sl + oneSetWidth);
            }

            ticking = false;
        });
    }, { passive: true });

    // Кнопки-стрілочки з динамічним кроком
    const leftBtn = document.getElementById("scrollLeftBtn");
    const rightBtn = document.getElementById("scrollRightBtn");

    if (leftBtn && rightBtn) {
        leftBtn.addEventListener("click", () => {
            const step = singleCardWidth || 330;
            relatedContainer.scrollBy({ left: -step, behavior: "smooth" });
        });

        rightBtn.addEventListener("click", () => {
            const step = singleCardWidth || 330;
            relatedContainer.scrollBy({ left: step, behavior: "smooth" });
        });
    }
});


// ==========================================
// PWA SERVICE WORKER REGISTRATION
// ==========================================
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
        const swPath = (typeof getRootPrefix === 'function' ? getRootPrefix() : '') + 'sw.js';
        navigator.serviceWorker.register(swPath).catch(() => {});
    });
}
