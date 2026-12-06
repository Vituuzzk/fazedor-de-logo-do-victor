// Fazedor de Logo — Núcleo: fundo da prévia, nome, fontes, formatação, tamanhos, cores, animação e salvar/carregar o estado (v5.6)
      // ---------- Fundo da prévia e estilo de fundo ----------
      var stage = document.getElementById('stage');
      var stageMode = 'stage';
      var bgStyle = { type: 'solid' };
      var selectedVariation = 'principal';
      var activeLogo = 'principal'; // 'principal' (Vem aí) | 'im' (Vem com Miranda) — uma logo por vez na tela
      var stateReady = false; // vira true depois que o estado salvo é carregado (não sobrescrever antes)
      var bgSegButtons = document.querySelectorAll('#bg-seg button');
      function applyStageBg() {
        stage.classList.toggle('light', stageMode === 'light');
        stage.classList.toggle('alpha', stageMode === 'alpha');
        bgSegButtons.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.bg === stageMode ? 'true' : 'false'); });
        if (stageMode !== 'stage') {
          stage.style.background = '';
        } else if (bgStyle.type === 'grad') {
          stage.style.background =
            'radial-gradient(ellipse 90% 62% at 50% -8%, color-mix(in srgb, var(--logo-accent) 34%, transparent), transparent 62%),' +
            'radial-gradient(ellipse 120% 90% at 50% 115%, color-mix(in srgb, var(--logo-accent) 12%, transparent), transparent 55%),' +
            'linear-gradient(160deg, ' + bgStyle.c1 + ', ' + bgStyle.c2 + ')';
        } else {
          stage.style.background = '';
        }
        refreshBgPickers();
        saveState();
      }
      bgSegButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          stageMode = btn.dataset.bg;
          applyStageBg();
        });
      });
      // v5.5: refreshBgPickers mora AQUI (app.js), não mais em exportar.js — o app.js
      // roda ANTES do exportar.js e já chama esta função na carga inicial (via
      // applyColors/applyStageBg); definida no arquivo seguinte, ela não existia
      // ainda e o console acusava "refreshBgPickers is not defined". Os botões de
      // fundo são criados em exportar.js: antes disso a busca vem vazia (sem erro)
      // e as chamadas seguintes sincronizam o estado normalmente.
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

      // ---------- Copiar cor da paleta ----------
      document.querySelectorAll('.swatch').forEach(function (sw) {
        sw.addEventListener('click', function () {
          var hexEl = sw.querySelector('.hex');
          var original = sw.dataset.hex;
          function done() {
            hexEl.textContent = 'Copiado!';
            hexEl.classList.add('copied');
            setTimeout(function () {
              hexEl.textContent = original;
              hexEl.classList.remove('copied');
            }, 1400);
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(original).then(done, done);
          } else { done(); }
        });
      });

      // ---------- Nome da logo ----------
      var DEFAULT_NAME = { top: 'VEM AÍ', prefix: 'com', main: 'Miranda' };
      var currentTop = DEFAULT_NAME.top;
      var currentPrefix = DEFAULT_NAME.prefix;
      var currentMain = DEFAULT_NAME.main;
      var nameTopInput = document.getElementById('name-top');
      var namePrefixInput = document.getElementById('name-prefix');
      var nameMainInput = document.getElementById('name-main');

      function logoDisplayName() {
        return [currentTop, currentPrefix, currentMain]
          .map(function (s) { return s.trim(); })
          .filter(Boolean)
          .join(' ') || 'Logo';
      }

      function applyName() {
        var top = currentTop;
        var prefix = currentPrefix.trim();
        var main = currentMain;

        document.querySelectorAll('.lockup .vem').forEach(function (el) {
          var heroTxt = el.querySelector('.vem-txt');
          if (heroTxt) {
            // Logo do palco: texto e ponto são camadas separadas
            heroTxt.textContent = top.trim() ? top : '\u00A0';
            splitHeroLetters();
            applyLayer('ponto');
            return;
          }
          el.textContent = '';
          el.appendChild(document.createTextNode(top.trim() ? top : '\u00A0'));
          if (top.trim()) {
            var ponto = document.createElement('span');
            ponto.className = 'ponto';
            ponto.textContent = '.';
            el.appendChild(ponto);
          }
        });

        document.querySelectorAll('.lockup .miranda').forEach(function (el) {
          var com = el.querySelector('.com');
          Array.prototype.slice.call(el.childNodes).forEach(function (node) {
            if (node !== com) el.removeChild(node);
          });
          if (com) {
            com.textContent = prefix;
            com.style.display = prefix ? '' : 'none';
          }
          el.appendChild(document.createTextNode((prefix ? ' ' : '') + (main.trim() ? main : '\u00A0')));
        });

        document.querySelectorAll('.im-vemcom').forEach(function(el){ el.textContent = 'VEM ' + (prefix ? prefix.toUpperCase() : 'COM'); });
        document.querySelectorAll('.im-miranda').forEach(function(el){ el.textContent = (main.trim() ? main.trim().toUpperCase() : '\u00A0'); });
        // Selo redondo: anel com o nome completo e o nome no centro
        var ringBase = (typeof caseText === 'function') ? caseText(logoDisplayName()) : logoDisplayName().toUpperCase();
        document.querySelectorAll('.badge textPath').forEach(function (tp) {
          tp.textContent = ringBase + ' • ' + ringBase + ' • ';
        });
        document.querySelectorAll('.badge-center').forEach(function (el) {
          el.textContent = (typeof caseText === 'function') ? caseText(main.trim() || ringBase) : (main.trim() || ringBase).toUpperCase();
        });

        // Rótulos e textos alternativos acompanham o nome
        var hero = document.getElementById('hero-lockup');
        if (hero) hero.setAttribute('aria-label', 'Logo ' + logoDisplayName());
        var poster = document.querySelector('.poster');
        if (poster) poster.setAttribute('aria-label', 'Exemplo de cartaz com a logo ' + logoDisplayName());
        var displayLabel = document.getElementById('font-display-label');
        if (displayLabel) displayLabel.textContent = 'Fonte do “' + (top.trim() || '…') + '”';
        var badge = document.querySelector('.pv-badge .badge');
        if (badge) badge.setAttribute('aria-label', 'Selo redondo ' + logoDisplayName());
        if (typeof applyTextFmt === 'function' && typeof textFmt !== 'undefined') applyTextFmt();
      }

      function readNameInputs() {
        currentTop = nameTopInput.value;
        currentPrefix = namePrefixInput.value;
        currentMain = nameMainInput.value;
        applyName();
      }
      [nameTopInput, namePrefixInput, nameMainInput].forEach(function (input) {
        input.addEventListener('input', readNameInputs);
      });
      document.getElementById('name-reset').addEventListener('click', function () {
        nameTopInput.value = DEFAULT_NAME.top;
        namePrefixInput.value = DEFAULT_NAME.prefix;
        nameMainInput.value = DEFAULT_NAME.main;
        readNameInputs();
      });

      function slugifyName(s) {
        var slug = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
        return slug || 'logo';
      }

      // ---------- Fontes da logo ----------
      var currentDisplay = { family: 'Bebas Neue', weight: '400', scale: 1 };
      var currentScript = { family: 'Yellowtail', weight: '400', scale: 1 };
      document.querySelectorAll('[data-font-group]').forEach(function (group) {
        var buttons = group.querySelectorAll('button');
        buttons.forEach(function (btn) {
          btn.addEventListener('click', function () {
            buttons.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
            btn.setAttribute('aria-pressed', 'true');
            var fam = btn.dataset.family;
            var scale = parseFloat(btn.dataset.scale || '1');
            var weight = btn.dataset.weight || '400';
            if (group.dataset.fontGroup === 'display') {
              currentDisplay = { family: fam, weight: weight, scale: scale };
              document.documentElement.style.setProperty('--font-display', '"' + fam + '", sans-serif');
              document.documentElement.style.setProperty('--display-scale', String(scale));
            } else {
              currentScript = { family: fam, weight: weight, scale: scale };
              document.documentElement.style.setProperty('--font-script', '"' + fam + '", cursive');
              document.documentElement.style.setProperty('--script-scale', String(scale));
            }
            saveState();
          });
        });
      });

      // ---------- Formatação do texto (caixa, negrito, itálico) ----------
      var textFmt = { caseMode: 'original', topBold: false, topItalic: false, mainBold: false, mainItalic: false };
      function caseText(s) {
        if (!s) return s;
        if (textFmt.caseMode === 'upper') return s.toUpperCase();
        if (textFmt.caseMode === 'lower') return s.toLowerCase();
        return s;
      }
      function caseTextIM(s) {
        if (!s) return s;
        if (textFmt.caseMode === 'original') return s.toUpperCase();
        return caseText(s);
      }
      function effDisplayWeight() { return textFmt.topBold ? '700' : currentDisplay.weight; }
      function effScriptWeight() { return textFmt.mainBold ? '700' : currentScript.weight; }
      function applyTextFmt() {
        var tt = textFmt.caseMode === 'upper' ? 'uppercase' : textFmt.caseMode === 'lower' ? 'lowercase' : 'none';
        var ttIM = textFmt.caseMode === 'original' ? 'uppercase' : tt;
        document.querySelectorAll('.lockup .vem').forEach(function (el) {
          el.style.textTransform = tt;
          el.style.fontWeight = textFmt.topBold ? '700' : '';
          el.style.fontStyle = textFmt.topItalic ? 'italic' : '';
        });
        document.querySelectorAll('.lockup .miranda').forEach(function (el) {
          el.style.textTransform = tt;
          el.style.fontWeight = textFmt.mainBold ? '700' : '';
          el.style.fontStyle = textFmt.mainItalic ? 'italic' : '';
        });
        document.querySelectorAll('.im-vemcom').forEach(function (el) {
          el.style.textTransform = ttIM;
          el.style.fontWeight = textFmt.topBold ? '800' : '';
        });
        document.querySelectorAll('.im-miranda').forEach(function (el) {
          el.style.textTransform = ttIM;
          el.style.fontWeight = textFmt.mainBold ? '600' : '';
        });
        document.querySelectorAll('.badge text, .badge .badge-name').forEach(function (el) { el.style.textTransform = tt; });
        document.querySelectorAll('[data-case]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.case === textFmt.caseMode ? 'true' : 'false'); });
        var tb = document.getElementById('fmt-top-bold'); if (tb) tb.setAttribute('aria-pressed', textFmt.topBold ? 'true' : 'false');
        var ti = document.getElementById('fmt-top-italic'); if (ti) ti.setAttribute('aria-pressed', textFmt.topItalic ? 'true' : 'false');
        var mb = document.getElementById('fmt-main-bold'); if (mb) mb.setAttribute('aria-pressed', textFmt.mainBold ? 'true' : 'false');
        var mi = document.getElementById('fmt-main-italic'); if (mi) mi.setAttribute('aria-pressed', textFmt.mainItalic ? 'true' : 'false');
        saveState();
      }
      document.querySelectorAll('[data-case]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          textFmt.caseMode = btn.dataset.case;
          applyName();
          applyTextFmt();
        });
      });
      function bindFmtToggle(id, key) {
        var b = document.getElementById(id);
        if (!b) return;
        b.addEventListener('click', function () { textFmt[key] = !textFmt[key]; applyTextFmt(); });
      }
      bindFmtToggle('fmt-top-bold', 'topBold');
      bindFmtToggle('fmt-top-italic', 'topItalic');
      bindFmtToggle('fmt-main-bold', 'mainBold');
      bindFmtToggle('fmt-main-italic', 'mainItalic');

      // ---------- Tamanhos (logo inteira e cada parte) ----------
      var sizeState = { logo: 1, top: 1, main: 1, imMono: 1, imVem: 1, imMir: 1 };
      var SIZE_INPUTS = { logo: 'size-logo', top: 'size-top', main: 'size-main', imMono: 'size-im-mono', imVem: 'size-im-vem', imMir: 'size-im-mir' };
      function applySizes() {
        var rs = document.documentElement.style;
        rs.setProperty('--logo-size', String(sizeState.logo));
        rs.setProperty('--top-size', String(sizeState.top));
        rs.setProperty('--main-size', String(sizeState.main));
        rs.setProperty('--im-mono-size', String(sizeState.imMono));
        rs.setProperty('--im-vem-size', String(sizeState.imVem));
        rs.setProperty('--im-mir-size', String(sizeState.imMir));
        Object.keys(SIZE_INPUTS).forEach(function (k) {
          var inp = document.getElementById(SIZE_INPUTS[k]);
          if (inp && document.activeElement !== inp) inp.value = sizeState[k];
          var val = document.getElementById(SIZE_INPUTS[k] + '-val');
          if (val) val.textContent = Math.round(sizeState[k] * 100) + '%';
        });
        saveState();
      }
      Object.keys(SIZE_INPUTS).forEach(function (k) {
        var inp = document.getElementById(SIZE_INPUTS[k]);
        if (!inp) return;
        inp.addEventListener('input', function () {
          sizeState[k] = parseFloat(inp.value) || 1;
          applySizes();
        });
      });
      var sizeResetBtn = document.getElementById('size-reset');
      if (sizeResetBtn) sizeResetBtn.addEventListener('click', function () {
        sizeState = { logo: 1, top: 1, main: 1, imMono: 1, imVem: 1, imMir: 1 };
        applySizes();
      });

      // ---------- Cores e fundo da logo ----------
      var DEFAULT_COLORS = { ink: '#F6EAD2', accent: '#E9A13B', bg: '#16110B' };
      var PRESETS = {
        original: { ink: '#F6EAD2', accent: '#E9A13B', bg: '#16110B' },
        meianoite: { ink: '#EAF2FF', accent: '#FFC24B', bg: '#0A1A33' },
        cabare: { ink: '#FDEEE3', accent: '#F0544F', bg: '#2B0A10' },
        boteco: { ink: '#EFF7E2', accent: '#FFD23F', bg: '#0C2318' },
        rosa: { ink: '#FFF1F7', accent: '#FF6FA5', bg: '#22091A' }
      };
      var currentColors = { ink: DEFAULT_COLORS.ink, accent: DEFAULT_COLORS.accent, bg: DEFAULT_COLORS.bg };
      var colorInputs = {
        ink: document.getElementById('color-ink'),
        accent: document.getElementById('color-accent'),
        bg: document.getElementById('color-bg')
      };
      var hexInputs = {
        ink: document.getElementById('hex-ink'),
        accent: document.getElementById('hex-accent'),
        bg: document.getElementById('hex-bg')
      };

      function normHex(v) {
        v = String(v).trim();
        if (v.charAt(0) !== '#') v = '#' + v;
        if (/^#[0-9a-fA-F]{3}$/.test(v)) {
          v = '#' + v.charAt(1) + v.charAt(1) + v.charAt(2) + v.charAt(2) + v.charAt(3) + v.charAt(3);
        }
        return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : null;
      }

      function applyColors() {
        var rootStyle = document.documentElement.style;
        rootStyle.setProperty('--logo-ink', currentColors.ink);
        rootStyle.setProperty('--logo-accent', currentColors.accent);
        rootStyle.setProperty('--logo-bg', currentColors.bg);
        ['ink', 'accent', 'bg'].forEach(function (k) {
          colorInputs[k].value = currentColors[k].toLowerCase();
          if (document.activeElement !== hexInputs[k]) hexInputs[k].value = currentColors[k];
        });
        document.querySelectorAll('.swatch[data-role]').forEach(function (sw) {
          var val = currentColors[sw.dataset.role];
          sw.dataset.hex = val;
          sw.querySelector('.chip').style.background = val;
          var hexEl = sw.querySelector('.hex');
          if (!hexEl.classList.contains('copied')) hexEl.textContent = val;
        });
        document.querySelectorAll('.preset-btn').forEach(function (b) {
          var p = PRESETS[b.dataset.preset];
          var active = !!p && p.ink === currentColors.ink && p.accent === currentColors.accent && p.bg === currentColors.bg;
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        refreshBgPickers();
        saveState();
      }

      ['ink', 'accent', 'bg'].forEach(function (k) {
        colorInputs[k].addEventListener('input', function () {
          currentColors[k] = colorInputs[k].value.toUpperCase();
          if (k === 'bg') { bgStyle = { type: 'solid' }; applyStageBg(); }
          applyColors();
        });
        hexInputs[k].addEventListener('input', function () {
          var v = normHex(hexInputs[k].value);
          if (v) {
            currentColors[k] = v;
            if (k === 'bg') { bgStyle = { type: 'solid' }; applyStageBg(); }
            applyColors();
          }
        });
        hexInputs[k].addEventListener('change', function () {
          hexInputs[k].value = currentColors[k];
        });
      });
      document.querySelectorAll('.preset-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          var p = PRESETS[b.dataset.preset];
          if (!p) return;
          currentColors = { ink: p.ink, accent: p.accent, bg: p.bg };
          applyColors();
        });
      });
      document.getElementById('color-reset').addEventListener('click', function () {
        currentColors = { ink: DEFAULT_COLORS.ink, accent: DEFAULT_COLORS.accent, bg: DEFAULT_COLORS.bg };
        applyColors();
      });
      applyColors();

      // ---------- Animação em loop ----------
      var currentAnim = 'nenhuma';
      var animDuration = 3000; // ms de um ciclo completo
      var animButtons = document.querySelectorAll('[data-anim]');
      function applyAnim() {
        if (currentAnim === 'nenhuma') {
          document.body.removeAttribute('data-anim');
        } else {
          document.body.setAttribute('data-anim', currentAnim);
        }
        document.documentElement.style.setProperty('--anim-dur', (animDuration / 1000) + 's');
        // v5.5: refreshFormacao mora em editor.js, que carrega DEPOIS deste arquivo —
        // na carga inicial ela ainda não existe (era o próximo erro da mesma fila do
        // refreshBgPickers). Guarda no mesmo padrão do resto do app.js; quando o
        // editor carrega e o estado salvo é aplicado, a chamada roda completa.
        if (typeof refreshFormacao === 'function') refreshFormacao();
        saveState();
      }
      animButtons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          animButtons.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
          btn.setAttribute('aria-pressed', 'true');
          currentAnim = btn.dataset.anim;
          document.body.classList.remove('anim-paused');
          var toggle = document.getElementById('anim-toggle');
          toggle.textContent = 'Pausar prévia';
          toggle.setAttribute('aria-pressed', 'false');
          applyAnim();
        });
      });
      document.querySelectorAll('[data-speed]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          document.querySelectorAll('[data-speed]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
          btn.setAttribute('aria-pressed', 'true');
          animDuration = parseInt(btn.dataset.speed, 10) || 3000;
          applyAnim();
        });
      });
      document.getElementById('anim-toggle').addEventListener('click', function () {
        var paused = document.body.classList.toggle('anim-paused');
        this.textContent = paused ? 'Retomar prévia' : 'Pausar prévia';
        this.setAttribute('aria-pressed', paused ? 'true' : 'false');
      });
      applyAnim();

      // ---------- Salvamento das escolhas (localStorage) ----------
      var SAVE_KEY = 'vem-ai-com-miranda-config-v1';
      // v5.6 — Migração única da chave literal "undefined": na v5.4, um erro de
      // carga abortava este arquivo antes da SAVE_KEY existir e o estado era
      // salvo sob a chave "undefined". Se ainda houver dado lá, ele é movido
      // pra chave certa (só quando a chave certa está vazia — dado atual nunca
      // é sobrescrito) e a chave errada é apagada, uma única vez.
      (function migrateUndefinedKey() {
        try {
          var legacy = localStorage.getItem('undefined');
          if (legacy === null) return;
          if (!localStorage.getItem(SAVE_KEY)) {
            try { JSON.parse(legacy); localStorage.setItem(SAVE_KEY, legacy); } catch (e) {}
          }
          localStorage.removeItem('undefined');
        } catch (e) {}
      })();
      // NENHUM erro de salvamento passa em silêncio: avisa na tela (no máximo 1 vez a cada 8 s)
      var saveErrShownAt = 0;
      function showSaveError() {
        var now = Date.now();
        if (now - saveErrShownAt < 8000) return;
        saveErrShownAt = now;
        if (typeof exportError === 'function') exportError('Não deu pra salvar neste aparelho — o armazenamento pode estar cheio ou bloqueado. Exporte o backup em JSON (Configurações → Projetos e backup) pra não perder o trabalho.');
      }
      // Monta o objeto de estado a partir das variáveis VIVAS (em memória).
      // v5.3: o Desfazer/Refazer fotografa ESTE objeto — não relê o localStorage —
      // então o histórico nunca fica um passo atrás do que está na tela.
      function buildStateData() {
        return {
          name: { top: currentTop, prefix: currentPrefix, main: currentMain },
          display: currentDisplay,
          script: currentScript,
          colors: currentColors,
          bgStyle: bgStyle,
          stageMode: stageMode,
          anim: currentAnim,
          speed: animDuration,
          variation: selectedVariation,
          logo: activeLogo,
          layers: (typeof layerState !== 'undefined' && layerState) ? layerState : null,
          imBold: (typeof currentImBold !== 'undefined') ? currentImBold : null,
          imLight: (typeof currentImLight !== 'undefined') ? currentImLight : null,
          imLayers: (typeof imLayerState !== 'undefined' && imLayerState) ? imLayerState : null,
          fmt: (typeof textFmt !== 'undefined') ? textFmt : null,
          sizes: (typeof sizeState !== 'undefined' && sizeState) ? sizeState : null,
          visual: (typeof getVisualSave === 'function') ? getVisualSave() : null,
          flyer: (typeof getFlyerSave === 'function') ? getFlyerSave() : null
        };
      }
      function saveState() {
        if (!stateReady) return;
        try {
          localStorage.setItem(SAVE_KEY, JSON.stringify(buildStateData()));
        } catch (e) { showSaveError(); }
        if (typeof commitLayerHistory === 'function') commitLayerHistory();
      }
      function loadSavedState() {
        try {
          var raw = localStorage.getItem(SAVE_KEY);
          return raw ? JSON.parse(raw) : null;
        } catch (e) { return null; }
      }

      
