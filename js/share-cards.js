// ==========================================
// ASTRO INSIGHT — VISUAL SHARE CARD GENERATOR
// Renders branded 1080x1350 PNG cards via HTML5 Canvas
// ==========================================

(function () {
    function wrapLines(ctx, text, maxWidth, maxLines = 8) {
        const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
        const lines = [];
        let current = '';
        for (const word of words) {
            const test = current ? `${current} ${word}` : word;
            if (ctx.measureText(test).width > maxWidth && current) {
                lines.push(current);
                current = word;
                if (lines.length >= maxLines - 1) break;
            } else {
                current = test;
            }
        }
        if (current) lines.push(current);
        if (lines.length === maxLines && words.length > lines.join(' ').split(' ').length) {
            lines[maxLines - 1] = lines[maxLines - 1].replace(/[.,;:\s]*$/, '') + '…';
        }
        return lines;
    }

    function drawStarfieldCardBase(ctx, W, H, accentColor) {
        const grad = ctx.createRadialGradient(W * 0.5, H * 0.35, 80, W * 0.5, H * 0.5, H * 0.85);
        grad.addColorStop(0, '#131d36');
        grad.addColorStop(0.55, '#0a0f1d');
        grad.addColorStop(1, '#05070a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Subtle accent nebula glow
        ctx.save();
        const glow = ctx.createRadialGradient(W * 0.5, H * 0.34, 20, W * 0.5, H * 0.34, 460);
        glow.addColorStop(0, accentColor + '33');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();

        // Deterministic starfield
        let seed = 4219;
        const rand = () => {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        };
        for (let i = 0; i < 110; i++) {
            const x = rand() * W;
            const y = rand() * H;
            const r = rand() * 1.9 + 0.5;
            const a = rand() * 0.55 + 0.15;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = i % 7 === 0 ? `rgba(212, 175, 55, ${a})` : `rgba(248, 250, 252, ${a})`;
            ctx.fill();
        }

        // Elegant double gold border
        ctx.strokeStyle = accentColor;
        ctx.globalAlpha = 0.55;
        ctx.lineWidth = 3;
        ctx.strokeRect(42, 42, W - 84, H - 84);
        ctx.globalAlpha = 0.22;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(58, 58, W - 116, H - 116);
        ctx.globalAlpha = 1;

        // Top brand header
        ctx.fillStyle = '#d4af37';
        ctx.font = 'bold 30px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('✦   A S T R O   I N S I G H T   ✦', W / 2, 122);

        // Bottom domain footer
        ctx.fillStyle = 'rgba(212, 175, 55, 0.85)';
        ctx.font = '26px "Playfair Display", Georgia, serif';
        ctx.fillText('astroinsight.space', W / 2, H - 84);
    }

    let isDeliveringCard = false;

    async function deliverCanvasCard(canvas, filename, shareTitle, shareText, shareUrl, btnEl) {
        if (isDeliveringCard || (btnEl && btnEl.disabled)) return;
        isDeliveringCard = true;
        const origText = btnEl ? btnEl.textContent : '';
        if (btnEl) {
            btnEl.disabled = true;
            btnEl.textContent = 'Generating Card...';
        }

        try {
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            if (!blob) throw new Error('Canvas export failed');

            const file = new File([blob], filename, { type: 'image/png' });

            if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
                try {
                    await navigator.share({
                        title: shareTitle,
                        text: shareText,
                        url: shareUrl,
                        files: [file]
                    });
                    if (btnEl) btnEl.textContent = 'Shared ✦';
                    setTimeout(() => { if (btnEl) btnEl.textContent = origText; }, 2200);
                    return;
                } catch (err) {
                    if (err && err.name === 'AbortError') {
                        if (btnEl) btnEl.textContent = origText;
                        return;
                    }
                }
            }

            // Fallback: Download PNG + copy link to clipboard
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 4000);

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(`${shareText} ${shareUrl}`).catch(() => {});
            }

            if (btnEl) {
                btnEl.textContent = 'Card Saved & Link Copied ✦';
                setTimeout(() => { btnEl.textContent = origText; }, 2600);
            }
        } catch (err) {
            console.error('Share card error:', err);
            if (btnEl) {
                btnEl.textContent = 'Share Failed';
                setTimeout(() => { btnEl.textContent = origText; }, 2000);
            }
        } finally {
            isDeliveringCard = false;
            if (btnEl) btnEl.disabled = false;
        }
    }

    window.generateHoroscopeShareCard = function (btnEl) {
        const sign = (typeof currentSignCache !== 'undefined' && currentSignCache.sign)
            || safeStorageGet(localStorage, 'selectedSign')
            || 'Aries';
        const zData = (typeof zodiacData !== 'undefined' && zodiacData[sign]) || { aura: '#d4af37', planet: '', element: '', luckyNumbers: '' };
        const readingEl = document.getElementById('fortuneTextInsight');
        const reading = readingEl ? readingEl.innerText.trim() : '';

        const W = 1080, H = 1350;
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const ctx = canvas.getContext('2d');
        const accent = zData.aura || '#d4af37';

        drawStarfieldCardBase(ctx, W, H, accent);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'italic 28px "Playfair Display", Georgia, serif';
        ctx.fillText('DAILY CELESTIAL READING', W / 2, 220);

        ctx.fillStyle = accent;
        ctx.font = 'bold 88px "Playfair Display", Georgia, serif';
        ctx.fillText(sign.toUpperCase(), W / 2, 330);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '28px "Playfair Display", Georgia, serif';
        ctx.fillText(`Planet: ${zData.planet || '—'}   •   Element: ${zData.element || '—'}`, W / 2, 395);

        // Divider line
        ctx.strokeStyle = accent;
        ctx.globalAlpha = 0.5;
        ctx.beginPath(); ctx.moveTo(220, 440); ctx.lineTo(W - 220, 440); ctx.stroke();
        ctx.globalAlpha = 1;

        // Reading body
        ctx.fillStyle = '#f8fafc';
        ctx.font = '34px "Playfair Display", Georgia, serif';
        const lines = wrapLines(ctx, reading || 'Align with the cosmos and trust the path unfolding before you.', W - 200, 10);
        let y = 520;
        for (const line of lines) {
            ctx.fillText(line, W / 2, y);
            y += 54;
        }

        // Lucky numbers badge
        if (zData.luckyNumbers) {
            ctx.fillStyle = 'rgba(212, 175, 55, 0.14)';
            ctx.fillRect(220, H - 255, W - 440, 82);
            ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
            ctx.strokeRect(220, H - 255, W - 440, 82);
            ctx.fillStyle = '#d4af37';
            ctx.font = 'bold 28px "Playfair Display", Georgia, serif';
            ctx.fillText(`Lucky Numbers: ${zData.luckyNumbers}`, W / 2, H - 204);
        }

        const shareUrl = `${window.location.origin}${window.location.pathname}?sign=${encodeURIComponent(sign)}`;
        deliverCanvasCard(
            canvas,
            `astro-insight-${sign.toLowerCase()}-reading.png`,
            `My ${sign} Daily Reading | Astro Insight`,
            `✨ My ${sign} Celestial Reading on Astro Insight:`,
            shareUrl,
            btnEl
        );
    };

    window.generateSynastryShareCard = function (btnEl) {
        const syn = window.__lastSynastryResult;
        if (!syn) return;

        const W = 1080, H = 1350;
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const ctx = canvas.getContext('2d');
        const accent = '#d4af37';

        drawStarfieldCardBase(ctx, W, H, accent);

        ctx.textAlign = 'center';
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'italic 28px "Playfair Display", Georgia, serif';
        ctx.fillText('MULTI-PLANETARY NATAL SYNASTRY', W / 2, 215);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 64px "Playfair Display", Georgia, serif';
        ctx.fillText(`${syn.sign1}  ⚡  ${syn.sign2}`, W / 2, 315);

        // Score Circle
        ctx.beginPath();
        ctx.arc(W / 2, 505, 130, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(212, 175, 55, 0.12)';
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#d4af37';
        ctx.stroke();

        ctx.fillStyle = '#d4af37';
        ctx.font = 'bold 92px "Playfair Display", Georgia, serif';
        ctx.fillText(`${syn.score}%`, W / 2, 536);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 42px "Playfair Display", Georgia, serif';
        ctx.fillText(syn.title || 'Cosmic Resonance', W / 2, 715);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'italic 30px "Playfair Display", Georgia, serif';
        const vLines = wrapLines(ctx, syn.verdict || '', W - 200, 4);
        let y = 785;
        for (const l of vLines) {
            ctx.fillText(l, W / 2, y);
            y += 46;
        }

        // Placements box
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.fillRect(110, 990, W - 220, 175);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
        ctx.lineWidth = 2;
        ctx.strokeRect(110, 990, W - 220, 175);

        ctx.fillStyle = '#d4af37';
        ctx.font = 'bold 26px "Playfair Display", Georgia, serif';
        ctx.fillText('CALCULATED NATAL PLACEMENTS', W / 2, 1038);

        ctx.fillStyle = '#e2e8f0';
        ctx.font = '25px "Playfair Display", Georgia, serif';
        ctx.fillText(`${syn.sign1}: Moon ${syn.p1.moon} · Venus ${syn.p1.venus} · Mars ${syn.p1.mars}`, W / 2, 1090);
        ctx.fillText(`${syn.sign2}: Moon ${syn.p2.moon} · Venus ${syn.p2.venus} · Mars ${syn.p2.mars}`, W / 2, 1134);

        const shareUrl = `${window.location.origin}${window.location.pathname}?synastry=${encodeURIComponent(syn.sign1)},${encodeURIComponent(syn.sign2)}`;
        deliverCanvasCard(
            canvas,
            `astro-insight-synastry-${syn.sign1.toLowerCase()}-${syn.sign2.toLowerCase()}.png`,
            `${syn.sign1} + ${syn.sign2} Synastry: ${syn.score}% | Astro Insight`,
            `⚡ Our ${syn.sign1} & ${syn.sign2} Natal Synastry score is ${syn.score}% (${syn.title})! Test yours:`,
            shareUrl,
            btnEl
        );
    };

    window.generateTarotShareCard = function (btnEl) {
        const tarot = window.__lastTarotResult;
        if (!tarot || !tarot.spread) return;

        const W = 1080, H = 1350;
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const ctx = canvas.getContext('2d');

        drawStarfieldCardBase(ctx, W, H, '#c084fc');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'italic 28px "Playfair Display", Georgia, serif';
        ctx.fillText('THE ARCANA 3-CARD SPREAD', W / 2, 215);

        const cards = [
            { label: 'PAST', name: tarot.spread.past.name, type: tarot.spread.past.type },
            { label: 'PRESENT', name: tarot.spread.present.name, type: tarot.spread.present.type },
            { label: 'FUTURE', name: tarot.spread.future.name, type: tarot.spread.future.type }
        ];

        const cardW = 280, cardH = 380, gap = 36;
        const startX = (W - (cardW * 3 + gap * 2)) / 2;
        const cardY = 275;

        cards.forEach((c, idx) => {
            const x = startX + idx * (cardW + gap);
            ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
            ctx.fillRect(x, cardY, cardW, cardH);
            ctx.strokeStyle = '#d4af37';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(x, cardY, cardW, cardH);

            ctx.fillStyle = '#c084fc';
            ctx.font = 'bold 24px "Playfair Display", Georgia, serif';
            ctx.fillText(c.label, x + cardW / 2, cardY + 58);

            ctx.fillStyle = '#d4af37';
            ctx.font = '44px serif';
            ctx.fillText('✧', x + cardW / 2, cardY + 132);

            ctx.fillStyle = '#f8fafc';
            ctx.font = 'bold 30px "Playfair Display", Georgia, serif';
            const nLines = wrapLines(ctx, c.name, cardW - 36, 3);
            let ny = cardY + 210;
            for (const nl of nLines) {
                ctx.fillText(nl, x + cardW / 2, ny);
                ny += 40;
            }

            ctx.fillStyle = '#94a3b8';
            ctx.font = 'italic 20px "Playfair Display", Georgia, serif';
            ctx.fillText(c.type.replace('Minor Arcana - ', ''), x + cardW / 2, cardY + cardH - 36);
        });

        ctx.fillStyle = '#f8fafc';
        ctx.font = '30px "Playfair Display", Georgia, serif';
        const summaryLines = wrapLines(ctx, tarot.reading || '', W - 180, 9);
        let y = 745;
        for (const l of summaryLines) {
            ctx.fillText(l, W / 2, y);
            y += 46;
        }

        const shareUrl = `${window.location.origin}${window.location.pathname}#tarot`;
        deliverCanvasCard(
            canvas,
            'astro-insight-tarot-spread.png',
            'My 3-Card Tarot Spread | Astro Insight',
            `🔮 My Arcana Spread: ${cards.map(c => c.name).join(' • ')}. Draw yours:`,
            shareUrl,
            btnEl
        );
    };

    window.generateArchetypeShareCard = function (archetype, btnEl) {
        if (!archetype) return;
        const W = 1080, H = 1350;
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const ctx = canvas.getContext('2d');

        drawStarfieldCardBase(ctx, W, H, archetype.color || '#d4af37');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'italic 28px "Playfair Display", Georgia, serif';
        ctx.fillText('MY MAJOR ARCANA ARCHETYPE', W / 2, 225);

        ctx.fillStyle = archetype.color || '#d4af37';
        ctx.font = '110px serif';
        ctx.fillText(archetype.symbol || '✦', W / 2, 375);

        ctx.fillStyle = archetype.color || '#d4af37';
        ctx.font = 'bold 68px "Playfair Display", Georgia, serif';
        ctx.fillText(archetype.title.toUpperCase(), W / 2, 485);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'italic 32px "Playfair Display", Georgia, serif';
        ctx.fillText(`"${archetype.tagline}"`, W / 2, 550);

        ctx.fillStyle = '#f8fafc';
        ctx.font = '32px "Playfair Display", Georgia, serif';
        const dLines = wrapLines(ctx, archetype.description, W - 200, 8);
        let y = 655;
        for (const l of dLines) {
            ctx.fillText(l, W / 2, y);
            y += 50;
        }

        ctx.fillStyle = 'rgba(212, 175, 55, 0.14)';
        ctx.fillRect(140, H - 265, W - 280, 90);
        ctx.strokeStyle = archetype.color || '#d4af37';
        ctx.strokeRect(140, H - 265, W - 280, 90);
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 26px "Playfair Display", Georgia, serif';
        ctx.fillText(`Traits: ${archetype.traits}`, W / 2, H - 210);

        const shareUrl = `${window.location.origin}${window.location.pathname}`;
        deliverCanvasCard(
            canvas,
            `astro-insight-archetype-${archetype.key}.png`,
            `I got ${archetype.title}! | Astro Insight`,
            `✨ My Major Arcana archetype is ${archetype.title} (${archetype.tagline}). Find yours:`,
            shareUrl,
            btnEl
        );
    };
})();
