// Fazedor de Logo — Estúdio: as 4 áreas, barra inferior e o fluxo de 5 passos (v5.6)
      // ---------- Estúdio: 4 áreas (Editor / Visual em loop / Materiais / Configurações) ----------
      (function organize() {
        var main = document.querySelector('main');
        if (!main) return;
        function byH2(txt) {
          var found = null;
          document.querySelectorAll('section.section').forEach(function (s) {
            var h = s.querySelector('h2');
            if (h && h.textContent.trim().indexOf(txt) === 0) found = s;
          });
          return found;
        }
        function q(sel) { return document.querySelector(sel); }
        function qa(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

        // Remove duplicações: segundo botão do ponto e segundo botão de mover camadas
        ['ponto-toggle-2', 'layer-mode'].forEach(function (id) {
          var el = document.getElementById(id);
          if (el) {
            var row = el.closest ? el.closest('.anim-row') : null;
            el.remove();
            if (row && row.querySelectorAll('button').length === 0 && !row.querySelector('input')) row.remove();
          }
        });

        function accGroup(g) {
          var nodes = (g.nodes || []).filter(Boolean);
          if (!nodes.length) return null;
          var acc = document.createElement('div');
          acc.className = 'acc' + (g.open ? ' open' : '');
          if (g.key) acc.dataset.acc = g.key;
          var head = document.createElement('button');
          head.type = 'button';
          head.className = 'acc-head';
          head.setAttribute('aria-expanded', g.open ? 'true' : 'false');
          var t = document.createElement('span'); t.textContent = g.title;
          var chev = document.createElement('span'); chev.className = 'chev'; chev.setAttribute('aria-hidden', 'true'); chev.textContent = '▾';
          head.appendChild(t); head.appendChild(chev);
          var body = document.createElement('div');
          body.className = 'acc-body';
          var lead = document.createElement('p');
          lead.className = 'acc-lead'; lead.textContent = g.lead;
          body.appendChild(lead);
          nodes.forEach(function (n) { body.appendChild(n); });
          head.addEventListener('click', function () {
            var open = acc.classList.toggle('open');
            head.setAttribute('aria-expanded', open ? 'true' : 'false');
          });
          acc.appendChild(head); acc.appendChild(body);
          return acc;
        }
        function openAccKey(key, scroll) {
          var acc = document.querySelector('.acc[data-acc="' + key + '"]');
          if (!acc) return;
          if (!acc.classList.contains('open')) acc.querySelector('.acc-head').click();
          if (scroll) setTimeout(function () { acc.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 80);
        }

        // Notas curtas dos downloads entram junto no grupo Baixar arquivos
        var dlNotes = qa('p.dl-note[data-only]');

        var areas = [
          { id: 'editor', tab: 'Editor de logo', groups: [
            { title: '1 · Nome e texto', lead: 'O nome que aparece na logo e como ele é escrito.', open: true, key: 'nome', nodes: [q('.name-tools'), q('#fmt-tools')] },
            { title: '2 · Fontes', lead: 'O estilo das letras da logo.', open: false, key: 'fontes', nodes: [q('.font-tools[data-only="principal"]'), q('#im-font-tools')] },
            { title: '3 · Cores e fundo', lead: 'Cor das letras, do destaque e do fundo.', open: false, key: 'cores', nodes: [q('.color-tools')] },
            { title: '4 · Tamanho', lead: 'O tamanho da logo inteira ou de cada parte.', open: false, key: 'tamanho', nodes: [q('#size-tools')] },
            { title: '5 · Camadas', lead: 'Toque numa camada pra editar só ela.', open: false, key: 'camadas', nodes: [q('.layer-tools')] },
            { title: '6 · Efeitos de texto', lead: 'Sombra, contorno e gradiente nas letras da logo.', open: false, key: 'efeitos', nodes: [q('#txtfx-tools')] }
          ] },
          { id: 'loop', tab: 'Visual em loop', groups: [
            { title: 'Painel LED · estilos em loop', lead: 'Escolha um estilo: ele vale pro loop inteiro, pra prévia contínua e pro vídeo exportado.', open: true, key: 'painel', nodes: [q('#painel-loop')] },
            { title: 'Animação e vídeo em loop', lead: 'Um movimento que repete sem parar — e o botão pra baixar em vídeo.', open: false, key: 'animacao', nodes: [q('.anim-tools')] },
            { title: 'Visual em loop (telão)', lead: 'A logo animando sem parar em tela cheia, pro telão do show.', open: false, key: 'telao', nodes: [q('#visual-loop')] }
          ] },
          { id: 'materiais', tab: 'Materiais', groups: [
            { title: 'Variações da logo', lead: 'Versões prontas pra cada uso, com download em PNG.', open: true, key: 'variacoes', nodes: [byH2('Variações da logo')] },
            { title: 'Flyer de show', lead: 'Preencha as informações, escolha o modelo e baixe no formato que precisa.', open: false, key: 'flyer', nodes: [q('#flyer-show')] },
            { title: 'Baixar arquivos', lead: 'A logo atual em PNG, pronta pra usar.', open: false, key: 'baixar', nodes: [q('.downloads[data-only="principal"]'), q('#im-downloads'), q('#export-presets')].concat(dlNotes) },
            { title: 'Exemplo no anúncio', lead: 'Como a logo e o selo ficam num cartaz.', open: false, key: 'exemplo', nodes: [byH2('Como fica no anúncio')] },
            { title: 'Mockups', lead: 'A logo aplicada: telão, camiseta e cartaz.', open: false, key: 'mockups', nodes: [q('#mockups')] }
          ] },
          { id: 'config', tab: 'Configurações', groups: [
            { title: 'Preferências', lead: 'Fundo da prévia e restauração. Atenção: tudo fica salvo só neste aparelho e neste navegador.', open: true, key: 'preferencias', nodes: [q('.stage-tools')] },
            { title: 'Paleta da marca', lead: 'Toque numa cor pra copiar o código dela.', open: false, key: 'paleta', nodes: [byH2('Cores da marca')] },
            { title: 'Projetos e backup', lead: 'Vários projetos salvos por artista e o arquivo de segurança (JSON) do seu trabalho.', open: false, key: 'projetos', nodes: [q('#projects-box')] }
          ] }
        ];

        // ----- Abas das 4 áreas -----
        var AREA_KEY = 'vem-ai-studio-area-v1';
        var currentArea = 'editor';
        var tabsNav = document.createElement('div');
        tabsNav.className = 'studio-tabs';
        tabsNav.setAttribute('role', 'tablist');
        tabsNav.setAttribute('aria-label', 'Áreas do estúdio');
        var panelsBox = document.createElement('div');
        areas.forEach(function (a) {
          var tab = document.createElement('button');
          tab.type = 'button';
          tab.className = 'studio-tab';
          tab.dataset.area = a.id;
          tab.setAttribute('role', 'tab');
          tab.setAttribute('aria-selected', a.id === 'editor' ? 'true' : 'false');
          tab.textContent = a.tab;
          tab.addEventListener('click', function () { switchArea(a.id); });
          tabsNav.appendChild(tab);
          var panel = document.createElement('div');
          panel.className = 'area-panel';
          panel.dataset.area = a.id;
          panel.setAttribute('role', 'tabpanel');
          if (a.id === 'editor') panel.appendChild(buildEditorHead());
          a.groups.forEach(function (g) {
            var acc = accGroup(g);
            if (acc) panel.appendChild(acc);
          });
          panelsBox.appendChild(panel);
        });

        // ----- Barra inferior no celular: Editor / Loop / Materiais / Ajustes -----
        // v5.3: o 4º botão leva às Configurações (projetos, versões, artistas e backup),
        // que antes só eram alcançáveis rolando até as abas. Sem role="tab" aqui,
        // o estado ativo usa aria-current (não aria-selected).
        var mobileNav = document.createElement('nav');
        mobileNav.className = 'mobile-nav';
        mobileNav.setAttribute('aria-label', 'Áreas do estúdio');
        [['editor', 'Editor'], ['loop', 'Loop'], ['materiais', 'Materiais'], ['config', 'Ajustes']].forEach(function (d) {
          var b = document.createElement('button');
          b.type = 'button';
          b.dataset.area = d[0];
          if (d[0] === 'editor') b.setAttribute('aria-current', 'true');
          b.textContent = d[1];
          b.addEventListener('click', function () {
            switchArea(d[0]);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
          mobileNav.appendChild(b);
        });

        function switchArea(id) {
          currentArea = id;
          // v5.2: marca a área ativa no body — no celular, a prévia fixa no topo
          // (CSS) só prende o palco nas áreas Editor e Loop
          document.body.dataset.area = id;
          document.querySelectorAll('.area-panel').forEach(function (p) { p.hidden = p.dataset.area !== id; });
          document.querySelectorAll('.studio-tab').forEach(function (t) { t.setAttribute('aria-selected', t.dataset.area === id ? 'true' : 'false'); });
          mobileNav.querySelectorAll('button').forEach(function (t) { if (t.dataset.area === id) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
          try { localStorage.setItem(AREA_KEY, id); } catch (e) { if (typeof showSaveError === 'function') showSaveError(); }
          if (id === 'materiais') markFlowStep(4);
          if (id === 'loop') markFlowStep(3);
          // v5.4: abrir Configurações (onde fica a área de backup) roda a varredura
          // de fotos órfãs — limpa o que sobrou de exclusões e importações canceladas
          if (id === 'config' && typeof sweepOrphanPhotos === 'function') sweepOrphanPhotos();
          if (typeof syncStageStuck === 'function') syncStageStuck(); // v5.6: trocar de área reavalia o palco preso
        }

        // ----- Fluxo de 5 passos: onde o usuário está e o que já concluiu -----
        var FLOW_KEY = 'vem-ai-flow-v1';
        var flowDone = {};
        try { flowDone = JSON.parse(localStorage.getItem(FLOW_KEY) || '{}') || {}; } catch (e) { flowDone = {}; }
        function currentFlowStep() {
          for (var n = 1; n <= 5; n++) { if (!flowDone[n]) return n; }
          return 5;
        }
        function syncSteps() {
          var cur = currentFlowStep();
          document.querySelectorAll('.step-chip').forEach(function (chip) {
            var n = parseInt(chip.dataset.step, 10);
            var done = !!flowDone[n];
            var isCur = n === cur && !done;
            chip.classList.toggle('done', done);
            chip.classList.toggle('current', isCur);
            if (isCur) chip.setAttribute('aria-current', 'step'); else chip.removeAttribute('aria-current');
            var b = chip.querySelector('b');
            if (b) b.textContent = done ? '✓' : String(n);
          });
        }
        function markFlowStep(n) {
          var changed = false;
          for (var i = 1; i <= n; i++) { if (!flowDone[i]) { flowDone[i] = true; changed = true; } }
          if (changed) { try { localStorage.setItem(FLOW_KEY, JSON.stringify(flowDone)); } catch (e) { if (typeof showSaveError === 'function') showSaveError(); } }
          syncSteps();
        }
        window.markFlowStep = markFlowStep;
        // Interações dentro dos painéis marcam os passos correspondentes
        function flowWatch(e) {
          var t = e.target;
          if (!t || !t.closest) return;
          if (t.closest('[data-anim]') || t.closest('#dl-video')) { markFlowStep(3); return; }
          var acc = t.closest('.acc');
          if (!acc) return;
          var k = acc.dataset.acc;
          if (k === 'nome' || k === 'fontes' || k === 'cores' || k === 'tamanho' || k === 'camadas') markFlowStep(2);
          else if (k === 'animacao' || k === 'telao' || k === 'painel') markFlowStep(3);
          else if (k === 'flyer' || k === 'variacoes' || k === 'baixar') markFlowStep(4);
        }
        panelsBox.addEventListener('input', flowWatch);
        panelsBox.addEventListener('click', flowWatch);

        // ----- Teclado do celular aberto: a barra inferior sai do caminho -----
        document.addEventListener('focusin', function (e) {
          var t = e.target;
          if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) document.body.classList.add('kb-open');
        });
        document.addEventListener('focusout', function () {
          setTimeout(function () {
            var a = document.activeElement;
            if (!a || (a.tagName !== 'INPUT' && a.tagName !== 'TEXTAREA' && a.tagName !== 'SELECT')) document.body.classList.remove('kb-open');
          }, 60);
        });

        // ----- Topo do Editor: fluxo guiado de 5 passos + Exportar projeto -----
        function buildEditorHead() {
          var wrap = document.createElement('div');
          wrap.className = 'editor-head';
          var steps = document.createElement('div');
          steps.className = 'steps';
          steps.setAttribute('aria-label', 'Passo a passo');
          var defs = [['1', 'Escolher a logo'], ['2', 'Cores e fontes'], ['3', 'Animação'], ['4', 'Material'], ['5', 'Exportar']];
          defs.forEach(function (d, i) {
            if (i) { var ar = document.createElement('span'); ar.className = 'step-arrow'; ar.setAttribute('aria-hidden', 'true'); ar.textContent = '→'; steps.appendChild(ar); }
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'step-chip';
            b.dataset.step = d[0];
            var bb = document.createElement('b'); bb.textContent = d[0];
            b.appendChild(bb);
            b.appendChild(document.createTextNode(d[1]));
            b.addEventListener('click', function () { goStep(d[0], exportBtn); });
            steps.appendChild(b);
          });
          wrap.appendChild(steps);
          var skipBtn = document.createElement('button');
          skipBtn.type = 'button';
          skipBtn.className = 'skip-btn';
          skipBtn.textContent = 'Já sei usar — pular o passo a passo';
          skipBtn.addEventListener('click', function () {
            for (var si = 1; si <= 5; si++) flowDone[si] = true;
            try { localStorage.setItem(FLOW_KEY, JSON.stringify(flowDone)); } catch (e) { if (typeof showSaveError === 'function') showSaveError(); }
            syncSteps();
            skipBtn.textContent = 'Passo a passo concluído ✓';
            skipBtn.disabled = true;
          });
          steps.appendChild(skipBtn);
          var ew = document.createElement('div');
          ew.className = 'export-wrap';
          var exportBtn = document.createElement('button');
          exportBtn.type = 'button';
          exportBtn.className = 'export-btn';
          exportBtn.id = 'export-proj';
          exportBtn.setAttribute('aria-expanded', 'false');
          exportBtn.textContent = 'Exportar projeto';
          var menu = document.createElement('div');
          menu.className = 'export-menu';
          menu.hidden = true;
          var o1 = document.createElement('button');
          o1.type = 'button';
          o1.textContent = 'Baixar PNG da logo';
          menu.appendChild(o1);
          ew.appendChild(exportBtn); ew.appendChild(menu);
          wrap.appendChild(ew);
          function closeMenu() { menu.hidden = true; exportBtn.setAttribute('aria-expanded', 'false'); }
          exportBtn.addEventListener('click', function () {
            var open = menu.hidden;
            menu.hidden = !open;
            exportBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
          });
          o1.addEventListener('click', function () { closeMenu(); var sd = document.getElementById('sticky-dl'); if (sd) sd.click(); });
          document.addEventListener('click', function (e) { if (!ew.contains(e.target)) closeMenu(); });
          return wrap;
        }
        function goStep(n, exportBtn) {
          if (n === '1') { window.scrollTo({ top: 0, behavior: 'smooth' }); }
          else if (n === '2') { switchArea('editor'); openAccKey('fontes', false); openAccKey('cores', true); }
          else if (n === '3') { switchArea('loop'); openAccKey('animacao', true); }
          else if (n === '4') { switchArea('materiais'); openAccKey('variacoes', true); }
          else if (n === '5') { switchArea('editor'); if (exportBtn) { exportBtn.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(function () { exportBtn.click(); }, 350); } }
        }

        var footer = main.querySelector('footer');
        if (footer) { main.insertBefore(tabsNav, footer); main.insertBefore(panelsBox, footer); }
        else { main.appendChild(tabsNav); main.appendChild(panelsBox); }

        document.body.appendChild(mobileNav);

        // v5.3: mede a altura REAL da barra fixa do topo e publica em --topbar-h —
        // é dela que o palco fixo do celular calcula a própria posição (sem número chutado)
        function syncTopbarH() {
          var bar = document.querySelector('.sticky-bar');
          if (bar && bar.offsetHeight) document.documentElement.style.setProperty('--topbar-h', bar.offsetHeight + 'px');
        }
        syncTopbarH();
        window.addEventListener('resize', syncTopbarH);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncTopbarH);

        // v5.6: palco preso no topo (celular) → a miniatura da logo na barra
        // fixa some (classe stage-stuck no body; a regra visual está no CSS,
        // só no celular). A logo já está grande e presa bem ali embaixo —
        // esconder a miniatura devolve espaço pra barra e pros controles.
        // "Preso" = o topo do palco encostou na posição do sticky.
        var stuckTicking = false;
        function syncStageStuck() {
          stuckTicking = false;
          var stuck = false;
          var areaNow = document.body.dataset.area;
          if (window.innerWidth <= 720 && !document.body.classList.contains('kb-open') && (areaNow === 'editor' || areaNow === 'loop')) {
            var bar = document.querySelector('.sticky-bar');
            var barH = bar ? bar.offsetHeight : 64;
            ['stage', 'im-stage'].forEach(function (id) {
              var el = document.getElementById(id);
              if (!el || el.offsetParent === null) return;
              var top = el.getBoundingClientRect().top;
              var stickyTop = id === 'im-stage' ? barH - 8 : barH + 14; // o "top" do sticky de cada palco, como está no CSS
              if (Math.abs(top - stickyTop) <= 3) stuck = true;
            });
          }
          document.body.classList.toggle('stage-stuck', stuck);
        }
        window.addEventListener('scroll', function () {
          if (!stuckTicking) { stuckTicking = true; requestAnimationFrame(syncStageStuck); }
        }, { passive: true });
        window.addEventListener('resize', syncStageStuck);
        syncStageStuck();

        var savedArea = null;
        try { savedArea = localStorage.getItem(AREA_KEY); } catch (e) {}
        switchArea(['editor', 'loop', 'materiais', 'config'].indexOf(savedArea) >= 0 ? savedArea : 'editor');
        syncSteps();

        // Frase curta no lugar da explicação longa sob a barra fixa
        var hint = main.querySelector(':scope > p.name-hint');
        if (hint) hint.textContent = 'Duas logos, um projeto: escolha “Vem aí” ou “IM” na barra fixa aqui em cima e edite uma de cada vez. A prévia fica sempre visível enquanto você rola.';
      })();
    
