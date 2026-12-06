// Fazedor de Logo — Perfis de artistas, monograma, paleta e harmonias, efeitos de texto, ícones e o lembrete de backup (v5.5)
      // ================= v5.0: vários artistas, projetos, backup, paleta, ícones =================
      window.ICON_PATHS = {
        mic: 'M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.91-3c-.49 0-.9.36-.98.85C16.52 14.2 14.47 16 12 16s-4.52-1.8-4.93-4.15A1.006 1.006 0 0 0 6.09 11c-.61 0-1.09.54-1 1.14.49 3 2.89 5.35 5.91 5.78V20c0 .55.45 1 1 1s1-.45 1-1v-2.08c3.02-.43 5.42-2.78 5.91-5.78.1-.6-.39-1.14-1-1.14z',
        nota: 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z',
        estrela: 'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
        coroa: 'M3 8l4.2 3.6L12 6l4.8 5.6L21 8l-1.7 9.5H4.7L3 8zm1.9 11h14.2v2H4.9v-2z',
        raio: 'M7 2v11h3v9l7-12h-4l4-8z',
        coracao: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
      };
      window.__iconName = '';
      window.__txtFx = { shadow: false, outline: false, gradient: false };

      // ---------- Perfis de artistas ----------
      var ART_KEY = 'fazedor-artistas-v1';
      var profiles = null;
      function loadProfiles() { try { var p = JSON.parse(localStorage.getItem(ART_KEY) || 'null'); return (p && p.artists && p.artists.length) ? p : null; } catch (e) { return null; } }
      // ---------- v5.3: proteção de armazenamento ----------
      // Quanto do localStorage já está ocupado (em caracteres; o limite típico é ~5 milhões).
      var STORAGE_WARN_CHARS = 4200000;
      function storageUsedChars() {
        var total = 0;
        try {
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (!k) continue;
            var v = localStorage.getItem(k);
            total += k.length + (v ? v.length : 0);
          }
        } catch (e) {}
        return total;
      }
      function renderStorageAlert() {
        var el = document.getElementById('storage-alert');
        if (!el) return;
        var used = storageUsedChars();
        var full = used >= STORAGE_WARN_CHARS;
        el.hidden = !full;
        if (full) {
          var txt = document.getElementById('storage-alert-txt');
          if (txt) txt.textContent = 'já são cerca de ' + (used * 2 / 1048576).toFixed(1).replace('.', ',') + ' MB guardados neste aparelho, perto do limite do navegador. Exporte o backup em JSON e considere apagar projetos e versões antigos — se o armazenamento encher, novos salvamentos podem falhar.';
        }
      }
      // Grava os perfis e CONFERE a gravação relendo a chave: devolve true/false.
      // (Desde a v5.3 as fotos vivem no IndexedDB e os perfis guardam só a
      // referência "idb:…" — por isso não há mais cópia de imagem pra deduplicar aqui.)
      function saveProfiles() {
        try {
          var txt = JSON.stringify(profiles);
          localStorage.setItem(ART_KEY, txt);
          if (localStorage.getItem(ART_KEY) !== txt) throw new Error('verify');
          return true;
        } catch (e) { if (typeof showSaveError === 'function') showSaveError(); return false; }
      }
      function currentConfigData() { try { return JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}; } catch (e) { return {}; } }
      function activeProfile() { if (!profiles) return null; for (var i = 0; i < profiles.artists.length; i++) if (profiles.artists[i].id === profiles.activeId) return profiles.artists[i]; return profiles.artists[0]; }
      function newArtistId() { return 'artista-' + Date.now().toString(36) + Math.floor(Math.random() * 999); }
      function defaultProfile(label, mono) {
        return { id: newArtistId(), label: label, mono: mono || 'im', palette: null, txtFx: { shadow: false, outline: false, gradient: false }, icon: '', projects: [], data: null };
      }
      profiles = loadProfiles();
      if (!profiles) {
        var firstProfile = defaultProfile('Ícaro Miranda', 'im');
        firstProfile.data = currentConfigData();
        profiles = { activeId: firstProfile.id, artists: [firstProfile] };
        saveProfiles();
      }
      // Toda vez que o estado principal salva, o perfil do artista atual guarda a cópia dele
      var _saveStateOrig = saveState;
      saveState = function () {
        _saveStateOrig();
        try { var p = activeProfile(); if (p) { p.data = currentConfigData(); saveProfiles(); } } catch (e) {}
      };

      // ---------- Lembrete de alterações não exportadas ----------
      // Guarda a "assinatura" (JSON) do que foi exportado em backup. Se o trabalho
      // atual difere da assinatura, o aviso "Backup pendente" aparece em
      // Configurações → Projetos e backup. Sem exportação anterior, a comparação é
      // com o estado em que a página abriu (abrir a página não suja nada).
      var BACKUP_HASH_KEY = 'fazedor-backup-hash-v1';
      function profilesHash() { try { return JSON.stringify(profiles); } catch (e) { return ''; } }
      var sessionBaselineHash = profilesHash();
      function isBackupDirty() {
        var cur = profilesHash();
        if (!cur) return false;
        var stored = '';
        try { stored = localStorage.getItem(BACKUP_HASH_KEY) || ''; } catch (e) {}
        return stored ? cur !== stored : cur !== sessionBaselineHash;
      }
      // v5.5: markBackupClean CONFERE a própria gravação (relê a assinatura) e
      // devolve true/false de verdade. Quem chama (exportação, importação) só
      // anuncia "tudo salvo" se voltar true — se a gravação da assinatura falhar,
      // o aviso de backup pendente continua na tela, como deve ser.
      function markBackupClean() {
        var h = profilesHash();
        var ok = false;
        try { localStorage.setItem(BACKUP_HASH_KEY, h); ok = !!h && localStorage.getItem(BACKUP_HASH_KEY) === h; } catch (e) { ok = false; }
        renderBackupAlert();
        return ok;
      }
      function renderBackupAlert() { var el = document.getElementById('backup-alert'); if (el) el.hidden = !isBackupDirty(); }
      // v5.3: a gravação dos perfis tem DEBOUNCE — ajustes em sequência (digitar,
      // arrastar, girar o seletor de cor) não regravam todos os artistas, projetos
      // e versões a cada toque. O estado em memória muda na hora; a gravação sai em
      // até 300 ms. flushProfilesSave() força a gravação imediata e devolve
      // sucesso/falha de verdade — é ele que libera mensagens como "Versão criada".
      var _saveProfilesWrite = saveProfiles;
      var profilesSaveTimer = null;
      var profilesSavePending = false;
      function flushProfilesSave() {
        if (profilesSaveTimer) { clearTimeout(profilesSaveTimer); profilesSaveTimer = null; }
        if (!profilesSavePending) return true;
        profilesSavePending = false;
        var ok = _saveProfilesWrite();
        renderBackupAlert();
        renderStorageAlert();
        return ok;
      }
      function cancelProfilesSave() {
        if (profilesSaveTimer) { clearTimeout(profilesSaveTimer); profilesSaveTimer = null; }
        profilesSavePending = false;
      }
      saveProfiles = function () {
        profilesSavePending = true;
        renderBackupAlert();
        if (profilesSaveTimer) clearTimeout(profilesSaveTimer);
        profilesSaveTimer = setTimeout(function () { profilesSaveTimer = null; flushProfilesSave(); }, 300);
        return true;
      };
      window.addEventListener('beforeunload', function () { flushProfilesSave(); });
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flushProfilesSave(); });
      renderStorageAlert();

      // ---------- v5.3: migração das fotos antigas (dataURL inline) pro IndexedDB ----------
      // Projetos/versões salvos por versões anteriores guardam a foto inteira dentro do
      // JSON. Ao abrir o site, cada uma é copiada pro IndexedDB (uma vez, pelo conteúdo)
      // e o JSON passa a guardar só a referência — sem apagar nada se algo falhar.
      (function migrateInlinePhotos() {
        if (typeof photoStorePut !== 'function' || !profiles) return;
        var jobs = [];
        function visit(cfg) {
          if (!cfg || typeof cfg !== 'object' || !cfg.flyer || typeof cfg.flyer.photo !== 'string') return;
          if (cfg.flyer.photo.indexOf('data:') !== 0) return;
          var fly = cfg.flyer;
          jobs.push(photoStorePut(fly.photo).then(function (id) { fly.photo = 'idb:' + id; }).catch(function () {}));
        }
        profiles.artists.forEach(function (a) {
          visit(a.data);
          (a.projects || []).forEach(function (p) { visit(p.data); (p.versions || []).forEach(function (v) { visit(v.data); }); });
        });
        if (jobs.length) Promise.all(jobs).then(function () { saveProfiles(); flushProfilesSave(); });
      })();

      // Gancho do Desfazer/Refazer global: reaplica efeitos de texto e ícone de um passo do histórico
      window.__applyFxIcon = function (fx, icon) {
        if (fx) {
          window.__txtFx = { shadow: !!fx.shadow, outline: !!fx.outline, gradient: !!fx.gradient };
          var p = activeProfile();
          if (p) p.txtFx = { shadow: window.__txtFx.shadow, outline: window.__txtFx.outline, gradient: window.__txtFx.gradient };
          applyTxtFxUI();
        }
        if (typeof icon === 'string') applyIcon(icon, false);
        saveProfiles();
      };
      var _applyColorsOrig = applyColors;
      applyColors = function () { _applyColorsOrig(); try { renderHarmonies(); } catch (e) {} };

      function defaultConfigFor(label, mainName) {
        return {
          name: { top: 'VEM AÍ', prefix: 'com', main: mainName || label },
          colors: { ink: '#F6EAD2', accent: '#E9A13B', bg: '#16110B' },
          flyer: { 'fly-artist': label, 'fly-kicker': 'Vem aí', 'fly-date': '2026-12-06', 'fly-open': '21h', 'fly-start': '23h', 'fly-venue': '', 'fly-city': '', 'fly-price': '', 'fly-insta': '', 'fly-link': '', 'fly-agenda': '', 'fly-template': 'palco' }
        };
      }
      function switchArtist(id) {
        var cur = activeProfile();
        if (cur) cur.data = currentConfigData();
        var next = null;
        profiles.artists.forEach(function (a) { if (a.id === id) next = a; });
        if (!next) return;
        profiles.activeId = id;
        saveProfiles();
        flushProfilesSave(); // grava já: a página recarrega em seguida
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(next.data || {})); } catch (e) { if (typeof showSaveError === 'function') showSaveError(); }
        location.reload();
      }
      function deleteArtist(id) {
        if (profiles.artists.length <= 1) return;
        var wasActive = profiles.activeId === id;
        profiles.artists = profiles.artists.filter(function (a) { return a.id !== id; });
        if (wasActive) {
          profiles.activeId = profiles.artists[0].id;
          saveProfiles();
          flushProfilesSave(); // grava já: a página recarrega em seguida
          // v5.4: o estado principal passa a ser o do novo artista ANTES da varredura,
          // pra foto do artista excluído não parecer "em uso" — aí a varredura remove
          // as fotos que ficaram sem referência, e só então a página recarrega.
          try { localStorage.setItem(SAVE_KEY, JSON.stringify(profiles.artists[0].data || {})); } catch (e) { if (typeof showSaveError === 'function') showSaveError(); }
          // A página recarrega já já: as referências em memória do artista excluído
          // (foto aberta no flyer e passos do Desfazer) também saem de cena, pra
          // varredura enxergar o que realmente ficou sem dono.
          try { if (typeof flyerPhotoRef !== 'undefined') flyerPhotoRef = null; } catch (e) {}
          try { if (typeof layerHist !== 'undefined') layerHist = []; if (typeof histPendingSnap !== 'undefined') histPendingSnap = null; } catch (e) {}
          if (typeof sweepOrphanPhotos === 'function') {
            var reloadPage = function () { location.reload(); };
            sweepOrphanPhotos().then(reloadPage, reloadPage);
          } else {
            location.reload();
          }
          return;
        }
        saveProfiles();
        flushProfilesSave();
        if (typeof sweepOrphanPhotos === 'function') sweepOrphanPhotos(); // v5.4: fotos do artista excluído não ficam órfãs
        buildArtistUI();
      }

      // ---------- Monograma / sigla do artista ----------
      function applyMonogram(mono) {
        mono = (mono || 'im').toString();
        if (!mono) mono = 'im';
        window.MONO = mono;
        document.querySelectorAll('.im-i').forEach(function (e) { e.textContent = mono.charAt(0); });
        document.querySelectorAll('.im-m').forEach(function (e) { e.textContent = mono.slice(1); e.style.display = mono.length > 1 ? '' : 'none'; });
        document.querySelectorAll('.h-sym, .v-sym, .sym-only').forEach(function (e) {
          Array.prototype.forEach.call(e.childNodes, function (n) { if (n.nodeType === 3) n.nodeValue = mono; });
        });
        document.querySelectorAll('.wm-giant').forEach(function (e) { e.textContent = mono; });
      }
      function applyArtistLabels() {
        var p = activeProfile();
        if (!p) return;
        var lbl = document.querySelector('#im-stage .im-bg-label');
        if (lbl) lbl.textContent = 'LOGO DE ' + p.label.toUpperCase() + ' · MONOGRAMA ' + (p.mono || 'im').toUpperCase();
        var card = document.querySelector('[data-variation="im"]');
        if (card) {
          card.setAttribute('aria-label', 'Aplicar a variação com o monograma de ' + p.label + ' na prévia');
          var strong = card.querySelector('.meta strong');
          if (strong) strong.textContent = 'Monograma de ' + p.label + ' (' + (p.mono || 'im') + ')';
          var span = card.querySelector('.meta span');
          if (span) span.textContent = 'A logo do monograma: sigla “' + (p.mono || 'im') + '”, Ponto dourado, branco sobre preto.';
        }
      }

      // ---------- Edição: grade de ajuda + ajuste fino das camadas ----------
      var gridOn = false;
      function setGrid(on) {
        gridOn = !!on;
        ['stage-grid', 'im-grid'].forEach(function (id) { var g = document.getElementById(id); if (g) g.hidden = !gridOn; });
        var b = document.getElementById('grid-toggle');
        if (b) { b.setAttribute('aria-pressed', gridOn ? 'true' : 'false'); b.textContent = gridOn ? 'Grade de ajuda: ligada' : 'Grade de ajuda'; }
      }
      var gridBtn = document.getElementById('grid-toggle');
      if (gridBtn) gridBtn.addEventListener('click', function () { setGrid(!gridOn); });
      function nudgeLayer(im, dx, dy) {
        if (im) {
          if (typeof selectedImLayer === 'undefined' || !selectedImLayer || typeof imLayerState === 'undefined' || !imLayerState[selectedImLayer]) return;
          imLayerState[selectedImLayer].dx += dx; imLayerState[selectedImLayer].dy += dy; applyImLayer(selectedImLayer);
        } else {
          if (typeof selectedLayer === 'undefined' || !selectedLayer || typeof layerState === 'undefined' || !layerState[selectedLayer]) return;
          layerState[selectedLayer].dx += dx; layerState[selectedLayer].dy += dy; applyLayer(selectedLayer);
        }
        saveState();
      }
      document.querySelectorAll('[data-nudge]').forEach(function (b) {
        b.addEventListener('click', function () { var p = b.getAttribute('data-nudge').split(','); nudgeLayer(false, parseFloat(p[0]), parseFloat(p[1])); });
      });
      document.querySelectorAll('[data-nudge-im]').forEach(function (b) {
        b.addEventListener('click', function () { var p = b.getAttribute('data-nudge-im').split(','); nudgeLayer(true, parseFloat(p[0]), parseFloat(p[1])); });
      });
      document.addEventListener('keydown', function (e) {
        var t = e.target;
        if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
        var step = e.shiftKey ? 0.1 : 0.02, dx = 0, dy = 0;
        if (e.key === 'ArrowLeft') dx = -step; else if (e.key === 'ArrowRight') dx = step;
        else if (e.key === 'ArrowUp') dy = -step; else if (e.key === 'ArrowDown') dy = step; else return;
        var im = document.body.classList.contains('editing-im');
        var has = im ? (typeof selectedImLayer !== 'undefined' && !!selectedImLayer) : (typeof selectedLayer !== 'undefined' && !!selectedLayer);
        if (has) { e.preventDefault(); nudgeLayer(im, dx, dy); }
      });

      // ---------- Interface de artistas ----------
      function buildArtistUI() {
        var sel = document.getElementById('artist-select');
        if (sel) {
          sel.innerHTML = '';
          profiles.artists.forEach(function (a) { var o = document.createElement('option'); o.value = a.id; o.textContent = a.label; sel.appendChild(o); });
          sel.value = profiles.activeId;
        }
        renderArtistList();
      }
      function renderArtistList() {
        var ul = document.getElementById('artist-list');
        if (!ul) return;
        ul.innerHTML = '';
        profiles.artists.forEach(function (a) {
          var li = document.createElement('li');
          li.className = 'artist-item' + (a.id === profiles.activeId ? ' active' : '');
          var mono = document.createElement('span');
          mono.className = 'artist-mono';
          mono.textContent = a.mono || 'im';
          li.appendChild(mono);
          var inp = document.createElement('input');
          inp.type = 'text';
          inp.value = a.label;
          inp.maxLength = 40;
          inp.setAttribute('aria-label', 'Nome do artista');
          inp.addEventListener('change', function () { a.label = inp.value.trim() || a.label; saveProfiles(); buildArtistUI(); applyArtistLabels(); });
          li.appendChild(inp);
          var monoInp = document.createElement('input');
          monoInp.type = 'text';
          monoInp.value = a.mono || 'im';
          monoInp.maxLength = 3;
          monoInp.style.maxWidth = '74px';
          monoInp.setAttribute('aria-label', 'Sigla (monograma) do artista');
          monoInp.addEventListener('change', function () {
            a.mono = (monoInp.value.trim() || 'im').toLowerCase();
            saveProfiles();
            if (a.id === profiles.activeId) { applyMonogram(a.mono); applyArtistLabels(); }
            renderArtistList();
          });
          li.appendChild(monoInp);
          if (a.id !== profiles.activeId) {
            var use = document.createElement('button');
            use.type = 'button'; use.className = 'reset-btn'; use.textContent = 'Usar este';
            use.addEventListener('click', function () { switchArtist(a.id); });
            li.appendChild(use);
          } else {
            var tag = document.createElement('span');
            tag.className = 'artist-now'; tag.textContent = 'Artista atual';
            li.appendChild(tag);
          }
          if (profiles.artists.length > 1) {
            var del = document.createElement('button');
            del.type = 'button'; del.className = 'reset-btn'; del.textContent = 'Excluir';
            del.addEventListener('click', function () {
              if (del.dataset.armed) { deleteArtist(a.id); }
              else { del.dataset.armed = '1'; del.textContent = 'Confirmar exclusão?'; setTimeout(function () { delete del.dataset.armed; del.textContent = 'Excluir'; }, 3200); }
            });
            li.appendChild(del);
          }
          ul.appendChild(li);
        });
      }
      var artistSel = document.getElementById('artist-select');
      if (artistSel) artistSel.addEventListener('change', function () { if (artistSel.value !== profiles.activeId) switchArtist(artistSel.value); });
      var manageBtn = document.getElementById('artist-manage-btn');
      var artistPanel = document.getElementById('artist-panel');
      if (manageBtn && artistPanel) manageBtn.addEventListener('click', function () {
        var open = artistPanel.hidden;
        artistPanel.hidden = !open;
        manageBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      var createBtn = document.getElementById('artist-create');
      if (createBtn) createBtn.addEventListener('click', function () {
        var label = (document.getElementById('artist-new-name').value || '').trim() || 'Novo artista';
        var main = (document.getElementById('artist-new-main').value || '').trim() || label;
        var mono = (document.getElementById('artist-new-mono').value || '').trim().toLowerCase();
        if (!mono) { mono = label.split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join('').toLowerCase() || 'im'; }
        var prof = defaultProfile(label, mono);
        prof.data = defaultConfigFor(label, main);
        profiles.artists.push(prof);
        profiles.activeId = prof.id;
        saveProfiles();
        flushProfilesSave(); // grava já: a página recarrega em seguida
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(prof.data)); } catch (e) { if (typeof showSaveError === 'function') showSaveError(); }
        location.reload();
      });

      // ---------- Menu único “Restaurar…” ----------
      (function buildRestoreMenu() {
        var stageTools = document.querySelector('.stage-tools');
        if (!stageTools) return;
        var defs = [
          ['name-reset', 'Nome original', 'Apaga o nome digitado e volta pra “Vem aí com Miranda”.'],
          ['size-reset', 'Tamanhos originais', 'Volta todos os tamanhos pra 100%.'],
          ['color-reset', 'Cores originais', 'Apaga as cores escolhidas e volta ao palco original (creme, dourado e fundo escuro).'],
          ['layer-reset-all', 'Posições das camadas', 'Desfaz os movimentos das peças das duas logos deste artista.'],
          ['fx-reset', 'Elementos do visual', 'Volta os efeitos do telão ao padrão.'],
          ['reset-all', 'Restaurar tudo', 'Apaga TODAS as edições deste artista e volta à logo original.']
        ];
        var wrap = document.createElement('div');
        wrap.className = 'restore-wrap';
        var toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'reset-btn';
        toggle.textContent = 'Restaurar…';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-haspopup', 'true');
        var menu = document.createElement('div');
        menu.className = 'restore-menu';
        menu.hidden = true;
        menu.setAttribute('role', 'menu');
        menu.setAttribute('aria-label', 'Restaurar o quê?');
        var moved = 0;
        defs.forEach(function (d) {
          var b = document.getElementById(d[0]);
          if (!b) return;
          moved++;
          b.classList.add('restore-opt');
          b.setAttribute('role', 'menuitem');
          b.innerHTML = '';
          var s = document.createElement('strong'); s.textContent = d[1];
          var sm = document.createElement('small'); sm.textContent = d[2];
          b.appendChild(s); b.appendChild(sm);
          b.addEventListener('click', function () { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); });
          menu.appendChild(b);
        });
        if (!moved) return;
        toggle.addEventListener('click', function () {
          var open = menu.hidden;
          menu.hidden = !open;
          toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) { menu.hidden = true; toggle.setAttribute('aria-expanded', 'false'); } });
        wrap.appendChild(toggle);
        wrap.appendChild(menu);
        stageTools.appendChild(wrap);
      })();

      // ---------- Rótulos acessíveis das prévias das variações ----------
      var VAR_LABELS = { minha: 'Prévia da edição pronta Noite azul', principal: 'Prévia da variação Principal', clara: 'Prévia da variação Clara', 'mono-w': 'Prévia da variação Monocromática branca', 'mono-b': 'Prévia da variação Monocromática preta', im: 'Prévia da logo do monograma', selo: 'Prévia do selo redondo', horizontal: 'Prévia da variação Horizontal', vertical: 'Prévia da variação Vertical', simbolo: 'Prévia do símbolo isolado', wordmark: 'Prévia de só o nome', watermark: 'Prévia da marca d’água', 'agenda-var': 'Prévia da versão agenda' };
      document.querySelectorAll('.var-card').forEach(function (card) {
        var pv = card.querySelector('.preview');
        if (pv && VAR_LABELS[card.dataset.variation]) { pv.setAttribute('role', 'img'); pv.setAttribute('aria-label', VAR_LABELS[card.dataset.variation]); }
      });

      // ---------- Efeitos de texto ----------
      function applyTxtFxUI() {
        var fx = window.__txtFx;
        document.body.classList.toggle('txt-shadow', !!fx.shadow);
        document.body.classList.toggle('txt-outline', !!fx.outline);
        document.body.classList.toggle('txt-gradient', !!fx.gradient);
        document.querySelectorAll('[data-txtfx]').forEach(function (b) { b.setAttribute('aria-pressed', fx[b.dataset.txtfx] ? 'true' : 'false'); });
      }
      document.querySelectorAll('[data-txtfx]').forEach(function (b) {
        b.addEventListener('click', function () {
          var k = b.dataset.txtfx;
          window.__txtFx[k] = !window.__txtFx[k];
          var p = activeProfile();
          if (p) { p.txtFx = { shadow: !!window.__txtFx.shadow, outline: !!window.__txtFx.outline, gradient: !!window.__txtFx.gradient }; saveProfiles(); }
          applyTxtFxUI();
        });
      });

      // ---------- Biblioteca de ícones ----------
      function applyIcon(name, saveIt) {
        window.__iconName = name || '';
        var path = document.getElementById('hero-icon-path');
        if (path) path.setAttribute('d', name && window.ICON_PATHS[name] ? window.ICON_PATHS[name] : '');
        if (typeof layerState !== 'undefined' && layerState && layerState.icone) {
          layerState.icone.hidden = !name;
          if (typeof applyLayer === 'function') applyLayer('icone');
          if (typeof syncLayerUI === 'function') syncLayerUI();
        }
        document.querySelectorAll('[data-icon]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.icon === (name || '') ? 'true' : 'false'); });
        if (saveIt) { var p = activeProfile(); if (p) { p.icon = name || ''; saveProfiles(); } if (typeof saveState === 'function') saveState(); }
      }
      document.querySelectorAll('[data-icon]').forEach(function (b) {
        b.addEventListener('click', function () { applyIcon(b.dataset.icon || '', true); });
      });

      // ---------- Paleta do artista + harmonias ----------
      function hexToHsl(hex) {
        var m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
        if (!m) return null;
        var n = parseInt(m[1], 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0;
        if (mx !== mn) {
          var d = mx - mn;
          s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
          if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
          else if (mx === g) h = ((b - r) / d + 2) * 60;
          else h = ((r - g) / d + 4) * 60;
        }
        return { h: h, s: Math.round(s * 100), l: Math.round(l * 100) };
      }
      function hslToHex(h, s, l) {
        h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(0, Math.min(100, l)) / 100;
        var c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
        if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
        function ch(v) { var s2 = Math.round((v + m) * 255).toString(16); return s2.length < 2 ? '0' + s2 : s2; }
        return ('#' + ch(r) + ch(g) + ch(b)).toUpperCase();
      }
      function renderPalette() {
        var box = document.getElementById('pal-chips');
        if (!box) return;
        var p = activeProfile();
        var list = (p && p.palette && p.palette.length) ? p.palette : [currentColors.accent, currentColors.ink, currentColors.bg];
        box.innerHTML = '';
        list.forEach(function (hex) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'pal-chip';
          b.style.background = hex;
          b.title = hex;
          b.setAttribute('aria-label', 'Aplicar a cor ' + hex + ' como destaque');
          b.addEventListener('click', function () { currentColors.accent = String(hex).toUpperCase(); applyColors(); });
          box.appendChild(b);
        });
      }
      var palAddBtn = document.getElementById('pal-add');
      if (palAddBtn) palAddBtn.addEventListener('click', function () {
        var p = activeProfile();
        if (!p) return;
        if (!p.palette || !p.palette.length) p.palette = [currentColors.accent, currentColors.ink, currentColors.bg];
        if (p.palette.indexOf(currentColors.accent) < 0) p.palette.push(currentColors.accent);
        saveProfiles();
        renderPalette();
      });
      function renderHarmonies() {
        var box = document.getElementById('harm-list');
        if (!box) return;
        var hsl = hexToHsl(currentColors.accent);
        if (!hsl) { box.innerHTML = ''; return; }
        var acc = currentColors.accent.toUpperCase();
        var defs = [
          { name: 'Monocromática', dots: [hslToHex(hsl.h, hsl.s, Math.min(86, hsl.l + 22)), acc, hslToHex(hsl.h, hsl.s, Math.max(12, hsl.l - 22))], accent: null, bg: hslToHex(hsl.h, Math.min(60, hsl.s), 10) },
          { name: 'Análoga', dots: [hslToHex(hsl.h - 30, hsl.s, hsl.l), acc, hslToHex(hsl.h + 30, hsl.s, hsl.l)], accent: hslToHex(hsl.h + 30, hsl.s, hsl.l), bg: null },
          { name: 'Complementar', dots: [hslToHex(hsl.h + 180, hsl.s, hsl.l), acc, hslToHex(hsl.h + 180, Math.max(12, hsl.s - 25), Math.max(16, hsl.l - 16))], accent: hslToHex(hsl.h + 180, hsl.s, hsl.l), bg: null }
        ];
        box.innerHTML = '';
        defs.forEach(function (d) {
          var row = document.createElement('div');
          row.className = 'harm-row';
          var nm = document.createElement('span');
          nm.className = 'harm-name';
          nm.textContent = d.name;
          row.appendChild(nm);
          d.dots.forEach(function (hex) { var i = document.createElement('i'); i.className = 'harm-dot'; i.style.background = hex; i.setAttribute('aria-hidden', 'true'); row.appendChild(i); });
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'reset-btn';
          btn.textContent = 'Aplicar';
          btn.setAttribute('aria-label', 'Aplicar harmonia ' + d.name);
          btn.addEventListener('click', function () {
            if (d.accent) currentColors.accent = d.accent;
            if (d.bg) { currentColors.bg = d.bg; if (typeof bgStyle !== 'undefined') bgStyle = { type: 'solid' }; if (typeof applyStageBg === 'function') applyStageBg(); }
            applyColors();
          });
          row.appendChild(btn);
          box.appendChild(row);
        });
      }

      
