// Fazedor de Logo — Fundos prontos, variações, status da exportação, restaurar padrão e exportações PNG/vídeo da logo (v5.3)
// ---------- Fundos prontos (cores e gradientes) ----------
      var BG_CHIPS = [
        ['Preto', '#050505'], ['Palco', '#16110B'], ['Carvão', '#1D1710'], ['Marrom', '#2A1A0E'],
        ['Branco', '#FFFFFF'], ['Creme', '#F6EAD2'], ['Cinza', '#6E6E6E'],
        ['Azul noite', '#0A1A33'], ['Azul vivo', '#1450B4'], ['Vermelho', '#8F1020'], ['Vinho', '#2B0A10'],
        ['Verde', '#0C2318'], ['Verde vivo', '#1E7A46'], ['Roxo', '#2A0A3D'], ['Rosa', '#40102C'],
        ['Laranja', '#7A3A08'], ['Mostarda', '#6E5600']
      ];
      var BG_GRADS = [
        ['Azul noite', '#0A1A33', '#1D4E9E'], ['Vinho', '#2B0A10', '#8F1020'],
        ['Roxo palco', '#2A0A3D', '#7A1FA2'], ['Verde palco', '#0C2318', '#1E7A46'],
        ['Pôr do sol', '#3A1C04', '#C96A1B'], ['Rosa choque', '#22091A', '#C22A6E'],
        ['Grafite', '#0B0B0B', '#434343'], ['Ouro velho', '#16110B', '#7A5A17']
      ];
      var bgChipsBox = document.getElementById('bg-chips');
      var bgGradsBox = document.getElementById('bg-grads');
      BG_CHIPS.forEach(function (c) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bg-chip';
        b.dataset.bgColor = c[1];
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', 'Fundo ' + c[0] + ' (' + c[1] + ')');
        var dot = document.createElement('i');
        dot.style.background = c[1];
        dot.setAttribute('aria-hidden', 'true');
        b.appendChild(dot);
        b.appendChild(document.createTextNode(c[0]));
        b.addEventListener('click', function () {
          currentColors.bg = c[1];
          bgStyle = { type: 'solid' };
          stageMode = 'stage';
          applyColors();
          applyStageBg();
        });
        bgChipsBox.appendChild(b);
      });
      BG_GRADS.forEach(function (g) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bg-grad';
        b.dataset.grad = g[0];
        b.style.background = 'linear-gradient(135deg, ' + g[1] + ', ' + g[2] + ')';
        b.textContent = g[0];
        b.setAttribute('aria-pressed', 'false');
        b.addEventListener('click', function () {
          bgStyle = { type: 'grad', name: g[0], c1: g[1], c2: g[2] };
          stageMode = 'stage';
          applyStageBg();
          saveState();
        });
        bgGradsBox.appendChild(b);
      });
      function refreshBgPickers() {
        document.querySelectorAll('.bg-chip').forEach(function (b) {
          var on = stageMode === 'stage' && bgStyle.type === 'solid' && b.dataset.bgColor.toUpperCase() === String(currentColors.bg).toUpperCase();
          b.classList.toggle('selected', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        document.querySelectorAll('.bg-grad').forEach(function (b) {
          var on = stageMode === 'stage' && bgStyle.type === 'grad' && b.dataset.grad === bgStyle.name;
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      }

      // ---------- Variações clicáveis ----------
      function highlightVarCards() {
        document.querySelectorAll('.var-card').forEach(function (card) {
          card.classList.toggle('selected', card.dataset.variation === selectedVariation);
        });
      }
      function selectVariation(id) {
        if (id === 'minha') { applyMyEdit(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
        selectedVariation = id;
        if (window.markFlowStep) window.markFlowStep(1);
        if (id === 'principal') {
          activeLogo = 'principal'; applyLogoTab();
          stageMode = 'stage';
          applyStageBg();
        } else if (id === 'clara') {
          activeLogo = 'principal'; applyLogoTab();
          stageMode = 'light';
          applyStageBg();
        } else if (id === 'mono-w') {
          activeLogo = 'principal'; applyLogoTab();
          currentColors = { ink: '#FFFFFF', accent: '#FFFFFF', bg: '#101010' };
          bgStyle = { type: 'solid' };
          stageMode = 'stage';
          applyColors();
          applyStageBg();
        } else if (id === 'mono-b') {
          activeLogo = 'principal'; applyLogoTab();
          currentColors = { ink: '#111111', accent: '#111111', bg: '#FFFFFF' };
          bgStyle = { type: 'solid' };
          stageMode = 'stage';
          applyColors();
          applyStageBg();
        }
        else if (id === 'horizontal' || id === 'vertical' || id === 'simbolo' || id === 'wordmark' || id === 'watermark' || id === 'agenda-var' || id === 'selo') {
          activeLogo = 'principal'; applyLogoTab();
          stageMode = 'stage'; applyStageBg();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        else if (id === 'im') {
          currentColors = { ink: '#FFFFFF', accent: '#FFC400', bg: '#000000' };
          bgStyle = { type: 'solid' };
          stageMode = 'stage';
          applyColors();
          applyStageBg();
          activeLogo = 'im'; applyLogoTab();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        highlightVarCards();
        saveState();
      }
      document.querySelectorAll('.var-card').forEach(function (card) {
        card.addEventListener('click', function () { selectVariation(card.dataset.variation); });
        card.addEventListener('keydown', function (e) {
          if ((e.key === 'Enter' || e.key === ' ') && e.target === card) {
            e.preventDefault();
            selectVariation(card.dataset.variation);
          }
        });
      });
      // ---------- Status da exportação: progresso, sucesso e erro visíveis ----------
      var exportStatusEl = document.getElementById('export-status');
      var exportTextEl = document.getElementById('es-text');
      var exportPctEl = document.getElementById('es-pct');
      var exportFillEl = document.getElementById('es-fill');
      var exportHideTimer = null;
      function exportShow(label, pct) {
        if (!exportStatusEl) return;
        clearTimeout(exportHideTimer);
        exportStatusEl.hidden = false;
        exportStatusEl.classList.remove('error', 'success');
        exportTextEl.textContent = label;
        if (typeof pct === 'number') {
          exportStatusEl.classList.remove('indet');
          exportFillEl.style.width = Math.round(pct * 100) + '%';
          exportPctEl.textContent = Math.round(pct * 100) + '%';
        } else {
          exportStatusEl.classList.add('indet');
          exportFillEl.style.width = '';
          exportPctEl.textContent = '';
        }
      }
      function exportProgress(pct, label) {
        if (!exportStatusEl || exportStatusEl.hidden) return;
        exportStatusEl.classList.remove('indet');
        exportFillEl.style.width = Math.round(pct * 100) + '%';
        exportPctEl.textContent = Math.round(pct * 100) + '%';
        if (label) exportTextEl.textContent = label;
      }
      function exportDone(msg) {
        if (!exportStatusEl) return;
        clearTimeout(exportHideTimer);
        exportStatusEl.hidden = false;
        exportStatusEl.classList.remove('indet', 'error');
        exportStatusEl.classList.add('success');
        exportFillEl.style.width = '100%';
        exportPctEl.textContent = '✓';
        exportTextEl.textContent = msg;
        if (window.markFlowStep) window.markFlowStep(5);
        exportHideTimer = setTimeout(function () { exportStatusEl.hidden = true; }, 5000);
      }
      function exportError(msg) {
        if (!exportStatusEl) return;
        clearTimeout(exportHideTimer);
        exportStatusEl.hidden = false;
        exportStatusEl.classList.remove('indet', 'success');
        exportStatusEl.classList.add('error');
        exportFillEl.style.width = '100%';
        exportPctEl.textContent = '!';
        exportTextEl.textContent = msg;
        exportHideTimer = setTimeout(function () { exportStatusEl.hidden = true; }, 9000);
      }

      function downloadCanvas(canvas, filename) {
        exportShow('Gerando o PNG…');
        try {
          canvas.toBlob(function (blob) {
            if (!blob) {
              exportError('Não deu pra gerar o PNG neste navegador. Tente de novo — se continuar, feche outras abas e tente outra vez.');
              return;
            }
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
            exportDone('PNG baixado: ' + filename);
          }, 'image/png');
        } catch (e) {
          exportError('Não deu pra gerar o PNG neste navegador. Tente de novo — se continuar, feche outras abas e tente outra vez.');
        }
      }
      document.querySelectorAll('[data-dl-var]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var id = btn.dataset.dlVar;
          btn.disabled = true;
          document.fonts.ready.then(function () {
            return Promise.all([
              document.fonts.load(currentDisplay.weight + ' 100px "' + currentDisplay.family + '"'),
              document.fonts.load(currentScript.weight + ' 100px "' + currentScript.family + '"'),
              document.fonts.load('800 100px "Baloo 2"'),
              document.fonts.load('italic ' + currentImBold.weight + ' 100px "' + currentImBold.family + '"'),
              document.fonts.load('italic ' + currentImLight.weight + ' 100px "' + currentImLight.family + '"')
            ]);
          }).then(function () {
            var base = slugifyName(logoDisplayName());
            if (id === 'im') downloadCanvas(renderIMLogo(), base + '-vem-com-miranda-im.png');
            else if (id === 'horizontal') downloadCanvas(renderHorizontal(), base + '-horizontal.png');
            else if (id === 'vertical') downloadCanvas(renderVertical(), base + '-vertical.png');
            else if (id === 'simbolo') downloadCanvas(renderSymbolOnly(), base + '-simbolo.png');
            else if (id === 'wordmark') downloadCanvas(renderWordmark(), base + '-so-nome.png');
            else if (id === 'watermark') downloadCanvas(renderWatermark(), base + '-marca-dagua.png');
            else if (id === 'agenda-var') downloadCanvas(renderAgendaVar(), base + '-agenda.png');
            else if (id === 'selo') downloadCanvas(renderBadge(), base + '-selo.png');
            else if (id === 'clara') downloadCanvas(renderLogo('light'), base + '-clara.png');
            else if (id === 'mono-w') downloadCanvas(renderLogo('custom', { ink: '#FFFFFF', accent: '#FFFFFF', bg: '#101010' }), base + '-mono-branca.png');
            else if (id === 'mono-b') downloadCanvas(renderLogo('custom', { ink: '#111111', accent: '#111111', bg: '#FFFFFF' }), base + '-mono-preta.png');
            else downloadCanvas(renderLogo('dark'), base + '-principal.png');
            btn.disabled = false;
          }).catch(function () { btn.disabled = false; exportError('Não deu pra gerar este PNG. Tente de novo — se continuar, feche outras abas e tente outra vez.'); });
        });
      });

      // ---------- Restaurar padrão (apaga tudo e volta à logo original) ----------
      document.getElementById('reset-all').addEventListener('click', function () {
        try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
        nameTopInput.value = DEFAULT_NAME.top;
        namePrefixInput.value = DEFAULT_NAME.prefix;
        nameMainInput.value = DEFAULT_NAME.main;
        readNameInputs();
        var dBtn = document.querySelector('[data-font-group="display"] [data-family="Bebas Neue"]');
        if (dBtn) dBtn.click();
        var sBtn = document.querySelector('[data-font-group="script"] [data-family="Yellowtail"]');
        if (sBtn) sBtn.click();
        currentColors = { ink: DEFAULT_COLORS.ink, accent: DEFAULT_COLORS.accent, bg: DEFAULT_COLORS.bg };
        bgStyle = { type: 'solid' };
        stageMode = 'stage';
        applyColors();
        applyStageBg();
        layerState = defaultLayers();
        selectedLayer = null;
        applyAllLayers();
        if (typeof imLayerState !== 'undefined') { imLayerState = defaultImLayers(); selectedImLayer = null; applyAllImLayers(); }
        if (typeof updatePontoUI === 'function') updatePontoUI();
        textFmt = { caseMode: 'original', topBold: false, topItalic: false, mainBold: false, mainItalic: false };
        applyName();
        applyTextFmt();
        sizeState = { logo: 1, top: 1, main: 1, imMono: 1, imVem: 1, imMir: 1 };
        applySizes();
        var spBtn = document.querySelector('[data-speed="3000"]');
        if (spBtn) spBtn.click();
        var aBtn = document.querySelector('[data-anim="nenhuma"]');
        if (aBtn) aBtn.click();
        selectedVariation = 'principal';
        activeLogo = 'principal';
        applyLogoTab();
        if (typeof resetVisual === 'function') resetVisual();
        highlightVarCards();
        saveState();
      });

      // ---------- Exportar o loop em vídeo (WebM) ----------
      function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
      // Transição suave entre a e b (0 antes de a, 1 depois de b)
      function sstep(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
      // Curva do Mergulho: sobe suave, segura no fundo e volta
      function diveCurve(p) {
        if (p < 0.42) return sstep(0, 1, p / 0.42);
        if (p > 0.58) return sstep(0, 1, (1 - p) / 0.42);
        return 1;
      }
      // Mistura duas cores hexadecimais (f = quanto da segunda)
      function mixHex(a, b, f) {
        function ch(h, i) { return parseInt(h.substr(i, 2), 16); }
        var r = Math.round(ch(a, 1) + (ch(b, 1) - ch(a, 1)) * f);
        var g = Math.round(ch(a, 3) + (ch(b, 3) - ch(a, 3)) * f);
        var bl = Math.round(ch(a, 5) + (ch(b, 5) - ch(a, 5)) * f);
        return 'rgb(' + r + ',' + g + ',' + bl + ')';
      }

      // Aplica o deslocamento/escala/rotação de uma camada em volta de um ponto âncora
      function applyLayerTf(ctx, cx, cy, key, u) {
        var L = (typeof layerState !== 'undefined' && layerState) ? layerState[key] : null;
        if (!L) return;
        ctx.translate(cx + (L.dx || 0) * 235 * u, cy + (L.dy || 0) * 235 * u);
        if (L.r) ctx.rotate(L.r * Math.PI / 180);
        if (L.s && L.s !== 1) ctx.scale(L.s, L.s);
        ctx.translate(-cx, -cy);
      }

      function drawAnimFrame(ctx, W, H, progress, anim) {
        var bgOpt = bgStyle.type === 'grad'
          ? { type: 'grad', c1: bgStyle.c1, c2: bgStyle.c2 }
          : { type: 'solid', color: currentColors.bg };
        drawScene(ctx, W, H, { ink: currentColors.ink, accent: currentColors.accent, bg: bgOpt, glow: true, anim: anim, progress: progress });
      }

      // Cena completa da logo: fundo, movimento global e os grupos (camadas)
      function drawScene(ctx, W, H, o) {
        var u = W / 1200;
        var ink = o.ink, accent = o.accent, anim = o.anim || null, p = o.progress || 0;
        var t = p * Math.PI * 2;

        if (o.bg) {
          if (o.bg.type === 'grad') {
            var lg = ctx.createLinearGradient(0, 0, W * 0.3, H);
            lg.addColorStop(0, o.bg.c1);
            lg.addColorStop(1, o.bg.c2);
            ctx.fillStyle = lg;
          } else {
            ctx.fillStyle = o.bg.color;
          }
          ctx.fillRect(0, 0, W, H);
          if (o.glow) {
            var topX = W / 2;
            if (anim === 'holofote') topX = W / 2 + Math.sin(t) * W * 0.24;
            var g = ctx.createRadialGradient(topX, -70 * u, 30 * u, topX, -70 * u, 760 * u);
            g.addColorStop(0, hexToRgbaAnim(accent, 0.34));
            g.addColorStop(1, hexToRgbaAnim(accent, 0));
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, W, H);
          }
        }

        // Brilho varrendo
        if (anim === 'brilho') {
          var sweepX = ((p * 1.6) - 0.3) * W * 1.4 - W * 0.2;
          var sg = ctx.createLinearGradient(sweepX - 190 * u, 0, sweepX + 190 * u, 0);
          sg.addColorStop(0, 'rgba(255,255,255,0)');
          sg.addColorStop(0.5, 'rgba(255,255,255,0.20)');
          sg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.save();
          ctx.translate(sweepX, 0);
          ctx.rotate(0.2);
          ctx.translate(-sweepX, 0);
          ctx.fillStyle = sg;
          ctx.fillRect(sweepX - 200 * u, -80 * u, 400 * u, H + 160 * u);
          ctx.restore();
        }

        // Movimento global conforme a animação
        var scale = 1, dy = 0, rot = 0, alpha = 1, diveK = 0;
        if (anim === 'pulso') scale = 1 + 0.0225 * (1 - Math.cos(t));
        if (anim === 'zoom') scale = 1 + 0.04 * (1 - Math.cos(t));
        if (anim === 'flutuar' || anim === 'holofote') dy = (-16 * (0.5 - 0.5 * Math.cos(t)) + 8) * u;
        if (anim === 'balanco') rot = 0.024 * Math.sin(t);
        if (anim === 'mergulho') { diveK = diveCurve(p); scale = 1 + 1.35 * diveK; }
        if (anim === 'neon') {
          var ph = p % 1;
          if ((ph > 0.07 && ph < 0.09) || (ph > 0.42 && ph < 0.44)) alpha = 0.5;
          else if (ph > 0.70 && ph < 0.72) alpha = 0.72;
        }
        if (anim === 'formacao') {
          if (p > 0.78 && p < 0.95) dy = Math.sin((p - 0.78) / 0.17 * Math.PI) * -7 * u;
          if (p >= 0.95) alpha = Math.max(0, (1 - p) / 0.05);
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(W / 2, H / 2);
        var gScale = scale * ((typeof sizeState !== 'undefined' && sizeState) ? (sizeState.logo || 1) : 1);
        ctx.scale(gScale, gScale);
        ctx.rotate(rot);
        ctx.translate(-W / 2, -H / 2 + dy);
        ctx.save();
        if (anim === 'mergulho' && diveK > 0.02) {
          try { ctx.filter = 'blur(' + (10 * diveK * u).toFixed(1) + 'px)'; } catch (e) {}
        }
        if (window.__txtFx && window.__txtFx.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16 * u; ctx.shadowOffsetY = 5 * u; }
        drawGroups(ctx, W, H, ink, accent, anim, p, u);
        ctx.restore();
        ctx.restore();
      }

      function hexToRgbaAnim(hex, alpha) {
        var n = parseInt(hex.slice(1), 16);
        return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
      }

      // Os grupos da logo, cada um com a sua camada (posição/escala/rotação/visibilidade)
      function drawGroups(ctx, W, H, ink, accent, anim, p, u) {
        var vem = (typeof caseText === 'function') ? caseText(currentTop.trim()) : currentTop.trim();
        var prefix = (typeof caseText === 'function') ? caseText(currentPrefix.trim()) : currentPrefix.trim();
        var name = (typeof caseText === 'function') ? caseText(currentMain.trim()) : currentMain.trim();
        var L = (typeof layerState !== 'undefined' && layerState) ? layerState : defaultLayers();
        ctx.textBaseline = 'alphabetic';

        // Linha de cima
        var tracking = 17 * currentDisplay.scale * sizeState.top * u;
        ctx.font = (textFmt.topItalic ? 'italic ' : '') + effDisplayWeight() + ' ' + Math.round(235 * currentDisplay.scale * sizeState.top * u) + 'px "' + currentDisplay.family + '", sans-serif';
        try { ctx.letterSpacing = '0px'; } catch (e) {}
        var plainW = vem ? ctx.measureText(vem).width : 0;
        var vemWidth = plainW + (vem ? tracking * vem.length : 0);

        if (vem && !L.vem.hidden) {
          ctx.save();
          applyLayerTf(ctx, W / 2, 235 * u, 'vem', u);
          ctx.fillStyle = ink;
          if (window.__txtFx && window.__txtFx.gradient) { var grV = ctx.createLinearGradient(0, 150 * u, 0, 320 * u); grV.addColorStop(0, '#FFF6DE'); grV.addColorStop(0.55, accent); grV.addColorStop(1, '#8A5A12'); ctx.fillStyle = grV; }
          ctx.textAlign = 'center';
          if (anim === 'formacao') {
            drawVemLetters(ctx, W, u, vem, p, tracking);
          } else {
            try { ctx.letterSpacing = Math.round(tracking) + 'px'; } catch (e) {}
            ctx.fillText(vem, W / 2, 300 * u);
            if (window.__txtFx && window.__txtFx.outline) { ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2.5 * u; ctx.strokeText(vem, W / 2, 300 * u); }
          }
          ctx.restore();
        }

        // Ponto (camada própria)
        if (vem && !L.ponto.hidden) {
          var dotX = W / 2 + vemWidth / 2 + 15 * u;
          var dAlpha = 1, dScale = 1, drawDot = true;
          if (anim === 'brilho') dAlpha = Math.max(0.3, 0.5 + 0.5 * Math.sin(p * Math.PI * 2));
          if (anim === 'formacao') {
            var lp = clamp01((p - 0.40) / 0.12);
            if (lp <= 0) drawDot = false;
            dAlpha = lp;
            dScale = 0.3 + 0.7 * lp + Math.sin(lp * Math.PI) * 0.3;
          }
          if (drawDot) {
            ctx.save();
            applyLayerTf(ctx, dotX, 260 * u, 'ponto', u);
            ctx.globalAlpha = ctx.globalAlpha * dAlpha;
            ctx.translate(dotX, 300 * u);
            ctx.scale(dScale, dScale);
            ctx.translate(-dotX, -300 * u);
            try { ctx.letterSpacing = '0px'; } catch (e) {}
            ctx.fillStyle = accent;
            ctx.textAlign = 'center';
            ctx.fillText('.', dotX, 300 * u);
            ctx.restore();
          }
        }

        // Assinatura + sublinhado (camadas próprias)
        var sMain = Math.round(165 * currentScript.scale * sizeState.main * u);
        var sCom = Math.round(90 * currentScript.scale * sizeState.main * u);
        function sFont(px) { return (textFmt.mainItalic ? 'italic ' : '') + effScriptWeight() + ' ' + px + 'px "' + currentScript.family + '", cursive'; }
        ctx.font = sFont(sMain);
        var mirW = name ? ctx.measureText(name).width : 0;
        ctx.font = sFont(sCom);
        var comW = prefix ? ctx.measureText(prefix + ' ').width : 0;
        var totalW = comW + mirW;
        var startX = -totalW / 2;

        ctx.save();
        applyLayerTf(ctx, W / 2, 470 * u, 'miranda', u);
        if (anim === 'formacao') {
          var sp = clamp01((p - 0.46) / 0.18);
          ctx.globalAlpha = ctx.globalAlpha * sp;
          ctx.translate(0, (1 - sp) * 30 * u);
        }
        ctx.translate(W / 2, 0);
        ctx.rotate(-0.035);
        if (!L.miranda.hidden) {
          ctx.fillStyle = accent;
          if (window.__txtFx && window.__txtFx.gradient) { var grM = ctx.createLinearGradient(0, 400 * u, 0, 520 * u); grM.addColorStop(0, '#FFF6DE'); grM.addColorStop(0.5, accent); grM.addColorStop(1, '#8A5A12'); ctx.fillStyle = grM; }
          ctx.textAlign = 'left';
          if (prefix) { ctx.font = sFont(sCom); ctx.fillText(prefix, startX, 475 * u); }
          if (name) { ctx.font = sFont(sMain); ctx.fillText(name, startX + comW, 492 * u); }
        }
        if (totalW > 0 && !L.swoosh.hidden) {
          ctx.save();
          applyLayerTf(ctx, startX + totalW / 2, 512 * u, 'swoosh', u);
          ctx.strokeStyle = accent;
          ctx.lineWidth = 7 * u;
          ctx.lineCap = 'round';
          if (anim === 'formacao') {
            var swp = clamp01((p - 0.62) / 0.16);
            ctx.setLineDash([1400 * u]);
            ctx.lineDashOffset = (1 - swp) * 1400 * u;
          }
          ctx.beginPath();
          ctx.moveTo(startX + 15 * u, 517 * u);
          ctx.bezierCurveTo(startX + totalW * 0.3, 506 * u, startX + totalW * 0.72, 506 * u, startX + totalW - 8 * u, 515 * u);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }
        ctx.restore();

        // Estrela (camada própria, começa oculta)
        if (!L.estrela.hidden) {
          var sx = W / 2 + 364 * u, sy = 180 * u;
          var stA = 1, stS = 1, drawStarNow = true;
          if (anim === 'formacao') {
            var ep = clamp01((p - 0.54) / 0.14);
            if (ep <= 0) drawStarNow = false;
            stA = ep;
            stS = 0.3 + 0.7 * ep + Math.sin(ep * Math.PI) * 0.15;
          }
          if (drawStarNow) {
            ctx.save();
            applyLayerTf(ctx, sx, sy, 'estrela', u);
            ctx.globalAlpha = ctx.globalAlpha * stA;
            ctx.translate(sx, sy);
            ctx.scale(stS, stS);
            ctx.translate(-sx, -sy);
            drawStar(ctx, sx, sy, 54 * u, accent);
            ctx.restore();
          }
        }

        // Ícone da logo (camada própria, vindo da biblioteca de ícones)
        if (L.icone && !L.icone.hidden && window.__iconName && window.ICON_PATHS && window.ICON_PATHS[window.__iconName]) {
          var icx = W / 2 - 364 * u, icy = 180 * u;
          ctx.save();
          applyLayerTf(ctx, icx, icy, 'icone', u);
          ctx.translate(icx, icy);
          var isc = (120 * u) / 24;
          ctx.scale(isc, isc);
          ctx.translate(-12, -12);
          ctx.fillStyle = accent;
          try { ctx.fill(new Path2D(window.ICON_PATHS[window.__iconName])); } catch (e) {}
          ctx.restore();
        }
      }

      // Formação: desenha a linha de cima letra por letra, surgindo do nada
      function drawVemLetters(ctx, W, u, vem, p, tracking) {
        var chars = vem.split('');
        var widths = chars.map(function (c) { return ctx.measureText(c).width; });
        var total = tracking * (chars.length - 1);
        widths.forEach(function (w) { total += w; });
        var x = W / 2 - total / 2;
        chars.forEach(function (c, i) {
          var lp = clamp01((p - i * 0.04) / 0.18);
          if (lp > 0) {
            var e = 1 - Math.pow(1 - lp, 3);
            var cx = x + widths[i] / 2;
            ctx.save();
            ctx.globalAlpha = ctx.globalAlpha * e;
            ctx.translate(cx, 300 * u);
            ctx.translate(0, (1 - e) * 44 * u);
            var sc = 0.55 + 0.45 * e;
            ctx.scale(sc, sc);
            ctx.translate(-cx, -300 * u);
            ctx.fillText(c === ' ' ? '\u00A0' : c, cx, 300 * u);
            ctx.restore();
          }
          x += widths[i] + tracking;
        });
      }

      var dlVideoBtn = document.getElementById('dl-video');
      var animHint = document.getElementById('anim-hint');
      var animHintOriginal = animHint.textContent;
      dlVideoBtn.addEventListener('click', function () {
        if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
          animHint.textContent = 'Este navegador não grava vídeo por aqui. A animação continua rodando em loop na prévia — pra virar vídeo, grave a tela do celular com a prévia aberta, ou peça outro formato.';
          exportError('Este navegador não grava vídeo por aqui. Grave a tela do celular com a prévia em loop, ou tente outro navegador.');
          return;
        }
        var anim = currentAnim === 'nenhuma' ? 'pulso' : currentAnim;
        var label = dlVideoBtn.innerHTML;
        dlVideoBtn.disabled = true;
        dlVideoBtn.textContent = 'Gravando um ciclo…';
        exportShow('Gravando o vídeo em loop…', 0);
        document.fonts.ready.then(function () {
          return Promise.all([
            document.fonts.load(currentDisplay.weight + ' 100px "' + currentDisplay.family + '"'),
            document.fonts.load(currentScript.weight + ' 100px "' + currentScript.family + '"')
          ]);
        }).then(function () {
          var W = 1200, H = 750;
          var canvas = document.createElement('canvas');
          canvas.width = W; canvas.height = H;
          var ctx = canvas.getContext('2d');
          drawAnimFrame(ctx, W, H, 0, anim);
          var stream = canvas.captureStream(30);
          var mime = '';
          // v5.3: MP4 primeiro quando o navegador grava MP4 (Safari/iPhone aceita na
          // galeria e no Instagram); onde não há MP4, cai pro WebM de sempre.
          ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].forEach(function (m) {
            if (!mime && window.MediaRecorder.isTypeSupported(m)) mime = m;
          });
          var isMp4 = mime.indexOf('mp4') >= 0;
          var rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 5000000 } : { videoBitsPerSecond: 5000000 });
          var chunks = [];
          rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onerror = function () {
            dlVideoBtn.disabled = false;
            dlVideoBtn.innerHTML = label;
            exportError('A gravação do vídeo falhou no meio. Tente de novo — se continuar, feche outras abas e tente outra vez.');
          };
          rec.onstop = function () {
            if (!chunks.length) {
              dlVideoBtn.disabled = false;
              dlVideoBtn.innerHTML = label;
              exportError('A gravação terminou sem vídeo. Tente de novo — se continuar, feche outras abas e tente outra vez.');
              return;
            }
            var blob = new Blob(chunks, { type: mime || 'video/webm' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = slugifyName(logoDisplayName()) + '-loop-' + anim + (isMp4 ? '.mp4' : '.webm');
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
            dlVideoBtn.disabled = false;
            dlVideoBtn.innerHTML = label;
            exportDone('Vídeo ' + (isMp4 ? 'MP4' : 'WebM') + ' baixado: um ciclo completo, com as fontes e cores escolhidas — o fim volta pro começo sem corte.');
            animHint.textContent = 'Vídeo baixado: um ciclo completo da animação. Nos players e editores, ative a repetição (loop) pra ele tocar sem parar.';
            setTimeout(function () { animHint.textContent = animHintOriginal; }, 9000);
          };
          var start = null;
          function frame(ts) {
            if (start === null) start = ts;
            var elapsed = ts - start;
            var progress = Math.min(elapsed / animDuration, 1);
            exportProgress(progress, 'Gravando o vídeo em loop…');
            drawAnimFrame(ctx, W, H, progress % 1, anim);
            if (elapsed < animDuration) {
              requestAnimationFrame(frame);
            } else {
              drawAnimFrame(ctx, W, H, 0, anim);
              exportProgress(1, 'Fechando o vídeo…');
              setTimeout(function () { if (rec.state !== 'inactive') rec.stop(); }, 120);
            }
          }
          rec.start(200);
          requestAnimationFrame(frame);
        }).catch(function () {
          dlVideoBtn.disabled = false;
          dlVideoBtn.innerHTML = label;
          exportError('Não deu pra gravar o vídeo. Tente de novo — se continuar, feche outras abas e tente outra vez.');
        });
      });

      // ---------- Exportar a logo em PNG ----------
      function hexToRgba(hex, alpha) {
        var n = parseInt(hex.slice(1), 16);
        return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
      }

      function drawStar(ctx, cx, cy, r, color) {
        ctx.beginPath();
        for (var i = 0; i < 10; i++) {
          var rad = i % 2 === 0 ? r : r * 0.45;
          var a = -Math.PI / 2 + i * Math.PI / 5;
          var x = cx + rad * Math.cos(a);
          var y = cy + rad * Math.sin(a);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
      }

      function renderLogo(mode, override) {
        var W = 2400, H = 1500;
        var canvas = document.createElement('canvas');
        canvas.width = W; canvas.height = H;
        var ctx = canvas.getContext('2d');
        var ink, accent, bgOpt = null, glow = false;
        if (mode === 'custom' && override) {
          ink = override.ink;
          accent = override.accent;
          bgOpt = { type: 'solid', color: override.bg };
        } else if (mode === 'dark') {
          ink = currentColors.ink;
          accent = currentColors.accent;
          bgOpt = bgStyle.type === 'grad'
            ? { type: 'grad', c1: bgStyle.c1, c2: bgStyle.c2 }
            : { type: 'solid', color: currentColors.bg };
          glow = true;
        } else if (mode === 'light') {
          ink = currentColors.bg;
          accent = currentColors.accent;
          bgOpt = { type: 'solid', color: '#F6EAD2' };
        } else {
          // 'alpha': sem fundo; usa as cores escolhidas, para sobrepor a fotos e fundos escuros.
          ink = currentColors.ink;
          accent = currentColors.accent;
        }
        drawScene(ctx, W, H, { ink: ink, accent: accent, bg: bgOpt, glow: glow, anim: null, progress: 0 });
        return canvas;
      }

      // Logo IM em PNG (2400 × 1200): monograma + VEM COM / MIRANDA, cores atuais sobre preto (ou fundo escolhido)
      function renderIMLogo() {
        var W = 2400, H = 1200;
        var canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = currentColors.bg; ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(sizeState.logo || 1, sizeState.logo || 1);
        ctx.translate(-W / 2, -H / 2);
        var ink = currentColors.ink, accent = currentColors.accent;
        var L = (typeof imLayerState !== 'undefined' && imLayerState) ? imLayerState : null;
        function tf(cx, cy, key){ if(!L || !L[key]) return; var s=L[key]; ctx.translate(cx + (s.dx||0)*9.6, cy + (s.dy||0)*9.6); if(s.r) ctx.rotate(s.r*Math.PI/180); if(s.s && s.s!==1) ctx.scale(s.s,s.s); ctx.translate(-cx,-cy); }
        ctx.textBaseline = 'alphabetic';
        // Monograma im (Baloo 2, arredondado e grosso)
        if (!L || !L.mono.hidden) {
          ctx.save(); tf(430, 640, 'mono');
          ctx.fillStyle = ink; ctx.textAlign = 'center';
          ctx.font = '800 ' + Math.round(560 * sizeState.imMono) + 'px "Baloo 2", sans-serif';
          try { ctx.letterSpacing = '-' + Math.round(46 * sizeState.imMono) + 'px'; } catch(e) {}
          ctx.fillText((window.MONO || 'im'), 430, 760);
          ctx.restore();
        }
        if (!L || !L.dot.hidden) {
          ctx.save(); tf(255, 265, 'dot');
          ctx.fillStyle = accent; ctx.beginPath(); ctx.ellipse(255, 265, 82, 60, -0.32, 0, Math.PI*2); ctx.fill();
          ctx.restore();
        }
        var line1 = caseTextIM('VEM ' + (currentPrefix.trim() ? currentPrefix.trim() : 'COM'));
        var line2 = currentMain.trim() ? caseTextIM(currentMain.trim()) : '';
        if (!L || !L.vemcom.hidden) {
          ctx.save(); tf(1420, 560, 'vemcom');
          ctx.fillStyle = ink; ctx.textAlign = 'center';
          ctx.font = 'italic ' + (textFmt.topBold ? '800' : currentImBold.weight) + ' ' + Math.round(250 * sizeState.imVem) + 'px "' + currentImBold.family + '", sans-serif';
          try { ctx.letterSpacing = '2px'; } catch(e) {}
          ctx.fillText(line1, 1420, 560);
          ctx.restore();
        }
        if (!L || !L.mirandaim.hidden) {
          ctx.save(); tf(1420, 810, 'mirandaim');
          ctx.fillStyle = ink; ctx.textAlign = 'center';
          ctx.font = 'italic ' + (textFmt.mainBold ? '600' : currentImLight.weight) + ' ' + Math.round(260 * sizeState.imMir) + 'px "' + currentImLight.family + '", sans-serif';
          try { ctx.letterSpacing = '5px'; } catch(e) {}
          ctx.fillText(line2, 1420, 810);
          ctx.restore();
        }
        ctx.restore();
        return canvas;
      }

      // Selo redondo em PNG (1200 × 1200), com o nome atual da logo
      function renderBadge() {
        var S = 1200;
        var canvas = document.createElement('canvas');
        canvas.width = S; canvas.height = S;
        var ctx = canvas.getContext('2d');
        var ink = currentColors.ink, accent = currentColors.accent;
        var bg = bgStyle.type === 'grad' ? bgStyle.c1 : currentColors.bg;
        ctx.beginPath();
        ctx.arc(600, 600, 582, 0, Math.PI * 2);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.lineWidth = 15;
        ctx.strokeStyle = accent;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(600, 600, 360, 0, Math.PI * 2);
        ctx.setLineDash([18, 30]);
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.setLineDash([]);
        var ring = logoDisplayName().toUpperCase();
        var str = ring + ' • ' + ring + ' • ';
        ctx.fillStyle = ink;
        ctx.font = (textFmt.topItalic ? 'italic ' : '') + effDisplayWeight() + ' 99px "' + currentDisplay.family + '", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        var R = 462;
        var step = (Math.PI * 2) / str.length;
        for (var i = 0; i < str.length; i++) {
          var a = -Math.PI / 2 + i * step;
          ctx.save();
          ctx.translate(600 + R * Math.cos(a), 600 + R * Math.sin(a));
          ctx.rotate(a + Math.PI / 2);
          ctx.fillText(str.charAt(i), 0, 0);
          ctx.restore();
        }
        drawStar(ctx, 600, 545, 215, accent);
        ctx.font = (textFmt.topItalic ? 'italic ' : '') + effDisplayWeight() + ' 102px "' + currentDisplay.family + '", sans-serif';
        try { ctx.letterSpacing = '18px'; } catch (e) {}
        ctx.fillStyle = ink;
        ctx.fillText((currentMain.trim() || ring).toUpperCase(), 600, 905);
        return canvas;
      }

      document.querySelectorAll('[data-dl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var mode = btn.dataset.dl;
          var label = btn.textContent;
          btn.disabled = true;
          document.fonts.ready.then(function () {
            // garante as fontes escolhidas carregadas antes de desenhar
            return Promise.all([
              document.fonts.load(currentDisplay.weight + ' 100px "' + currentDisplay.family + '"'),
              document.fonts.load(currentScript.weight + ' 100px "' + currentScript.family + '"')
            ]);
          }).then(function () {
            var canvas = renderLogo(mode);
            canvas.toBlob(function (blob) {
              if (!blob) { btn.disabled = false; exportError('Não deu pra gerar o PNG neste navegador. Tente de novo — se continuar, feche outras abas e tente outra vez.'); return; }
              var url = URL.createObjectURL(blob);
              var a = document.createElement('a');
              a.href = url;
              a.download = slugifyName(logoDisplayName()) + '-' + mode + '.png';
              document.body.appendChild(a);
              a.click();
              a.remove();
              setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
              btn.disabled = false;
              exportDone('PNG baixado: ' + a.download);
            }, 'image/png');
          }).catch(function () { btn.disabled = false; exportError('Não deu pra gerar o PNG. Tente de novo — se continuar, feche outras abas e tente outra vez.'); });
        });
      });
      
