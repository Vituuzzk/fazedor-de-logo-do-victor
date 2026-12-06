// Fazedor de Logo — Editor: camadas das duas logos (arrastar, girar, ocultar) e Desfazer/Refazer de todas as edições (v5.3)
// ---------- Camadas da logo ----------
      var LAYER_KEYS = ['vem', 'ponto', 'miranda', 'swoosh', 'estrela', 'icone'];
      function defaultLayers() {
        return {
          vem: { dx: 0, dy: 0, s: 1, r: 0, hidden: false },
          ponto: { dx: 0, dy: 0, s: 1, r: 0, hidden: false },
          miranda: { dx: 0, dy: 0, s: 1, r: 0, hidden: false },
          swoosh: { dx: 0, dy: 0, s: 1, r: 0, hidden: false },
          estrela: { dx: 0, dy: 0, s: 1, r: 0, hidden: true },
          icone: { dx: 0, dy: 0, s: 1, r: 0, hidden: true }
        };
      }
      var layerState = defaultLayers();
      var heroLockup = document.getElementById('hero-lockup');
      var layerEls = {};
      LAYER_KEYS.forEach(function (k) { layerEls[k] = heroLockup.querySelector('[data-layer="' + k + '"]'); });
      var selectedLayer = null;
      var editLayers = false;
      var layerModeBtn = document.getElementById('layer-mode');
      var layerControls = document.getElementById('layer-controls');
      var layerScaleInput = document.getElementById('layer-scale');
      var layerRotInput = document.getElementById('layer-rot');
      var layerHideBtn = document.getElementById('layer-hide');

      function heroEm() { return parseFloat(getComputedStyle(heroLockup).fontSize) || 100; }
      function applyLayer(key) {
        var el = layerEls[key], L = layerState[key];
        if (!el || !L) return;
        var F = heroEm();
        el.style.transform = 'translate(' + (L.dx * F).toFixed(1) + 'px,' + (L.dy * F).toFixed(1) + 'px) rotate(' + (L.r || 0) + 'deg) scale(' + (L.s || 1) + ')';
        var hide = !!L.hidden;
        el.style.display = hide ? 'none' : '';
        if (key === 'ponto') document.body.classList.toggle('ponto-off', hide);
      }
      function applyAllLayers() { LAYER_KEYS.forEach(applyLayer); syncLayerUI(); }
      var LAYER_NAMES = { vem: 'Linha de cima', ponto: 'Ponto', miranda: 'Assinatura', swoosh: 'Sublinhado', estrela: 'Estrela', icone: 'Ícone' };
      function syncLayerUI() { if (typeof updatePontoUI === 'function') updatePontoUI();
        document.querySelectorAll('[data-select-layer]').forEach(function (chip) {
          var k = chip.dataset.selectLayer;
          chip.setAttribute('aria-pressed', k === selectedLayer ? 'true' : 'false');
          chip.classList.toggle('layer-off', !!layerState[k].hidden);
          // Editando uma camada: só ela e os controles dela aparecem
          chip.style.display = (selectedLayer && k !== selectedLayer) ? 'none' : '';
        });
        LAYER_KEYS.forEach(function (k) {
          if (layerEls[k]) layerEls[k].classList.toggle('selected', k === selectedLayer);
        });
        if (selectedLayer) {
          var L = layerState[selectedLayer];
          layerControls.hidden = false;
          var lbl = document.getElementById('layer-controls-label');
          if (lbl) lbl.textContent = 'Editando: ' + (LAYER_NAMES[selectedLayer] || 'camada');
          layerScaleInput.value = L.s || 1;
          layerRotInput.value = L.r || 0;
          layerHideBtn.textContent = L.hidden ? 'Mostrar camada' : 'Ocultar camada';
        } else {
          layerControls.hidden = true;
        }
      }
      function selectLayer(key) {
        selectedLayer = key;
        syncLayerUI();
      }
      function setEditLayers(on) {
        editLayers = on;
        stage.classList.toggle('editing', on);
        if (layerModeBtn) {
          layerModeBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
          layerModeBtn.textContent = on ? 'Mover camadas: ligado' : 'Mover camadas';
        }
        var topBtn = document.getElementById('layer-mode-top');
        if (topBtn) { topBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); topBtn.textContent = on ? 'Mover camadas: ligado — arraste as peças' : 'Mover camadas'; }
        var imStageEl = document.getElementById('im-stage');
        if (imStageEl) imStageEl.classList.toggle('editing-im', on);
        var imModeBtn = document.getElementById('im-layer-mode');
        if (imModeBtn) { imModeBtn.setAttribute('aria-pressed', on ? 'true' : 'false'); imModeBtn.textContent = on ? 'Mover camadas da IM: ligado' : 'Mover camadas da IM'; }
      }
      if (layerModeBtn) layerModeBtn.addEventListener('click', function () { setEditLayers(!editLayers); });
      var layerModeTop = document.getElementById('layer-mode-top');
      if (layerModeTop) layerModeTop.addEventListener('click', function () { setEditLayers(!editLayers); if (editLayers) stage.scrollIntoView({block:'center', behavior:'smooth'}); });
      var imModeBtn2 = document.getElementById('im-layer-mode');
      if (imModeBtn2) imModeBtn2.addEventListener('click', function () { setEditLayers(!editLayers); });
      function updatePontoUI() {
        var hidden = !!(layerState && layerState.ponto && layerState.ponto.hidden);
        var label = hidden ? 'Ponto: mostrar / ocultar — oculto' : 'Ponto: mostrar / ocultar — visível';
        ['ponto-toggle','ponto-toggle-2'].forEach(function(id){ var b=document.getElementById(id); if(b){ b.textContent=label; b.setAttribute('aria-pressed', hidden?'false':'true'); }});
      }
      function togglePonto() { layerState.ponto.hidden = !layerState.ponto.hidden; applyLayer('ponto'); updatePontoUI(); saveState(); }
      ['ponto-toggle','ponto-toggle-2'].forEach(function(id){ var b=document.getElementById(id); if(b) b.addEventListener('click', togglePonto); });
      document.querySelectorAll('[data-select-layer]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          selectLayer(chip.dataset.selectLayer);
          if (!editLayers) setEditLayers(true);
        });
      });
      layerScaleInput.addEventListener('input', function () {
        if (!selectedLayer) return;
        layerState[selectedLayer].s = parseFloat(layerScaleInput.value) || 1;
        applyLayer(selectedLayer);
      });
      layerScaleInput.addEventListener('change', saveState);
      layerRotInput.addEventListener('input', function () {
        if (!selectedLayer) return;
        layerState[selectedLayer].r = parseFloat(layerRotInput.value) || 0;
        applyLayer(selectedLayer);
      });
      layerRotInput.addEventListener('change', saveState);
      layerHideBtn.addEventListener('click', function () {
        if (!selectedLayer) return;
        layerState[selectedLayer].hidden = !layerState[selectedLayer].hidden;
        applyLayer(selectedLayer);
        syncLayerUI();
        saveState();
      });
      document.getElementById('layer-center').addEventListener('click', function () {
        if (!selectedLayer) return;
        layerState[selectedLayer].dx = 0;
        layerState[selectedLayer].dy = 0;
        applyLayer(selectedLayer);
        saveState();
      });
      document.getElementById('layer-reset-all').addEventListener('click', function () {
        layerState = defaultLayers();
        applyAllLayers();
        saveState();
      });
      var layerDoneBtn = document.getElementById('layer-done');
      if (layerDoneBtn) layerDoneBtn.addEventListener('click', function () { selectLayer(null); });

      var dragInfo = null;
      heroLockup.addEventListener('pointerdown', function (e) {
        if (!editLayers) return;
        var el = e.target && e.target.closest ? e.target.closest('[data-layer]') : null;
        if (!el || !heroLockup.contains(el)) return;
        selectLayer(el.dataset.layer);
        dragInfo = { key: el.dataset.layer, x: e.clientX, y: e.clientY };
        if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (err) {} }
        e.preventDefault();
      });
      heroLockup.addEventListener('pointermove', function (e) {
        if (!dragInfo) return;
        var F = heroEm();
        var L = layerState[dragInfo.key];
        L.dx += (e.clientX - dragInfo.x) / F;
        L.dy += (e.clientY - dragInfo.y) / F;
        dragInfo.x = e.clientX;
        dragInfo.y = e.clientY;
        applyLayer(dragInfo.key);
      });
      function endDrag() { if (dragInfo) { dragInfo = null; saveState(); } }
      heroLockup.addEventListener('pointerup', endDrag);
      heroLockup.addEventListener('pointercancel', endDrag);
      window.addEventListener('resize', function () { LAYER_KEYS.forEach(applyLayer); });

      // Arraste direto em cada camada (toque no celular, com captura do ponteiro)
      LAYER_KEYS.forEach(function (k) {
        var el = layerEls[k];
        if (!el) return;
        el.addEventListener('pointerdown', function (e) {
          if (!editLayers) return;
          selectLayer(k);
          dragInfo = { key: k, x: e.clientX, y: e.clientY };
          try { el.setPointerCapture(e.pointerId); } catch (err) {}
          e.preventDefault(); e.stopPropagation();
        });
        el.addEventListener('pointermove', function (e) {
          if (!dragInfo || dragInfo.key !== k) return;
          var F = heroEm(); var L = layerState[k];
          L.dx += (e.clientX - dragInfo.x) / F; L.dy += (e.clientY - dragInfo.y) / F;
          dragInfo.x = e.clientX; dragInfo.y = e.clientY; applyLayer(k);
          e.preventDefault();
        });
        el.addEventListener('pointerup', endDrag);
        el.addEventListener('pointercancel', endDrag);
      });

      // ---------- Logo IM: fontes, camadas e arraste ----------
      var currentImBold = { family: 'Barlow Condensed', weight: '700' };
      var currentImLight = { family: 'Archivo', weight: '200' };
      document.querySelectorAll('[data-im-font-group]').forEach(function (group) {
        var buttons = group.querySelectorAll('button');
        buttons.forEach(function (btn) {
          btn.addEventListener('click', function () {
            buttons.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
            btn.setAttribute('aria-pressed', 'true');
            var fam = btn.dataset.family, w = btn.dataset.weight || '400';
            if (group.dataset.imFontGroup === 'imbold') {
              currentImBold = { family: fam, weight: w };
              document.documentElement.style.setProperty('--font-im-bold', '"' + fam + '", sans-serif');
              document.documentElement.style.setProperty('--im-bold-weight', w);
            } else {
              currentImLight = { family: fam, weight: w };
              document.documentElement.style.setProperty('--font-im-light', '"' + fam + '", sans-serif');
              document.documentElement.style.setProperty('--im-light-weight', w);
            }
            saveState();
          });
        });
      });
      var IM_LAYER_KEYS = ['mono','dot','vemcom','mirandaim'];
      function defaultImLayers(){ return { mono:{dx:0,dy:0,s:1,r:0,hidden:false}, dot:{dx:0,dy:0,s:1,r:0,hidden:false}, vemcom:{dx:0,dy:0,s:1,r:0,hidden:false}, mirandaim:{dx:0,dy:0,s:1,r:0,hidden:false} }; }
      var imLayerState = defaultImLayers();
      var imLockup = document.getElementById('im-lockup');
      var imStage = document.getElementById('im-stage');
      var imLayerEls = {};
      if (imLockup) IM_LAYER_KEYS.forEach(function(k){ imLayerEls[k]=imLockup.querySelector('[data-im-layer="'+k+'"]'); });
      var selectedImLayer = null;
      function imEm(){ return imLockup ? (parseFloat(getComputedStyle(imLockup).fontSize)||100) : 100; }
      function applyImLayer(key){
        var el=imLayerEls[key], L=imLayerState[key]; if(!el||!L) return; var F=imEm();
        var base = key==='mono' ? ' skewX(-6deg)' : '';
        el.style.transform='translate('+(L.dx*F).toFixed(1)+'px,'+(L.dy*F).toFixed(1)+'px) rotate('+(L.r||0)+'deg) scale('+(L.s||1)+')'+base;
        el.style.display=L.hidden?'none':'';
        if(key==='dot') el.style.display=L.hidden?'none':'block';
      }
      function applyAllImLayers(){ IM_LAYER_KEYS.forEach(applyImLayer); syncImLayerUI(); }
      var IM_LAYER_NAMES = { mono: 'Monograma', dot: 'Ponto dourado', vemcom: 'VEM COM', mirandaim: 'MIRANDA' };
      function syncImLayerUI(){
        document.querySelectorAll('[data-select-im-layer]').forEach(function(chip){ var k=chip.dataset.selectImLayer; chip.setAttribute('aria-pressed', k===selectedImLayer?'true':'false'); chip.classList.toggle('layer-off', !!imLayerState[k].hidden); chip.style.display = (selectedImLayer && k!==selectedImLayer) ? 'none' : ''; });
        IM_LAYER_KEYS.forEach(function(k){ if(imLayerEls[k]) imLayerEls[k].classList.toggle('selected', k===selectedImLayer); });
        var box=document.getElementById('im-layer-controls');
        if(selectedImLayer){ box.hidden=false; var ilbl=document.getElementById('im-layer-controls-label'); if(ilbl) ilbl.textContent='Editando: '+(IM_LAYER_NAMES[selectedImLayer]||'camada'); document.getElementById('im-layer-scale').value=imLayerState[selectedImLayer].s||1; document.getElementById('im-layer-rot').value=imLayerState[selectedImLayer].r||0; document.getElementById('im-layer-hide').textContent=imLayerState[selectedImLayer].hidden?'Mostrar camada':'Ocultar camada'; } else { box.hidden=true; }
      }
      function selectImLayer(k){ selectedImLayer=k; syncImLayerUI(); }
      document.querySelectorAll('[data-select-im-layer]').forEach(function(chip){ chip.addEventListener('click', function(){ selectImLayer(chip.dataset.selectImLayer); if(!editLayers) setEditLayers(true); }); });
      var imScale=document.getElementById('im-layer-scale'), imRot=document.getElementById('im-layer-rot');
      if(imScale) imScale.addEventListener('input', function(){ if(!selectedImLayer) return; imLayerState[selectedImLayer].s=parseFloat(imScale.value)||1; applyImLayer(selectedImLayer); });
      if(imScale) imScale.addEventListener('change', saveState);
      if(imRot) imRot.addEventListener('input', function(){ if(!selectedImLayer) return; imLayerState[selectedImLayer].r=parseFloat(imRot.value)||0; applyImLayer(selectedImLayer); });
      if(imRot) imRot.addEventListener('change', saveState);
      var imHide=document.getElementById('im-layer-hide');
      if(imHide) imHide.addEventListener('click', function(){ if(!selectedImLayer) return; imLayerState[selectedImLayer].hidden=!imLayerState[selectedImLayer].hidden; applyImLayer(selectedImLayer); syncImLayerUI(); saveState(); });
      var imCenter=document.getElementById('im-layer-center');
      if(imCenter) imCenter.addEventListener('click', function(){ if(!selectedImLayer) return; imLayerState[selectedImLayer].dx=0; imLayerState[selectedImLayer].dy=0; applyImLayer(selectedImLayer); saveState(); });
      var imDone=document.getElementById('im-layer-done');
      if(imDone) imDone.addEventListener('click', function(){ selectImLayer(null); });
      var imDrag=null;
      if(imLockup){
        IM_LAYER_KEYS.forEach(function(k){
          var el=imLayerEls[k]; if(!el) return;
          el.addEventListener('pointerdown', function(e){ if(!editLayers) return; selectImLayer(k); imDrag={key:k,x:e.clientX,y:e.clientY}; try{el.setPointerCapture(e.pointerId);}catch(err){} e.preventDefault(); e.stopPropagation(); });
          el.addEventListener('pointermove', function(e){ if(!imDrag||imDrag.key!==k) return; var F=imEm(); var L=imLayerState[k]; L.dx+=(e.clientX-imDrag.x)/F; L.dy+=(e.clientY-imDrag.y)/F; imDrag.x=e.clientX; imDrag.y=e.clientY; applyImLayer(k); e.preventDefault(); });
          function endIm(){ if(imDrag){ imDrag=null; saveState(); } }
          el.addEventListener('pointerup', endIm); el.addEventListener('pointercancel', endIm);
        });
      }

      // ---------- Desfazer / refazer de TODAS as edições ----------
      // Cada salvamento vira um passo do histórico com a configuração inteira: nome,
      // fontes, cores, tamanhos, camadas das duas logos, flyer (com a foto), animação,
      // efeitos de texto e ícone. Mudanças em sequência rápida (digitar, arrastar)
      // viram um passo só (confirmação adiada de 450 ms).
      var layerHist = [];
      var layerHistIdx = -1;
      var layerHistApplying = false;
      var histTimer = null;
      var histPendingSnap = null;
      function layerSnapshot() {
        try {
          // v5.3: o retrato sai do estado EM MEMÓRIA (buildStateData), não do localStorage —
          // o histórico fica idêntico ao que está na tela em cada etapa, inclusive logo
          // depois de desfazer/refazer e de recarregar a página.
          var cfg = (typeof buildStateData === 'function' && typeof stateReady !== 'undefined' && stateReady) ? buildStateData() : (loadSavedState() || {});
          return JSON.stringify({ cfg: cfg, fx: window.__txtFx || null, icon: window.__iconName || '' });
        } catch (e) { return ''; }
      }
      function syncUndoUI() {
        var u = document.getElementById('layer-undo');
        var r = document.getElementById('layer-redo');
        if (u) u.disabled = layerHistIdx <= 0;
        if (r) r.disabled = layerHistIdx >= layerHist.length - 1;
      }
      function pushLayerHistory(snap) {
        if (!snap) return;
        if (layerHistIdx >= 0 && layerHist[layerHistIdx] === snap) { syncUndoUI(); return; }
        layerHist = layerHist.slice(0, layerHistIdx + 1);
        layerHist.push(snap);
        if (layerHist.length > 60) layerHist.shift();
        layerHistIdx = layerHist.length - 1;
        syncUndoUI();
      }
      function commitLayerHistory() {
        if (layerHistApplying) return;
        try {
          var snap = layerSnapshot();
          if (!snap) return;
          histPendingSnap = snap;
          if (histTimer) clearTimeout(histTimer);
          histTimer = setTimeout(function () { histTimer = null; var s = histPendingSnap; histPendingSnap = null; pushLayerHistory(s); }, 450);
        } catch (e) {}
      }
      function flushLayerHistory() {
        if (histTimer) { clearTimeout(histTimer); histTimer = null; }
        if (histPendingSnap) { var s = histPendingSnap; histPendingSnap = null; pushLayerHistory(s); }
      }
      function applyLayerSnapshot(snap) {
        try {
          var o = JSON.parse(snap);
          if (histTimer) { clearTimeout(histTimer); histTimer = null; }
          histPendingSnap = null;
          layerHistApplying = true;
          if (o.cfg) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(o.cfg)); } catch (e) { showSaveError(); } }
          applySavedConfig();
          if (typeof window.__applyFxIcon === 'function') window.__applyFxIcon(o.fx, o.icon);
        } catch (e) {}
        layerHistApplying = false;
        syncUndoUI();
      }
      function undoLayers() { flushLayerHistory(); if (layerHistIdx > 0) { layerHistIdx--; applyLayerSnapshot(layerHist[layerHistIdx]); } }
      function redoLayers() { flushLayerHistory(); if (layerHistIdx < layerHist.length - 1) { layerHistIdx++; applyLayerSnapshot(layerHist[layerHistIdx]); } }
      var layerUndoBtn = document.getElementById('layer-undo');
      var layerRedoBtn = document.getElementById('layer-redo');
      if (layerUndoBtn) layerUndoBtn.addEventListener('click', undoLayers);
      if (layerRedoBtn) layerRedoBtn.addEventListener('click', redoLayers);
      document.addEventListener('keydown', function (e) {
        var t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
        if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
        var k = (e.key || '').toLowerCase();
        if (k === 'z' && !e.shiftKey) { e.preventDefault(); undoLayers(); }
        else if ((k === 'z' && e.shiftKey) || k === 'y') { e.preventDefault(); redoLayers(); }
      });
      syncUndoUI();

      // Letras separadas da linha de cima (pra animação Formação)
      function refreshFormacao() {
        if (!heroLockup) return;
        heroLockup.querySelectorAll('.vem-txt .ltr').forEach(function (s, i) {
          s.style.animationDelay = (i === 0 ? 0 : (i * 0.04 - 1) * animDuration) + 'ms';
        });
      }
      function splitHeroLetters() {
        var txt = heroLockup.querySelector('.vem-txt');
        if (!txt) return;
        var text = txt.textContent;
        txt.textContent = '';
        text.split('').forEach(function (c) {
          var s = document.createElement('span');
          s.className = 'ltr';
          s.textContent = c === ' ' ? '\u00A0' : c;
          txt.appendChild(s);
        });
        refreshFormacao();
      }

      
