// Fazedor de Logo — Visual em loop em tela cheia, cena Loop Ícaro, gravação em vídeo e as abas das duas logos (v5.3)
// ---------- Visual em loop (tela cheia) + elementos do visual ----------
      var FX_KEYS = ['particulas', 'feixes', 'estrelas', 'poeira', 'grade', 'bokeh', 'formas', 'ondas', 'palavra3'];
      function defaultFxState() {
        return {
          particulas: { on: true, level: 60 },
          feixes: { on: true, level: 70 },
          estrelas: { on: false, level: 50 },
          poeira: { on: true, level: 55 },
          grade: { on: true, level: 60 },
          bokeh: { on: true, level: 65 },
          formas: { on: false, level: 50 },
          ondas: { on: true, level: 65 },
          palavra3: { on: true, level: 55 }
        };
      }
      var fxState = defaultFxState();
      var icaroMono = true; // cena Loop Ícaro travada em preto e branco, como o vídeo oficial
      var visualScene = 'principal'; // 'principal' | 'im' | 'alternando'
      var loopView = document.getElementById('loop-view');
      var loopCanvas = document.getElementById('loop-canvas');
      var loopCtx = loopCanvas ? loopCanvas.getContext('2d') : null;
      var loopSlot = document.getElementById('loop-slot');
      var loopW = 0, loopH = 0, fxRaf = null, fxLast = 0, fxTime = 0;
      var visualPaused = false, sceneTimer = null, wakeLockObj = null, controlsTimer = null;
      var reduceMotionFx = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      function getVisualSave() {
        var fx = {};
        FX_KEYS.forEach(function (k) { fx[k] = { on: !!fxState[k].on, level: fxState[k].level }; });
        return { scene: visualScene, fx: fx, icaroMono: icaroMono };
      }
      function syncVisualUI() {
        document.querySelectorAll('[data-vscene]').forEach(function (b) {
          b.setAttribute('aria-pressed', b.dataset.vscene === visualScene ? 'true' : 'false');
        });
        FX_KEYS.forEach(function (k) {
          var t = document.querySelector('[data-fx-toggle="' + k + '"]');
          if (t) t.setAttribute('aria-pressed', fxState[k].on ? 'true' : 'false');
          var row = document.querySelector('[data-fx-row="' + k + '"]');
          if (row) row.classList.toggle('off', !fxState[k].on);
          var inp = document.querySelector('[data-fx-level="' + k + '"]');
          if (inp && document.activeElement !== inp) inp.value = fxState[k].level;
          var val = document.querySelector('[data-fx-val="' + k + '"]');
          if (val) val.textContent = fxState[k].level + '%';
        });
        var mb = document.getElementById('icaro-mono');
        if (mb) mb.setAttribute('aria-pressed', icaroMono ? 'true' : 'false');
      }
      function applyVisualSave(sv) {
        if (!sv) return;
        if (sv.scene === 'principal' || sv.scene === 'im' || sv.scene === 'alternando' || sv.scene === 'icaro') visualScene = sv.scene;
        if (typeof sv.icaroMono === 'boolean') icaroMono = sv.icaroMono;
        if (sv.fx) {
          FX_KEYS.forEach(function (k) {
            var f = sv.fx[k];
            if (!f) return;
            fxState[k].on = !!f.on;
            var lv = parseInt(f.level, 10);
            if (!isNaN(lv)) fxState[k].level = Math.max(0, Math.min(100, lv));
          });
        }
        syncVisualUI();
      }
      function resetVisual() {
        fxState = defaultFxState();
        visualScene = 'principal';
        icaroMono = true;
        syncVisualUI();
        saveState();
      }
      document.querySelectorAll('[data-vscene]').forEach(function (b) {
        b.addEventListener('click', function () { visualScene = b.dataset.vscene; syncVisualUI(); saveState(); });
      });
      FX_KEYS.forEach(function (k) {
        var t = document.querySelector('[data-fx-toggle="' + k + '"]');
        if (t) t.addEventListener('click', function () { fxState[k].on = !fxState[k].on; syncVisualUI(); saveState(); });
        var inp = document.querySelector('[data-fx-level="' + k + '"]');
        if (inp) {
          inp.addEventListener('input', function () {
            fxState[k].level = parseInt(inp.value, 10) || 0;
            var val = document.querySelector('[data-fx-val="' + k + '"]');
            if (val) val.textContent = fxState[k].level + '%';
          });
          inp.addEventListener('change', saveState);
        }
      });
      var fxResetBtn = document.getElementById('fx-reset');
      if (fxResetBtn) fxResetBtn.addEventListener('click', resetVisual);
      var icaroMonoBtn = document.getElementById('icaro-mono');
      if (icaroMonoBtn) icaroMonoBtn.addEventListener('click', function () {
        icaroMono = !icaroMono;
        syncVisualUI();
        saveState();
      });
      syncVisualUI();

      // Campos dos elementos: posições em frações da tela, pra servirem em qualquer tamanho
      function fxRnd(a, b) { return a + Math.random() * (b - a); }
      function fxWrap(v) { return ((v % 1) + 1) % 1; }
      var P_PART = [], P_DUST = [], P_STAR = [], P_SHAPE = [];
      (function seedFx() {
        var i;
        for (i = 0; i < 110; i++) P_PART.push({ x: Math.random(), y: Math.random(), r: fxRnd(0.8, 2.6), s: fxRnd(0.006, 0.022), ph: fxRnd(0, 6.283) });
        for (i = 0; i < 130; i++) P_DUST.push({ x: Math.random(), y: Math.random(), r: fxRnd(0.5, 1.7), vx: fxRnd(-0.007, -0.001), vy: fxRnd(0.002, 0.009), ph: fxRnd(0, 6.283), tw: fxRnd(0.6, 1.9) });
        for (i = 0; i < 90; i++) P_STAR.push({ x: Math.random(), y: Math.random(), r: fxRnd(0.9, 2.3), ph: fxRnd(0, 6.283), sp: fxRnd(0.5, 1.7) });
        for (i = 0; i < 12; i++) P_SHAPE.push({ x: fxRnd(0.04, 0.96), y: fxRnd(0.06, 0.88), s: fxRnd(16, 62), ty: i % 4, rot: fxRnd(0, 6.283), vr: fxRnd(-0.22, 0.22), ph: fxRnd(0, 6.283) });
      })();
      // Poeira bokeh do visual normal: bolhas suaves desfocadas subindo devagar
      var P_BOKEH = [];
      (function seedBokeh() {
        for (var i = 0; i < 42; i++) P_BOKEH.push({ x: Math.random(), y: Math.random(), r: fxRnd(2, 16), s: fxRnd(0.004, 0.012), ph: fxRnd(0, 6.283), tw: fxRnd(0.5, 1.6), ac: i % 3 === 0 });
      })();
      // Poeira da cena Loop Ícaro: pontinhos finos + bokeh grande, todos flutuando devagar
      var P_IDUST = [];
      (function seedIDust() {
        for (var i = 0; i < 120; i++) {
          var bk = i % 5 === 0;
          P_IDUST.push({ x: Math.random(), y: Math.random(), r: bk ? fxRnd(7, 17) : fxRnd(0.7, 2.6), bk: bk, k: 1 + Math.floor(Math.random() * 3), ph: fxRnd(0, 6.283), a: fxRnd(0.35, 1) });
        }
      })();

      // Grade em perspectiva curvada (parede de cilindro/túnel): linhas finas, mais visíveis nas bordas
      function drawCurvedGrid(ctx, W, H, colorHex, alphaScale, shift) {
        var cx = W / 2, cy = H / 2, i, f, x, y, edge;
        ctx.save();
        ctx.lineWidth = 1;
        var N = 14;
        for (i = -N; i <= N; i++) {
          if (i === 0) continue;
          f = i / N;
          x = cx + Math.sign(f) * Math.pow(Math.abs(f), 1.35) * W * 0.66 + shift * f;
          edge = Math.abs(f);
          ctx.strokeStyle = hexToRgbaAnim(colorHex, alphaScale * (0.25 + 0.75 * edge));
          ctx.beginPath();
          ctx.moveTo(x + (x - cx) * 0.05, -H * 0.06);
          ctx.quadraticCurveTo(x + (x - cx) * 0.16, cy, x + (x - cx) * 0.05, H * 1.06);
          ctx.stroke();
        }
        var M = 9;
        for (i = -M; i <= M; i++) {
          if (i === 0) continue;
          f = i / M;
          y = cy + Math.sign(f) * Math.pow(Math.abs(f), 1.5) * H * 0.62;
          edge = Math.abs(f);
          ctx.strokeStyle = hexToRgbaAnim(colorHex, alphaScale * (0.25 + 0.75 * edge));
          ctx.beginPath();
          ctx.moveTo(-W * 0.05, y + (y - cy) * 0.04);
          ctx.quadraticCurveTo(cx, y + (y - cy) * 0.14, W * 1.05, y + (y - cy) * 0.04);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Palavra em três fileiras: contorno, sólido, contorno (as telas do loop do Ícaro)
      function drawTripleWord(ctx, cx, cy, word, fontPx, color, alpha, fitW, family) {
        ctx.save();
        ctx.font = 'italic 700 ' + Math.round(fontPx) + 'px "' + family + '", sans-serif';
        try { ctx.letterSpacing = '2px'; } catch (e) {}
        var w = ctx.measureText(word).width;
        var sc = w > fitW ? fitW / w : 1;
        ctx.translate(cx, cy);
        ctx.scale(sc, sc);
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        var dy = fontPx * 1.06;
        ctx.lineWidth = Math.max(1.2, fontPx * 0.045);
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.strokeText(word, 0, -dy);
        ctx.fillText(word, 0, 0);
        ctx.strokeText(word, 0, dy);
        ctx.restore();
      }

      // ---------- Cena Loop Ícaro: recriação do loop oficial do Ícaro ----------
      var ICARO_CYCLE_S = 24; // segundos de um ciclo completo da cena
      function icaroOpts() {
        return {
          mono: icaroMono,
          ink: currentColors.ink,
          accent: currentColors.accent,
          bg: currentColors.bg,
          gradeOn: !!(fxState.grade && fxState.grade.on),
          gradeLevel: fxState.grade ? fxState.grade.level : 60,
          bokehOn: !!(fxState.bokeh && fxState.bokeh.on),
          bokehLevel: fxState.bokeh ? fxState.bokeh.level : 65,
          palavra3On: !!(fxState.palavra3 && fxState.palavra3.on)
        };
      }
      // Desenha um quadro da cena na fase p (0..1). Tudo é função de p, com ciclos
      // inteiros por volta: o quadro de p=1 é igual ao de p=0, o loop fecha sem corte.
      function drawIcaroScene(ctx, W, H, p, o) {
        var mono = o.mono;
        var ink = mono ? '#FFFFFF' : o.ink;
        var accent = mono ? '#EDEDED' : o.accent;
        ctx.fillStyle = mono ? '#000000' : o.bg;
        ctx.fillRect(0, 0, W, H);

        // Envelopes do ciclo: mergulho, telas de palavra e presença da logo
        var dive = sstep(0.26, 0.46, p) * (1 - sstep(0.54, 0.72, p));
        var t1 = 0, t2 = 0;
        if (o.palavra3On) {
          t1 = sstep(0.745, 0.775, p) * (1 - sstep(0.835, 0.862, p));
          t2 = sstep(0.878, 0.905, p) * (1 - sstep(0.945, 0.972, p));
        }
        var wp = Math.max(t1, t2);
        var logoA = o.palavra3On ? Math.min(1, (1 - sstep(0.72, 0.755, p)) + sstep(0.955, 0.995, p)) : 1;

        // Papel de parede: fileiras diagonais de ICARO MIRANDA em cinza bem escuro
        if (wp > 0.01) {
          ctx.save();
          ctx.translate(W / 2, H / 2);
          ctx.rotate(-0.30);
          ctx.translate(-W / 2, -H / 2);
          var fs = Math.max(11, H * 0.030);
          ctx.font = '600 ' + Math.round(fs) + 'px "Archivo", sans-serif';
          try { ctx.letterSpacing = '1px'; } catch (e) {}
          ctx.fillStyle = mono ? 'rgba(150,150,150,' + (0.13 * wp).toFixed(3) + ')' : hexToRgbaAnim(o.ink, 0.10 * wp);
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
          var unit = 'ICARO MIRANDA    •    ';
          var uw = ctx.measureText(unit).width || 200;
          var rowH = fs * 2.6;
          var driftY = (p * rowH * 4) % rowH;
          var rows = Math.ceil((H * 1.7) / rowH) + 2;
          var cols = Math.ceil((W * 1.7) / uw) + 1;
          for (var ry = 0; ry < rows; ry++) {
            var yy = -H * 0.35 + ry * rowH + driftY;
            var off = (ry % 2) * uw * 0.5 - ((p * uw * 2) % uw);
            for (var cx2 = 0; cx2 < cols; cx2++) ctx.fillText(unit, -W * 0.35 + off + cx2 * uw, yy);
          }
          ctx.restore();
        }

        // Grade curvada (some sob o papel de parede e enfraquece no fundo do mergulho)
        if (o.gradeOn) {
          var gA = (0.05 + 0.17 * (o.gradeLevel / 100)) * (1 - wp) * (1 - 0.55 * dive);
          if (gA > 0.004) drawCurvedGrid(ctx, W, H, mono ? '#CFCFCF' : o.ink, gA, Math.sin(p * Math.PI * 2) * W * 0.004);
        }

        // Luz cinza suave à esquerda
        var lx = W * 0.14, ly = H * 0.40, lr = Math.max(W, H) * 0.52;
        var lg2 = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr);
        lg2.addColorStop(0, mono ? 'rgba(255,255,255,0.10)' : hexToRgbaAnim(o.accent, 0.10));
        lg2.addColorStop(1, mono ? 'rgba(255,255,255,0)' : hexToRgbaAnim(o.accent, 0));
        ctx.fillStyle = lg2;
        ctx.fillRect(0, 0, W, H);

        // Poeira o tempo todo: pontinhos finos e bokeh desfocado flutuando devagar
        if (o.bokehOn) {
          var lvB = o.bokehLevel / 100;
          var nB = Math.floor(P_IDUST.length * (0.25 + 0.75 * lvB));
          for (var di = 0; di < nB; di++) {
            var dd2 = P_IDUST[di];
            var dxp = fxWrap(dd2.x + Math.sin(p * Math.PI * 2 + dd2.ph) * 0.012) * W;
            var dyp = fxWrap(dd2.y + Math.cos(p * Math.PI * 2 + dd2.ph * 1.7) * 0.010) * H;
            var twA = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(p * Math.PI * 2 * dd2.k + dd2.ph));
            var aB = (mono ? (0.10 + 0.50 * lvB) : (0.08 + 0.40 * lvB)) * twA * dd2.a;
            if (dd2.bk) {
              var rr = dd2.r * (H / 900) * (0.8 + 0.5 * lvB);
              var bkc = mono ? '255,255,255' : null;
              var rg = ctx.createRadialGradient(dxp, dyp, 0, dxp, dyp, rr);
              if (bkc) {
                rg.addColorStop(0, 'rgba(' + bkc + ',' + (aB * 0.8).toFixed(3) + ')');
                rg.addColorStop(1, 'rgba(' + bkc + ',0)');
              } else {
                var bcol = di % 3 === 0 ? o.accent : o.ink;
                rg.addColorStop(0, hexToRgbaAnim(bcol, aB * 0.8));
                rg.addColorStop(1, hexToRgbaAnim(bcol, 0));
              }
              ctx.fillStyle = rg;
              ctx.beginPath(); ctx.arc(dxp, dyp, rr, 0, Math.PI * 2); ctx.fill();
            } else {
              ctx.fillStyle = mono ? 'rgba(255,255,255,' + aB.toFixed(3) + ')' : hexToRgbaAnim(o.ink, aB);
              ctx.beginPath(); ctx.arc(dxp, dyp, dd2.r * (H / 900), 0, Math.PI * 2); ctx.fill();
            }
          }
        }

        // Medidas da marca: monograma im + ICARO / nome, nas fontes escolhidas
        var S = H * 0.36;
        var monoFont = '800 ' + Math.round(S) + 'px "Baloo 2", sans-serif';
        var vemPx = S * 0.46, mirPx = S * 0.485;
        var vemFont = 'italic ' + currentImBold.weight + ' ' + Math.round(vemPx) + 'px "' + currentImBold.family + '", sans-serif';
        var mirFont = 'italic ' + currentImLight.weight + ' ' + Math.round(mirPx) + 'px "' + currentImLight.family + '", sans-serif';
        var line1 = 'ICARO';
        var line2 = currentMain.trim() ? caseTextIM(currentMain.trim()) : 'MIRANDA';
        ctx.textBaseline = 'alphabetic';
        ctx.font = monoFont;
        try { ctx.letterSpacing = Math.round(-S * 0.085) + 'px'; } catch (e) {}
        var monoW = ctx.measureText('im').width;
        ctx.font = vemFont;
        try { ctx.letterSpacing = '1px'; } catch (e) {}
        var w1 = ctx.measureText(line1).width;
        ctx.font = mirFont;
        try { ctx.letterSpacing = '2px'; } catch (e) {}
        var w2 = ctx.measureText(line2).width;
        var gap = S * 0.17;
        var groupW = monoW + gap + Math.max(w1, w2);
        var fit = Math.min(1, (W * 0.88) / groupW, (H * 0.66) / S);
        var monoCx = -groupW / 2 + monoW / 2;
        var monoBase = S * 0.30;
        var textX = -groupW / 2 + monoW + gap;
        var line1Base = -S * 0.04;
        var line2Base = line1Base + mirPx * 1.02;

        // Gradiente metálico do monograma (prata no modo vídeo; tons da cor das letras no modo colorido)
        var mg = ctx.createLinearGradient(0, monoBase - S * 0.88, 0, monoBase + S * 0.12);
        if (mono) {
          mg.addColorStop(0, '#FAFAFA');
          mg.addColorStop(0.35, '#D9D9D9');
          mg.addColorStop(0.62, '#9A9A9A');
          mg.addColorStop(1, '#5F5F5F');
        } else {
          mg.addColorStop(0, mixHex(o.ink, '#FFFFFF', 0.62));
          mg.addColorStop(0.35, mixHex(o.ink, '#FFFFFF', 0.22));
          mg.addColorStop(0.62, o.ink);
          mg.addColorStop(1, mixHex(o.ink, '#000000', 0.45));
        }

        // Câmera: aproximação lenta, mergulho nas letras com desfoque e retorno nítido
        var push = 0.10 * sstep(0, 0.26, p) * (1 - sstep(0.72, 1, p));
        var zz = (1 + push) * (1 + 3.3 * dive) * fit;
        var panX = Math.sin(p * Math.PI * 4) * W * 0.018 * dive;
        var panY = Math.sin(p * Math.PI * 4 + 1.3) * H * 0.014 * dive;
        var blurT = 15 * dive * (H / 900);
        var monoHidden = !!(typeof imLayerState !== 'undefined' && imLayerState && imLayerState.mono && imLayerState.mono.hidden);
        var dotHidden = !!(typeof imLayerState !== 'undefined' && imLayerState && imLayerState.dot && imLayerState.dot.hidden);

        if (logoA > 0.01) {
          ctx.save();
          ctx.globalAlpha = logoA;
          ctx.translate(W / 2 + panX, H / 2 + panY);
          ctx.scale(zz, zz);
          ctx.translate(0, -S * 0.03);
          // Fantasma gigante e desfocado no fundo do mergulho (o túnel abstrato)
          if (dive > 0.45 && !monoHidden) {
            ctx.save();
            ctx.globalAlpha = logoA * ((dive - 0.45) / 0.55) * 0.38;
            try { ctx.filter = 'blur(' + (30 * (H / 900) / Math.max(zz, 1)).toFixed(1) + 'px)'; } catch (e) {}
            ctx.translate(Math.sin(p * Math.PI * 4 + 0.7) * S * 0.22, Math.cos(p * Math.PI * 4) * S * 0.16);
            ctx.scale(2.15, 2.15);
            ctx.font = monoFont;
            try { ctx.letterSpacing = Math.round(-S * 0.085) + 'px'; } catch (e) {}
            ctx.textAlign = 'center';
            ctx.fillStyle = mg;
            ctx.fillText('im', monoCx, monoBase);
            ctx.restore();
          }
          if (blurT > 0.3) {
            try { ctx.filter = 'blur(' + (blurT / Math.max(zz, 1)).toFixed(1) + 'px)'; } catch (e) {}
          }
          if (!monoHidden) {
            ctx.save();
            ctx.shadowColor = 'rgba(0,0,0,0.55)';
            ctx.shadowBlur = S * 0.15;
            ctx.shadowOffsetY = S * 0.03;
            ctx.font = monoFont;
            try { ctx.letterSpacing = Math.round(-S * 0.085) + 'px'; } catch (e) {}
            ctx.textAlign = 'center';
            ctx.fillStyle = mg;
            ctx.fillText('im', monoCx, monoBase);
            ctx.restore();
            if (!dotHidden) {
              ctx.fillStyle = accent;
              ctx.beginPath();
              ctx.ellipse(monoCx - S * 0.31, monoBase - S * 0.88, S * 0.145, S * 0.105, -0.32, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.textAlign = 'left';
          ctx.fillStyle = ink;
          ctx.font = vemFont;
          try { ctx.letterSpacing = '1px'; } catch (e) {}
          ctx.fillText(line1, textX, line1Base);
          ctx.font = mirFont;
          try { ctx.letterSpacing = '2px'; } catch (e) {}
          ctx.fillText(line2, textX, line2Base);
          ctx.restore();
        }

        // Telas da palavra triplicada, alternando o nome e ICARO
        if (t1 > 0.01) drawTripleWord(ctx, W / 2, H / 2, line2, Math.min(H * 0.30, W * 0.19), ink, t1 * 0.97, W * 0.9, currentImBold.family);
        if (t2 > 0.01) drawTripleWord(ctx, W / 2, H / 2, 'ICARO', Math.min(H * 0.30, W * 0.19), ink, t2 * 0.97, W * 0.9, currentImBold.family);

        // Vinheta escurecendo os cantos
        var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.40, W / 2, H / 2, Math.max(W, H) * 0.76);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, 'rgba(0,0,0,' + (mono ? '0.62' : '0.45') + ')');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);
      }

      function drawFxFrame() {
        if (!loopCtx || !loopW || !loopH) return;
        var ctx = loopCtx, W = loopW, H = loopH, t = fxTime;
        // Cena Loop Ícaro: o canvas desenha a cena inteira (fundo, grade, poeira, marca e palavras)
        if (visualScene === 'icaro') {
          drawIcaroScene(ctx, W, H, (t % ICARO_CYCLE_S) / ICARO_CYCLE_S, icaroOpts());
          return;
        }
        var spd = 3000 / (animDuration || 3000);
        var accent = currentColors.accent, ink = currentColors.ink;
        var i, n, lv, a;
        // Fundo: a cor ou o gradiente escolhidos, com o brilho do palco no topo
        if (bgStyle && bgStyle.type === 'grad') {
          var lg = ctx.createLinearGradient(0, 0, W * 0.3, H);
          lg.addColorStop(0, bgStyle.c1);
          lg.addColorStop(1, bgStyle.c2);
          ctx.fillStyle = lg;
        } else {
          ctx.fillStyle = currentColors.bg;
        }
        ctx.fillRect(0, 0, W, H);
        var glow = ctx.createRadialGradient(W / 2, -H * 0.12, 10, W / 2, -H * 0.12, Math.max(W, H) * 0.78);
        glow.addColorStop(0, hexToRgbaAnim(accent, 0.30));
        glow.addColorStop(1, hexToRgbaAnim(accent, 0));
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        // Grade curvada em perspectiva, respirando devagar atrás da logo
        if (fxState.grade.on) {
          drawCurvedGrid(ctx, W, H, ink, 0.06 + 0.22 * (fxState.grade.level / 100), Math.sin(t * 0.35 * spd) * W * 0.004);
        }
        // Estrelas cintilando
        if (fxState.estrelas.on) {
          lv = fxState.estrelas.level / 100;
          n = Math.floor(P_STAR.length * lv);
          for (i = 0; i < n; i++) {
            var st = P_STAR[i];
            a = (0.10 + 0.45 * lv) * (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * st.sp * spd + st.ph)));
            ctx.save();
            ctx.translate(st.x * W, st.y * H);
            ctx.rotate(Math.PI / 4);
            ctx.fillStyle = hexToRgbaAnim(ink, a);
            ctx.fillRect(-st.r, -st.r * 0.32, st.r * 2, st.r * 0.64);
            ctx.fillRect(-st.r * 0.32, -st.r, st.r * 0.64, st.r * 2);
            ctx.restore();
          }
        }
        // Formas geométricas flutuando e girando devagar
        if (fxState.formas.on) {
          lv = fxState.formas.level / 100;
          n = Math.max(2, Math.floor(P_SHAPE.length * lv));
          ctx.lineWidth = 1.6;
          for (i = 0; i < n; i++) {
            var sh = P_SHAPE[i];
            a = 0.05 + 0.22 * lv;
            ctx.save();
            ctx.translate(sh.x * W, sh.y * H + Math.sin(t * 0.4 * spd + sh.ph) * 10);
            ctx.rotate(sh.rot + t * sh.vr * spd);
            ctx.strokeStyle = hexToRgbaAnim(i % 3 === 0 ? accent : ink, a);
            ctx.beginPath();
            if (sh.ty === 0) { ctx.arc(0, 0, sh.s * 0.5, 0, Math.PI * 2); }
            else if (sh.ty === 1) { ctx.moveTo(0, -sh.s * 0.55); ctx.lineTo(sh.s * 0.5, sh.s * 0.42); ctx.lineTo(-sh.s * 0.5, sh.s * 0.42); ctx.closePath(); }
            else if (sh.ty === 2) { ctx.rect(-sh.s * 0.42, -sh.s * 0.42, sh.s * 0.84, sh.s * 0.84); }
            else { ctx.arc(0, 0, sh.s * 0.5, 0, Math.PI * 1.5); }
            ctx.stroke();
            ctx.restore();
          }
        }
        // Feixes de luz do palco varrendo a tela (triângulos em camadas)
        if (fxState.feixes.on) {
          lv = fxState.feixes.level / 100;
          var beams = [0.16, 0.5, 0.84];
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          for (i = 0; i < beams.length; i++) {
            var bx = beams[i] * W;
            var sweep = Math.sin(t * 0.55 * spd + i * 2.1) * W * 0.16;
            var halfTop = W * 0.012;
            var halfBot = W * (0.045 + 0.085 * lv);
            for (var layer = 0; layer < 3; layer++) {
              var shrink = 1 - layer * 0.30;
              ctx.fillStyle = hexToRgbaAnim(accent, 0.05 + 0.075 * lv);
              ctx.beginPath();
              ctx.moveTo(bx - halfTop * shrink, -H * 0.04);
              ctx.lineTo(bx + halfTop * shrink, -H * 0.04);
              ctx.lineTo(bx + sweep + halfBot * shrink, H * 1.02);
              ctx.lineTo(bx + sweep - halfBot * shrink, H * 1.02);
              ctx.closePath();
              ctx.fill();
            }
            ctx.fillStyle = hexToRgbaAnim(accent, 0.20 + 0.30 * lv);
            ctx.beginPath();
            ctx.arc(bx, -H * 0.02, 5 + 5 * lv, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        // Poeira dourada descendo e brilhando
        if (fxState.poeira.on) {
          lv = fxState.poeira.level / 100;
          n = Math.floor(P_DUST.length * lv);
          for (i = 0; i < n; i++) {
            var d = P_DUST[i];
            a = (0.12 + 0.50 * lv) * (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * d.tw * spd + d.ph)));
            ctx.fillStyle = hexToRgbaAnim(accent, a);
            ctx.beginPath();
            ctx.arc(fxWrap(d.x + t * d.vx * spd) * W, fxWrap(d.y + t * d.vy * spd) * H, d.r * (0.7 + 0.6 * lv), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Partículas flutuando pra cima
        if (fxState.particulas.on) {
          lv = fxState.particulas.level / 100;
          n = Math.floor(P_PART.length * lv);
          for (i = 0; i < n; i++) {
            var p = P_PART[i];
            a = (0.06 + 0.30 * lv) * (0.6 + 0.4 * Math.sin(t * 0.9 * spd + p.ph));
            ctx.fillStyle = hexToRgbaAnim(ink, a);
            ctx.beginPath();
            ctx.arc(fxWrap(p.x + Math.sin(t * 0.6 * spd + p.ph) * 0.006) * W, fxWrap(p.y - t * p.s * spd) * H, p.r * (0.7 + 0.7 * lv), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Poeira bokeh: bolhas suaves desfocadas subindo e cintilando
        if (fxState.bokeh.on) {
          lv = fxState.bokeh.level / 100;
          n = Math.floor(P_BOKEH.length * lv);
          for (i = 0; i < n; i++) {
            var bk2 = P_BOKEH[i];
            var bx2 = fxWrap(bk2.x + Math.sin(t * 0.24 * spd + bk2.ph) * 0.008) * W;
            var by2 = fxWrap(bk2.y - t * bk2.s * spd) * H;
            var twB = 0.55 + 0.45 * Math.sin(t * bk2.tw * spd + bk2.ph);
            var ba2 = (0.05 + 0.15 * lv) * twB;
            var brad = bk2.r * (0.8 + 0.5 * lv);
            var bcol2 = bk2.ac ? accent : ink;
            if (brad < 4) {
              ctx.fillStyle = hexToRgbaAnim(bcol2, Math.min(1, ba2 * 2.2));
              ctx.beginPath(); ctx.arc(bx2, by2, brad, 0, Math.PI * 2); ctx.fill();
            } else {
              var bg2 = ctx.createRadialGradient(bx2, by2, 0, bx2, by2, brad);
              bg2.addColorStop(0, hexToRgbaAnim(bcol2, ba2));
              bg2.addColorStop(1, hexToRgbaAnim(bcol2, 0));
              ctx.fillStyle = bg2;
              ctx.beginPath(); ctx.arc(bx2, by2, brad, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
        // Ondas de som: barras de equalizador na base da tela
        if (fxState.ondas.on) {
          lv = fxState.ondas.level / 100;
          var bars = 56, bw = W / bars, maxH = H * (0.04 + 0.17 * lv);
          for (i = 0; i < bars; i++) {
            var v = Math.abs(Math.sin(t * 2.3 * spd + i * 0.52) * 0.62 + Math.sin(t * 3.9 * spd + i * 0.21) * 0.38);
            var h = (0.10 + 0.90 * v) * maxH;
            ctx.fillStyle = hexToRgbaAnim(accent, 0.16 + 0.34 * lv);
            ctx.fillRect(i * bw + bw * 0.18, H - h, bw * 0.64, h);
          }
        }
        // Palavra triplicada ao fundo: contorno, sólido, contorno — alternando o nome e ICARO
        if (fxState.palavra3.on) {
          var lv3 = fxState.palavra3.level / 100;
          var cyc3 = 11, lt3 = t % cyc3, idx3 = Math.floor(t / cyc3);
          var env3 = sstep(0, 1, lt3) * (1 - sstep(4.4, 5.4, lt3));
          if (env3 > 0.01) {
            var word3 = idx3 % 2 === 0 ? (currentMain.trim() ? caseTextIM(currentMain.trim()) : 'MIRANDA') : 'ICARO';
            drawTripleWord(ctx, W / 2, H * 0.46, word3, Math.min(H * 0.24, W * 0.16), ink, env3 * (0.25 + 0.55 * lv3), W * 0.92, currentImBold.family);
          }
        }
      }

      function fxLoop(ts) {
        if (!loopView || loopView.hidden) { fxRaf = null; fxLast = 0; return; }
        if (!fxLast) fxLast = ts;
        var dt = Math.min((ts - fxLast) / 1000, 0.05);
        fxLast = ts;
        if (!visualPaused) { fxTime += dt; drawFxFrame(); }
        fxRaf = requestAnimationFrame(fxLoop);
      }
      function sizeLoopCanvas() {
        if (!loopView || !loopCtx) return;
        var w = loopView.clientWidth, h = loopView.clientHeight;
        if (!w || !h) return;
        var dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        loopW = w; loopH = h;
        loopCanvas.width = Math.round(w * dpr);
        loopCanvas.height = Math.round(h * dpr);
        loopCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      // Reaplica as camadas (posição/escala/rotação/visibilidade) nos clones do visual, na escala deles
      function fixCloneLayers(clone, kind) {
        var F = parseFloat(getComputedStyle(clone).fontSize) || 100;
        if (kind === 'im') {
          IM_LAYER_KEYS.forEach(function (k) {
            var el = clone.querySelector('[data-im-layer="' + k + '"]');
            var L = imLayerState[k];
            if (!el || !L) return;
            var base = k === 'mono' ? ' skewX(-6deg)' : '';
            el.style.transform = 'translate(' + (L.dx * F).toFixed(1) + 'px,' + (L.dy * F).toFixed(1) + 'px) rotate(' + (L.r || 0) + 'deg) scale(' + (L.s || 1) + ')' + base;
            el.style.display = L.hidden ? 'none' : (k === 'dot' ? 'block' : '');
          });
        } else {
          LAYER_KEYS.forEach(function (k) {
            var el = clone.querySelector('[data-layer="' + k + '"]');
            var L = layerState[k];
            if (!el || !L) return;
            el.style.transform = 'translate(' + (L.dx * F).toFixed(1) + 'px,' + (L.dy * F).toFixed(1) + 'px) rotate(' + (L.r || 0) + 'deg) scale(' + (L.s || 1) + ')';
            el.style.display = L.hidden ? 'none' : '';
          });
        }
      }
      function fixAllCloneLayers() {
        if (!loopSlot) return;
        Array.prototype.forEach.call(loopSlot.children, function (wrap) {
          var clone = wrap.firstElementChild;
          if (clone) fixCloneLayers(clone, wrap.dataset.sceneKind);
        });
      }
      function makeLoopScene(kind) {
        var wrap = document.createElement('div');
        wrap.className = 'loop-scene';
        wrap.dataset.sceneKind = kind;
        var src = kind === 'im' ? document.getElementById('im-lockup') : heroLockup;
        if (!src) return wrap;
        var clone = src.cloneNode(true);
        clone.removeAttribute('id');
        clone.setAttribute('aria-hidden', 'true');
        wrap.appendChild(clone);
        return wrap;
      }
      function buildLoopScenes() {
        if (!loopSlot) return;
        loopSlot.innerHTML = '';
        if (sceneTimer) { clearInterval(sceneTimer); sceneTimer = null; }
        var kinds = [];
        if (visualScene === 'principal' || visualScene === 'alternando') kinds.push('principal');
        if (visualScene === 'im' || visualScene === 'alternando') kinds.push('im');
        var wraps = kinds.map(makeLoopScene);
        wraps.forEach(function (w, i) { w.classList.toggle('active', i === 0); loopSlot.appendChild(w); });
        if (visualScene === 'alternando' && wraps.length > 1) {
          var idx = 0;
          sceneTimer = setInterval(function () {
            idx = (idx + 1) % wraps.length;
            wraps.forEach(function (w, i) { w.classList.toggle('active', i === idx); });
          }, Math.max(4000, (animDuration || 3000) * 2));
        }
      }

      function pokeLoopControls() {
        if (!loopView) return;
        loopView.classList.remove('controls-hidden');
        if (controlsTimer) clearTimeout(controlsTimer);
        controlsTimer = setTimeout(function () { loopView.classList.add('controls-hidden'); }, 3400);
      }
      function requestWakeLockFx() {
        if (!('wakeLock' in navigator)) return;
        try {
          var p = navigator.wakeLock.request('screen');
          if (p && p.then) p.then(function (w) { wakeLockObj = w; }, function () {});
        } catch (e) {}
      }
      function openVisual() {
        if (!loopView) return;
        visualPaused = false;
        loopView.classList.remove('fx-paused');
        var pb = document.getElementById('loop-pause');
        if (pb) { pb.textContent = 'Pausar visual'; pb.setAttribute('aria-pressed', 'false'); }
        loopView.hidden = false;
        document.body.classList.add('visual-open');
        buildLoopScenes();
        sizeLoopCanvas();
        fxTime = 0; fxLast = 0;
        drawFxFrame();
        requestAnimationFrame(function () { fixAllCloneLayers(); });
        if (loopView.requestFullscreen) {
          try { var pr = loopView.requestFullscreen(); if (pr && pr.catch) pr.catch(function () {}); } catch (e) {}
        }
        requestWakeLockFx();
        pokeLoopControls();
        if (!reduceMotionFx) {
          if (fxRaf) cancelAnimationFrame(fxRaf);
          fxRaf = requestAnimationFrame(fxLoop);
        }
      }
      function closeVisual() {
        if (!loopView) return;
        if (fxRaf) { cancelAnimationFrame(fxRaf); fxRaf = null; }
        if (sceneTimer) { clearInterval(sceneTimer); sceneTimer = null; }
        if (controlsTimer) { clearTimeout(controlsTimer); controlsTimer = null; }
        loopView.hidden = true;
        loopView.classList.remove('controls-hidden');
        document.body.classList.remove('visual-open');
        if (loopSlot) loopSlot.innerHTML = '';
        if (document.fullscreenElement) {
          try { var px = document.exitFullscreen(); if (px && px.catch) px.catch(function () {}); } catch (e) {}
        }
        if (wakeLockObj) { try { wakeLockObj.release(); } catch (e) {} wakeLockObj = null; }
      }
      var openVisualBtn = document.getElementById('open-visual');
      if (openVisualBtn) openVisualBtn.addEventListener('click', openVisual);
      var loopCloseBtn = document.getElementById('loop-close');
      if (loopCloseBtn) loopCloseBtn.addEventListener('click', function (e) { e.stopPropagation(); closeVisual(); });
      var loopPauseBtn = document.getElementById('loop-pause');
      if (loopPauseBtn) loopPauseBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        visualPaused = !visualPaused;
        loopView.classList.toggle('fx-paused', visualPaused);
        loopPauseBtn.textContent = visualPaused ? 'Retomar visual' : 'Pausar visual';
        loopPauseBtn.setAttribute('aria-pressed', visualPaused ? 'true' : 'false');
        pokeLoopControls();
      });
      var loopSwitchBtn = document.getElementById('loop-switch');
      if (loopSwitchBtn) loopSwitchBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        visualScene = visualScene === 'principal' ? 'im' : (visualScene === 'im' ? 'alternando' : (visualScene === 'alternando' ? 'icaro' : 'principal'));
        syncVisualUI();
        saveState();
        buildLoopScenes();
        requestAnimationFrame(function () { fixAllCloneLayers(); });
        pokeLoopControls();
      });
      // ---------- Gravar a cena Loop Ícaro em vídeo (MP4 se o navegador permitir; senão WebM — um ciclo completo) ----------
      var dlIcaroBtn = document.getElementById('dl-icaro-video');
      var icaroNote = document.getElementById('icaro-note');
      var icaroNoteOriginal = icaroNote ? icaroNote.textContent : '';
      if (dlIcaroBtn) dlIcaroBtn.addEventListener('click', function () {
        if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
          if (icaroNote) icaroNote.textContent = 'Este navegador não grava vídeo por aqui. Abra o visual em tela cheia na cena Loop Ícaro e grave a tela do celular com ele rodando.';
          exportError('Este navegador não grava vídeo por aqui. Abra o visual em tela cheia na cena Loop Ícaro e grave a tela do celular.');
          return;
        }
        var label = dlIcaroBtn.innerHTML;
        dlIcaroBtn.disabled = true;
        dlIcaroBtn.textContent = 'Gravando o Loop Ícaro…';
        exportShow('Gravando o Loop Ícaro…', 0);
        document.fonts.ready.then(function () {
          return Promise.all([
            document.fonts.load('800 100px "Baloo 2"'),
            document.fonts.load('italic ' + currentImBold.weight + ' 100px "' + currentImBold.family + '"'),
            document.fonts.load('italic ' + currentImLight.weight + ' 100px "' + currentImLight.family + '"')
          ]);
        }).then(function () {
          var W = 1600, H = 900, DUR = ICARO_CYCLE_S * 1000;
          var canvas = document.createElement('canvas');
          canvas.width = W; canvas.height = H;
          var ctx = canvas.getContext('2d');
          var opts = icaroOpts();
          drawIcaroScene(ctx, W, H, 0, opts);
          var stream = canvas.captureStream(30);
          var mime = '';
          // v5.3: MP4 primeiro quando o navegador grava MP4; onde não há, WebM como antes.
          ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].forEach(function (m) {
            if (!mime && window.MediaRecorder.isTypeSupported(m)) mime = m;
          });
          var isMp4 = mime.indexOf('mp4') >= 0;
          var rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 6000000 } : { videoBitsPerSecond: 6000000 });
          var chunks = [];
          rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onerror = function () {
            dlIcaroBtn.disabled = false;
            dlIcaroBtn.innerHTML = label;
            exportError('A gravação do Loop Ícaro falhou no meio. Tente de novo — se continuar, feche outras abas e tente outra vez.');
          };
          rec.onstop = function () {
            if (!chunks.length) {
              dlIcaroBtn.disabled = false;
              dlIcaroBtn.innerHTML = label;
              exportError('A gravação terminou sem vídeo. Tente de novo — se continuar, feche outras abas e tente outra vez.');
              return;
            }
            var blob = new Blob(chunks, { type: mime || 'video/webm' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = slugifyName(logoDisplayName()) + '-loop-icaro' + (isMp4 ? '.mp4' : '.webm');
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
            dlIcaroBtn.disabled = false;
            dlIcaroBtn.innerHTML = label;
            exportDone('Vídeo do Loop Ícaro baixado (' + (isMp4 ? 'MP4' : 'WebM') + '): um ciclo completo de ' + ICARO_CYCLE_S + 's que fecha o loop sem corte.');
            if (icaroNote) {
              icaroNote.textContent = 'Vídeo do Loop Ícaro baixado: um ciclo completo de ' + ICARO_CYCLE_S + ' segundos que termina no mesmo quadro em que começa — no player ou editor, ative a repetição (loop) pra ele tocar sem parar.';
              setTimeout(function () { icaroNote.textContent = icaroNoteOriginal; }, 9000);
            }
          };
          var start = null;
          function frame(ts) {
            if (start === null) start = ts;
            var elapsed = ts - start;
            var pr = Math.min(elapsed / DUR, 1);
            exportProgress(pr, 'Gravando o Loop Ícaro…');
            drawIcaroScene(ctx, W, H, pr % 1, opts);
            if (elapsed < DUR) {
              requestAnimationFrame(frame);
            } else {
              drawIcaroScene(ctx, W, H, 0, opts);
              exportProgress(1, 'Fechando o vídeo…');
              setTimeout(function () { if (rec.state !== 'inactive') rec.stop(); }, 120);
            }
          }
          rec.start(200);
          requestAnimationFrame(frame);
        }).catch(function () {
          dlIcaroBtn.disabled = false;
          dlIcaroBtn.innerHTML = label;
          exportError('Não deu pra gravar o Loop Ícaro. Tente de novo — se continuar, feche outras abas e tente outra vez.');
        });
      });

      if (loopView) {
        loopView.addEventListener('pointermove', pokeLoopControls);
        loopView.addEventListener('pointerdown', pokeLoopControls);
      }
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && loopView && !loopView.hidden && !document.fullscreenElement) closeVisual();
      });
      document.addEventListener('visibilitychange', function () {
        if (!document.hidden && loopView && !loopView.hidden) requestWakeLockFx();
      });
      window.addEventListener('resize', function () {
        if (loopView && !loopView.hidden) { sizeLoopCanvas(); drawFxFrame(); fixAllCloneLayers(); }
      });

      // ---------- Duas logos, uma de cada vez (abas) + barra fixa ----------
      function applyLogoTab() {
        document.body.setAttribute('data-logo', activeLogo);
        document.querySelectorAll('[data-logo-tab]').forEach(function (b) {
          b.setAttribute('aria-pressed', b.dataset.logoTab === activeLogo ? 'true' : 'false');
        });
        saveState();
      }
      document.querySelectorAll('[data-logo-tab]').forEach(function (b) {
        b.addEventListener('click', function () {
          activeLogo = b.dataset.logoTab;
          applyLogoTab();
          if (window.markFlowStep) window.markFlowStep(1);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      });
      window.addEventListener('resize', function () { if (typeof applyAllImLayers === 'function') applyAllImLayers(); });

      function downloadIMFile(btn) {
        if (btn) btn.disabled = true;
        document.fonts.ready.then(function () {
          return Promise.all([
            document.fonts.load('800 100px "Baloo 2"'),
            document.fonts.load('italic ' + currentImBold.weight + ' 100px "' + currentImBold.family + '"'),
            document.fonts.load('italic ' + currentImLight.weight + ' 100px "' + currentImLight.family + '"')
          ]);
        }).then(function () {
          downloadCanvas(renderIMLogo(), slugifyName(logoDisplayName()) + '-vem-com-miranda-im.png');
          if (btn) btn.disabled = false;
        }).catch(function () { if (btn) btn.disabled = false; exportError('Não deu pra gerar o PNG da logo IM. Tente de novo — se continuar, feche outras abas e tente outra vez.'); });
      }
      var dlImBtn = document.getElementById('dl-im');
      if (dlImBtn) dlImBtn.addEventListener('click', function () { downloadIMFile(dlImBtn); });
      var stickyDl = document.getElementById('sticky-dl');
      if (stickyDl) stickyDl.addEventListener('click', function () {
        if (activeLogo === 'im') { downloadIMFile(stickyDl); return; }
        stickyDl.disabled = true;
        document.fonts.ready.then(function () {
          return Promise.all([
            document.fonts.load(currentDisplay.weight + ' 100px "' + currentDisplay.family + '"'),
            document.fonts.load(currentScript.weight + ' 100px "' + currentScript.family + '"')
          ]);
        }).then(function () {
          downloadCanvas(renderLogo('dark'), slugifyName(logoDisplayName()) + '-principal.png');
          stickyDl.disabled = false;
        }).catch(function () { stickyDl.disabled = false; exportError('Não deu pra gerar o PNG. Tente de novo — se continuar, feche outras abas e tente outra vez.'); });
      });

      // ---------- Edição pronta “Noite azul” (montada nesta atualização) ----------
      function applyMyEdit() {
        activeLogo = 'principal';
        applyLogoTab();
        var anton = document.querySelector('[data-font-group="display"] [data-family="Anton"]');
        if (anton) anton.click();
        var pac = document.querySelector('[data-font-group="script"] [data-family="Pacifico"]');
        if (pac) pac.click();
        bgStyle = { type: 'solid' };
        stageMode = 'stage';
        var preset = document.querySelector('[data-preset="meianoite"]');
        if (preset) preset.click();
        applyStageBg();
        layerState.estrela.hidden = false;
        applyLayer('estrela');
        syncLayerUI();
        var form = document.querySelector('[data-anim="formacao"]');
        if (form) form.click();
        selectedVariation = 'minha';
        highlightVarCards();
        saveState();
      }
      var myEditBtn = document.getElementById('apply-myedit');
      if (myEditBtn) myEditBtn.addEventListener('click', function (e) { e.stopPropagation(); applyMyEdit(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

      // ---------- Novas variações em PNG ----------
      function fitFont(ctx, text, family, weight, maxW, startPx, italic) {
        var px = startPx;
        while (px > 18) { ctx.font = (italic ? 'italic ' : '') + weight + ' ' + px + 'px "' + family + '", sans-serif'; if (ctx.measureText(text).width <= maxW || !text) break; px -= 6; }
        return px;
      }
      function baseCanvas(W, H, bg) { var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d'); if (bg) { x.fillStyle = bg; x.fillRect(0, 0, W, H); } return [c, x]; }
      function renderHorizontal() {
        var r = baseCanvas(2400, 900, currentColors.bg), c = r[0], x = r[1];
        x.textBaseline = 'middle';
        x.fillStyle = currentColors.accent; x.beginPath(); x.ellipse(330, 300, 95, 70, -0.32, 0, Math.PI * 2); x.fill();
        x.fillStyle = currentColors.ink; x.textAlign = 'center'; x.font = '800 430px "Baloo 2", sans-serif';
        try { x.letterSpacing = '-26px'; } catch (e) {}
        x.fillText((window.MONO || 'im'), 430, 500);
        x.textAlign = 'left'; try { x.letterSpacing = '6px'; } catch (e) {}
        var top = caseText(currentTop.trim() || 'VEM AÍ');
        fitFont(x, top, currentDisplay.family, effDisplayWeight(), 1500, 210, textFmt.topItalic);
        x.fillStyle = currentColors.ink; x.fillText(top, 760, 360);
        var nm = (currentPrefix.trim() ? currentPrefix.trim() + ' ' : '') + (currentMain.trim() || 'Miranda');
        x.font = (textFmt.mainItalic ? 'italic ' : '') + effScriptWeight() + ' 190px "' + currentScript.family + '", cursive';
        x.fillStyle = currentColors.accent; x.fillText(caseText(nm), 760, 580);
        return c;
      }
      function renderVertical() {
        var r = baseCanvas(1400, 1600, currentColors.bg), c = r[0], x = r[1];
        x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillStyle = currentColors.accent; x.beginPath(); x.ellipse(560, 250, 110, 80, -0.32, 0, Math.PI * 2); x.fill();
        x.fillStyle = currentColors.ink; x.font = '800 560px "Baloo 2", sans-serif';
        try { x.letterSpacing = '-34px'; } catch (e) {}
        x.fillText((window.MONO || 'im'), 700, 560);
        try { x.letterSpacing = '10px'; } catch (e) {}
        var full = caseText(logoDisplayName().toUpperCase());
        fitFont(x, full, currentDisplay.family, effDisplayWeight(), 1180, 120, textFmt.topItalic);
        x.fillText(full, 700, 1020);
        x.strokeStyle = currentColors.accent; x.lineWidth = 8; x.beginPath(); x.moveTo(420, 1140); x.lineTo(980, 1140); x.stroke();
        x.font = '400 64px "Archivo", sans-serif'; x.fillStyle = currentColors.accent; x.fillText('★', 700, 1260);
        return c;
      }
      function renderSymbolOnly() {
        var r = baseCanvas(1200, 1200, currentColors.bg), c = r[0], x = r[1];
        x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillStyle = currentColors.accent; x.beginPath(); x.ellipse(400, 330, 130, 95, -0.32, 0, Math.PI * 2); x.fill();
        x.fillStyle = currentColors.ink; x.font = '800 680px "Baloo 2", sans-serif';
        try { x.letterSpacing = '-40px'; } catch (e) {}
        x.fillText((window.MONO || 'im'), 600, 640);
        return c;
      }
      function renderWordmark() {
        var r = baseCanvas(2400, 900, null), c = r[0], x = r[1];
        x.textAlign = 'center'; x.textBaseline = 'middle';
        var top = caseText(currentTop.trim() || 'VEM AÍ');
        fitFont(x, top, currentDisplay.family, effDisplayWeight(), 2100, 300, textFmt.topItalic);
        x.fillStyle = currentColors.ink; x.fillText(top, 1200, 300);
        var nm = (currentPrefix.trim() ? currentPrefix.trim() + ' ' : '') + (currentMain.trim() || 'Miranda');
        x.font = (textFmt.mainItalic ? 'italic ' : '') + effScriptWeight() + ' 260px "' + currentScript.family + '", cursive';
        x.fillStyle = currentColors.accent; x.fillText(caseText(nm), 1200, 620);
        return c;
      }
      function renderWatermark() {
        var r = baseCanvas(1600, 1600, null), c = r[0], x = r[1];
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.globalAlpha = 0.16;
        x.fillStyle = '#FFFFFF'; x.beginPath(); x.ellipse(560, 430, 170, 125, -0.32, 0, Math.PI * 2); x.fill();
        x.font = '800 900px "Baloo 2", sans-serif';
        try { x.letterSpacing = '-54px'; } catch (e) {}
        x.fillText((window.MONO || 'im'), 800, 860);
        x.globalAlpha = 1;
        return c;
      }
      function renderAgendaVar() {
        var r = baseCanvas(1600, 1200, '#F6EAD2'), c = r[0], x = r[1];
        x.textAlign = 'center'; x.fillStyle = '#16110B';
        x.font = '400 110px "' + currentDisplay.family + '", sans-serif';
        x.fillText(caseText(logoDisplayName().toUpperCase()), 800, 170);
        x.strokeStyle = currentColors.accent; x.lineWidth = 10; x.beginPath(); x.moveTo(300, 250); x.lineTo(1300, 250); x.stroke();
        var lines = flyerLines();
        x.textAlign = 'left'; x.font = '600 72px "Archivo", sans-serif';
        lines.slice(0, 6).forEach(function (ln, i) { x.fillText(ln, 180, 400 + i * 120); });
        if (!lines.length) x.fillText('Agenda em breve', 180, 400);
        return c;
      }
      function syncVarCards() {
        var top = caseText(currentTop.trim() || 'VEM AÍ'), nm = (currentPrefix.trim() ? currentPrefix.trim() + ' ' : '') + (currentMain.trim() || 'Miranda'), full = caseText(logoDisplayName().toUpperCase());
        document.querySelectorAll('.hv-top').forEach(function (e) { e.textContent = top; });
        document.querySelectorAll('.hv-top2').forEach(function (e) { e.textContent = top; });
        document.querySelectorAll('.hv-main').forEach(function (e) { e.textContent = caseText(nm); });
        document.querySelectorAll('.hv-main2').forEach(function (e) { e.textContent = caseText(nm); });
        document.querySelectorAll('.hv-full').forEach(function (e) { e.textContent = full; });
        document.querySelectorAll('.hv-full2').forEach(function (e) { e.textContent = full; });
      }
      [nameTopInput, namePrefixInput, nameMainInput].forEach(function (inp) { if (inp) inp.addEventListener('input', syncVarCards); });

      
