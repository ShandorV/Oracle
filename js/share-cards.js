// ==========================================
// ASTRO INSIGHT — VISUAL SHARE CARD GENERATOR
// Renders branded 1080x1350 PNG cards via HTML5 Canvas
// Editorial obsidian / paper / gold theme with compact complete-sentence summaries
// ==========================================

(function () {
    function cleanPlainText(text) {
        if (typeof stripMarkdownFormatting === 'function') {
            return stripMarkdownFormatting(text);
        }
        return String(text || '')
            .replace(/^[ \t]*#{1,6}[ \t]+/gm, '')
            .replace(/\*\*([^*\n]+?)\*\*/g, '$1')
            .replace(/__([^_\n]+?)__/g, '$1')
            .replace(/(^|[^*])\*([^\s*](?:[^*\n]*?[^\s*])?)\*(?!\*)/g, '$1$2')
            .replace(/\*\*/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // Exact word-wrapping with NO truncation bug
    function wrapExactLines(ctx, text, maxWidth) {
        const words = cleanPlainText(text).split(' ').filter(Boolean);
        if (!words.length) return [];
        const lines = [];
        let current = words[0];
        for (let i = 1; i < words.length; i++) {
            const test = `${current} ${words[i]}`;
            if (ctx.measureText(test).width > maxWidth) {
                lines.push(current);
                current = words[i];
            } else {
                current = test;
            }
        }
        if (current) lines.push(current);
        return lines;
    }

    // Split text into complete sentences
    function splitSentences(text) {
        const cleaned = cleanPlainText(text);
        if (!cleaned) return [];
        const matches = cleaned.match(/[^.!?]+(?:[.!?]+|$)/g);
        if (!matches) return [cleaned];
        return matches.map(s => s.trim()).filter(Boolean);
    }

    // Compact summary fitter: NEVER cuts a sentence in half!
    // Selects whole sentences that fit comfortably within maxLines (and optional maxSentences).
    function fitCompleteSummary(ctx, text, maxWidth, maxLines = 5, maxSentences = 3) {
        const sentences = splitSentences(text);
        if (!sentences.length) return [];

        let chosen = '';
        let count = 0;

        for (const s of sentences) {
            if (count >= maxSentences) break;
            const candidate = chosen ? `${chosen} ${s}` : s;
            const lines = wrapExactLines(ctx, candidate, maxWidth);
            if (lines.length <= maxLines) {
                chosen = candidate;
                count++;
            } else {
                break;
            }
        }

        // If even the first sentence alone exceeds maxLines, trim cleanly at a clause boundary
        if (!chosen) {
            const first = sentences[0];
            const clauses = first.split(/(?<=[,;—:])\s+/);
            let clauseFit = '';
            for (const clause of clauses) {
                const candidate = clauseFit ? `${clauseFit} ${clause}` : clause;
                const finalized = candidate.replace(/[,;—:\s]+$/, '') + '.';
                if (wrapExactLines(ctx, finalized, maxWidth).length <= maxLines) {
                    clauseFit = candidate;
                } else {
                    break;
                }
            }
            if (clauseFit) {
                chosen = clauseFit.replace(/[,;—:\s]+$/, '') + '.';
            } else {
                // Ultimate fallback: fit complete words within maxLines and end cleanly
                const words = first.split(' ');
                let acc = '';
                for (const w of words) {
                    const test = acc ? `${acc} ${w}` : w;
                    if (wrapExactLines(ctx, test + '.', maxWidth).length <= maxLines) {
                        acc = test;
                    } else {
                        break;
                    }
                }
                chosen = (acc || words[0]).replace(/[,;—:\s]+$/, '') + '.';
            }
        }

        return wrapExactLines(ctx, chosen, maxWidth);
    }

    // Extract clean headline + compact narrative summary from Tarot HTML/plain reading
    function extractTarotSummary(tarot) {
        let headline = '';
        let paragraphs = [];
        let synthesisPara = '';

        if (tarot.html && typeof DOMParser !== 'undefined') {
            const doc = new DOMParser().parseFromString(tarot.html, 'text/html');
            const headings = Array.from(doc.querySelectorAll('h1, h2, h3, h4'));
            for (const h of headings) {
                const hText = cleanPlainText(h.textContent);
                if (!hText) continue;
                if (!headline && hText.length <= 54 && !/^(past|present|future|card\s*\d|1\.|2\.|3\.)\b/i.test(hText)) {
                    headline = hText;
                }
                if (/\b(synthesis|summary|guidance|takeaway|message|overall|conclusion|advice)\b/i.test(hText)) {
                    let sib = h.nextElementSibling;
                    while (sib && sib.tagName !== 'P' && !/^H[1-4]$/.test(sib.tagName)) {
                        sib = sib.nextElementSibling;
                    }
                    if (sib && sib.tagName === 'P') {
                        const t = cleanPlainText(sib.textContent);
                        if (t.length > 20) synthesisPara = t;
                    }
                }
            }
            const pEls = Array.from(doc.querySelectorAll('p'));
            paragraphs = pEls
                .map(p => cleanPlainText(p.textContent))
                .filter(t => t.length > 20);
        }

        if (!paragraphs.length) {
            const fallback = cleanPlainText(tarot.reading || '');
            if (fallback) paragraphs = [fallback];
        }

        // Prefer explicit Synthesis/Guidance section if present;
        // otherwise synthesize opening + closing complete sentences for a punchy card summary.
        let summarySource = synthesisPara || paragraphs[0] || '';
        if (!synthesisPara && paragraphs.length >= 3) {
            const lastP = paragraphs[paragraphs.length - 1];
            const firstSentence = splitSentences(paragraphs[0])[0] || '';
            const lastSentence = splitSentences(lastP)[0] || '';
            if (lastSentence && lastSentence !== firstSentence) {
                summarySource = `${firstSentence} ${lastSentence}`;
            }
        } else if (!synthesisPara && paragraphs.length === 2) {
            summarySource = `${paragraphs[0]} ${paragraphs[1]}`;
        }

        return { headline, summarySource };
    }

    function drawEditorialCardBase(ctx, W, H, accentColor) {
        const gold = '#C9A227';
        const goldBright = '#E3C766';

        // Premium obsidian radial backdrop
        const grad = ctx.createRadialGradient(W * 0.5, H * 0.28, 60, W * 0.5, H * 0.5, H * 0.85);
        grad.addColorStop(0, '#1b1b1b');
        grad.addColorStop(0.55, '#121212');
        grad.addColorStop(1, '#0a0a0a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Subtle architectural grid lines
        ctx.save();
        ctx.strokeStyle = 'rgba(244, 243, 239, 0.03)';
        ctx.lineWidth = 1;
        for (let gx = 72; gx < W; gx += 72) {
            ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
        }
        for (let gy = 72; gy < H; gy += 72) {
            ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
        }
        ctx.restore();

        // Deterministic subtle white/gold stars
        let seed = 4219;
        const rand = () => {
            seed = (seed * 16807) % 2147483647;
            return (seed - 1) / 2147483646;
        };
        for (let i = 0; i < 95; i++) {
            const x = rand() * W;
            const y = rand() * H;
            const r = rand() * 1.7 + 0.5;
            const a = rand() * 0.5 + 0.14;
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fillStyle = i % 8 === 0 ? `rgba(227, 199, 102, ${a})` : `rgba(244, 243, 239, ${a})`;
            ctx.fill();
        }

        // Crisp editorial double border
        ctx.strokeStyle = gold;
        ctx.globalAlpha = 0.65;
        ctx.lineWidth = 2.5;
        ctx.strokeRect(42, 42, W - 84, H - 84);
        ctx.strokeStyle = 'rgba(244, 243, 239, 0.18)';
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1;
        ctx.strokeRect(58, 58, W - 116, H - 116);

        // Top accent bar
        ctx.fillStyle = accentColor || gold;
        ctx.fillRect(W / 2 - 44, 86, 88, 3);

        // Top brand header
        ctx.fillStyle = goldBright;
        ctx.font = 'bold 28px "Playfair Display", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('✦   A S T R O   I N S I G H T   ✦', W / 2, 134);

        // Bottom domain footer
        ctx.fillStyle = 'rgba(227, 199, 102, 0.85)';
        ctx.font = '24px "Playfair Display", Georgia, serif';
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

            // Always download the PNG directly so desktop & mobile users get the real image file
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
        const zData = (typeof zodiacData !== 'undefined' && zodiacData[sign]) || { aura: '#C9A227', planet: '', element: '', luckyNumbers: '' };
        const readingEl = document.getElementById('fortuneTextInsight');
        const reading = readingEl ? readingEl.innerText.trim() : '';

        const W = 1080, H = 1350;
        const canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        const ctx = canvas.getContext('2d');

        drawEditorialCardBase(ctx, W, H, '#C9A227');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#D92B3A';
        ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText('DAILY CELESTIAL SUMMARY', W / 2, 224);

        ctx.fillStyle = '#F4F3EF';
        ctx.font = 'bold 90px "Playfair Display", Georgia, serif';
        ctx.fillText(sign.toUpperCase(), W / 2, 336);

        ctx.fillStyle = '#a9a59b';
        ctx.font = '26px "Playfair Display", Georgia, serif';
        ctx.fillText(`Planet: ${zData.planet || '—'}   •   Element: ${zData.element || '—'}`, W / 2, 400);

        // Subtle gold divider
        ctx.strokeStyle = 'rgba(201, 162, 39, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(220, 448); ctx.lineTo(W - 220, 448); ctx.stroke();

        // Compact complete-sentence summary (max 6 lines, 2-3 complete sentences, vertically centered)
        ctx.fillStyle = '#F4F3EF';
        ctx.font = '35px "Playfair Display", Georgia, serif';
        const lines = fitCompleteSummary(
            ctx,
            reading || 'Align with the cosmos and trust the path unfolding before you.',
            W - 220,
            6,
            3
        );
        const lineHeight = 58;
        const zoneTop = 490;
        const zoneBottom = zData.luckyNumbers ? H - 290 : H - 180;
        const blockH = lines.length * lineHeight;
        let y = Math.round(zoneTop + (zoneBottom - zoneTop - blockH) / 2 + 34);

        for (const line of lines) {
            ctx.fillText(line, W / 2, y);
            y += lineHeight;
        }

        // Lucky numbers badge
        if (zData.luckyNumbers) {
            ctx.fillStyle = '#171717';
            ctx.fillRect(210, H - 256, W - 420, 84);
            ctx.strokeStyle = 'rgba(201, 162, 39, 0.55)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(210, H - 256, W - 420, 84);
            ctx.fillStyle = '#E3C766';
            ctx.font = 'bold 27px "Playfair Display", Georgia, serif';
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

        drawEditorialCardBase(ctx, W, H, '#D92B3A');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#D92B3A';
        ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText('MULTI-PLANETARY NATAL SYNASTRY', W / 2, 220);

        ctx.fillStyle = '#F4F3EF';
        ctx.font = 'bold 64px "Playfair Display", Georgia, serif';
        ctx.fillText(`${syn.sign1}  ⚡  ${syn.sign2}`, W / 2, 316);

        // Score Circle
        ctx.beginPath();
        ctx.arc(W / 2, 496, 124, 0, Math.PI * 2);
        ctx.fillStyle = '#171717';
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#C9A227';
        ctx.stroke();

        ctx.fillStyle = '#E3C766';
        ctx.font = 'bold 88px "Playfair Display", Georgia, serif';
        ctx.fillText(`${syn.score}%`, W / 2, 526);

        ctx.fillStyle = '#F4F3EF';
        ctx.font = 'bold 42px "Playfair Display", Georgia, serif';
        ctx.fillText(cleanPlainText(syn.title || 'Cosmic Resonance'), W / 2, 696);

        // Compact complete-sentence verdict
        ctx.fillStyle = '#d8d4c9';
        ctx.font = 'italic 30px "Playfair Display", Georgia, serif';
        const vLines = fitCompleteSummary(ctx, syn.verdict || '', W - 210, 4, 2);
        const vLineH = 46;
        const vZoneTop = 735;
        const vZoneBottom = 965;
        const vBlockH = vLines.length * vLineH;
        let y = Math.round(vZoneTop + (vZoneBottom - vZoneTop - vBlockH) / 2 + 28);
        for (const l of vLines) {
            ctx.fillText(l, W / 2, y);
            y += vLineH;
        }

        // Placements box (editorial obsidian)
        ctx.fillStyle = '#171717';
        ctx.fillRect(110, 990, W - 220, 174);
        ctx.strokeStyle = 'rgba(201, 162, 39, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(110, 990, W - 220, 174);

        ctx.fillStyle = '#E3C766';
        ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText('CALCULATED NATAL PLACEMENTS', W / 2, 1038);

        ctx.fillStyle = '#F4F3EF';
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

        drawEditorialCardBase(ctx, W, H, '#C9A227');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#D92B3A';
        ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText('THE ARCANA 3-CARD SPREAD', W / 2, 218);

        const cards = [
            { label: 'PAST', name: tarot.spread.past.name, type: tarot.spread.past.type },
            { label: 'PRESENT', name: tarot.spread.present.name, type: tarot.spread.present.type },
            { label: 'FUTURE', name: tarot.spread.future.name, type: tarot.spread.future.type }
        ];

        const cardW = 282, cardH = 365, gap = 34;
        const startX = (W - (cardW * 3 + gap * 2)) / 2;
        const cardY = 266;

        cards.forEach((c, idx) => {
            const x = startX + idx * (cardW + gap);
            ctx.fillStyle = '#171717';
            ctx.fillRect(x, cardY, cardW, cardH);
            ctx.strokeStyle = '#C9A227';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, cardY, cardW, cardH);

            // Inner hairline frame
            ctx.strokeStyle = 'rgba(244, 243, 239, 0.12)';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 12, cardY + 12, cardW - 24, cardH - 24);

            ctx.fillStyle = '#E3C766';
            ctx.font = '600 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.fillText(c.label, x + cardW / 2, cardY + 56);

            ctx.fillStyle = '#C9A227';
            ctx.font = '42px serif';
            ctx.fillText('✧', x + cardW / 2, cardY + 124);

            ctx.fillStyle = '#F4F3EF';
            ctx.font = 'bold 29px "Playfair Display", Georgia, serif';
            const nLines = wrapExactLines(ctx, c.name, cardW - 44).slice(0, 3);
            let ny = cardY + (nLines.length === 1 ? 214 : nLines.length === 2 ? 196 : 182);
            for (const nl of nLines) {
                ctx.fillText(nl, x + cardW / 2, ny);
                ny += 38;
            }

            ctx.fillStyle = '#a9a59b';
            ctx.font = 'italic 20px "Playfair Display", Georgia, serif';
            ctx.fillText(c.type.replace('Minor Arcana - ', ''), x + cardW / 2, cardY + cardH - 36);
        });

        // Summary panel below the 3 cards (compact, complete sentences, zero asterisks)
        const { headline, summarySource } = extractTarotSummary(tarot);
        const panelX = 94, panelY = 676, panelW = W - 188, panelH = 515;

        ctx.fillStyle = '#171717';
        ctx.fillRect(panelX, panelY, panelW, panelH);
        ctx.strokeStyle = 'rgba(244, 243, 239, 0.14)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(panelX, panelY, panelW, panelH);
        // Gold left accent bar
        ctx.fillStyle = '#C9A227';
        ctx.fillRect(panelX, panelY, 5, panelH);

        let textTop = panelY + 52;
        if (headline) {
            ctx.fillStyle = '#E3C766';
            ctx.font = 'bold 34px "Playfair Display", Georgia, serif';
            ctx.fillText(headline, W / 2, panelY + 76);

            ctx.strokeStyle = 'rgba(201, 162, 39, 0.35)';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(W / 2 - 120, panelY + 104); ctx.lineTo(W / 2 + 120, panelY + 104); ctx.stroke();
            textTop = panelY + 132;
        }

        ctx.fillStyle = '#F4F3EF';
        ctx.font = '31px "Playfair Display", Georgia, serif';
        const maxSummaryLines = headline ? 6 : 7;
        const summaryLines = fitCompleteSummary(ctx, summarySource, panelW - 96, maxSummaryLines, 3);
        const sLineH = 50;
        const sZoneBottom = panelY + panelH - 36;
        const sBlockH = summaryLines.length * sLineH;
        let y = Math.round(textTop + (sZoneBottom - textTop - sBlockH) / 2 + 28);
        for (const l of summaryLines) {
            ctx.fillText(l, W / 2, y);
            y += sLineH;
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

        drawEditorialCardBase(ctx, W, H, '#C9A227');

        ctx.textAlign = 'center';
        ctx.fillStyle = '#D92B3A';
        ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
        ctx.fillText('MY MAJOR ARCANA ARCHETYPE', W / 2, 224);

        ctx.fillStyle = '#E3C766';
        ctx.font = '106px serif';
        ctx.fillText(archetype.symbol || '✦', W / 2, 368);

        ctx.fillStyle = '#F4F3EF';
        ctx.font = 'bold 66px "Playfair Display", Georgia, serif';
        ctx.fillText(cleanPlainText(archetype.title).toUpperCase(), W / 2, 476);

        ctx.fillStyle = '#E3C766';
        ctx.font = 'italic 31px "Playfair Display", Georgia, serif';
        ctx.fillText(`"${cleanPlainText(archetype.tagline)}"`, W / 2, 540);

        // Compact complete-sentence description
        ctx.fillStyle = '#d8d4c9';
        ctx.font = '32px "Playfair Display", Georgia, serif';
        const dLines = fitCompleteSummary(ctx, archetype.description, W - 210, 6, 3);
        const dLineH = 50;
        const dZoneTop = 588;
        const dZoneBottom = H - 295;
        const dBlockH = dLines.length * dLineH;
        let y = Math.round(dZoneTop + (dZoneBottom - dZoneTop - dBlockH) / 2 + 30);
        for (const l of dLines) {
            ctx.fillText(l, W / 2, y);
            y += dLineH;
        }

        ctx.fillStyle = '#171717';
        ctx.fillRect(140, H - 262, W - 280, 88);
        ctx.strokeStyle = 'rgba(201, 162, 39, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(140, H - 262, W - 280, 88);
        ctx.fillStyle = '#F4F3EF';
        ctx.font = 'bold 26px "Playfair Display", Georgia, serif';
        ctx.fillText(`Traits: ${cleanPlainText(archetype.traits)}`, W / 2, H - 208);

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
