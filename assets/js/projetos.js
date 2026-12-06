// Fazedor de Logo — Projetos salvos e suas versões, backup em JSON, tamanhos prontos de exportação e agenda visual do mês (v5.1)
// ---------- Projetos salvos (com versões nomeadas dentro de cada projeto) ----------
      var openVersionsFor = null; // id do projeto com o painel de versões aberto
      function cloneData(o) { return JSON.parse(JSON.stringify(o || {})); }
      function loadProjectData(data) {
        var pp = activeProfile();
        if (pp) { pp.data = cloneData(data); saveProfiles(); }
        try { localStorage.setItem(SAVE_KEY, JSON.stringify(data || {})); } catch (e) { if (typeof showSaveError === 'function') showSaveError(); }
        location.reload();
      }
      function renderProjects() {
        var list = document.getElementById('proj-list');
        var empty = document.getElementById('proj-empty');
        if (!list) return;
        var p = activeProfile();
        var arr = (p && p.projects) ? p.projects : [];
        list.innerHTML = '';
        if (empty) empty.hidden = arr.length > 0;
        arr.forEach(function (pr) {
          if (!pr.versions) pr.versions = [];
          var li = document.createElement('li');
          li.className = 'proj-item';
          var nm = document.createElement('span');
          nm.className = 'proj-name';
          nm.textContent = pr.name;
          li.appendChild(nm);
          function mkBtn(txt, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'reset-btn'; b.textContent = txt; b.addEventListener('click', fn); li.appendChild(b); return b; }
          mkBtn('Abrir', function () { loadProjectData(pr.data); });
          mkBtn('Duplicar', function () {
            var pp = activeProfile();
            if (!pp) return;
            pp.projects.push({ id: 'proj-' + Date.now().toString(36), name: pr.name + ' (cópia)', data: cloneData(pr.data), versions: cloneData(pr.versions), activeVersionId: pr.activeVersionId || null });
            saveProfiles();
            renderProjects();
          });
          var verBtn = mkBtn('Versões' + (pr.versions.length ? ' (' + pr.versions.length + ')' : ''), function () {
            openVersionsFor = openVersionsFor === pr.id ? null : pr.id;
            renderProjects();
          });
          verBtn.setAttribute('aria-expanded', openVersionsFor === pr.id ? 'true' : 'false');
          mkBtn('Renomear', function () {
            var inp = document.createElement('input');
            inp.type = 'text'; inp.className = 'proj-name-input'; inp.value = pr.name; inp.maxLength = 40;
            inp.setAttribute('aria-label', 'Novo nome do projeto');
            li.replaceChild(inp, nm);
            inp.focus(); inp.select();
            function commit() { pr.name = inp.value.trim() || pr.name; saveProfiles(); renderProjects(); }
            inp.addEventListener('blur', commit);
            inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') inp.blur(); });
          });
          var del = mkBtn('Excluir', function () {
            if (del.dataset.armed) {
              var pp = activeProfile();
              if (pp) { pp.projects = pp.projects.filter(function (x) { return x.id !== pr.id; }); saveProfiles(); }
              renderProjects();
            } else {
              del.dataset.armed = '1'; del.textContent = 'Confirmar exclusão?';
              setTimeout(function () { delete del.dataset.armed; del.textContent = 'Excluir'; }, 3200);
            }
          });
          // ----- Versões nomeadas deste projeto -----
          var verBox = document.createElement('div');
          verBox.className = 'ver-box';
          verBox.hidden = openVersionsFor !== pr.id;
          if (!pr.versions.length) {
            var hint = document.createElement('span');
            hint.className = 'ver-hint';
            hint.textContent = 'Nenhuma versão ainda. Crie uma com o estado atual do editor — ex.: Original, São João, Carnaval, Evento especial — e volte pra ela quando quiser, sem duplicar o projeto.';
            verBox.appendChild(hint);
          }
          var vul = document.createElement('ul');
          vul.className = 'ver-list';
          pr.versions.forEach(function (v) {
            var vli = document.createElement('li');
            vli.className = 'ver-item' + (pr.activeVersionId === v.id ? ' active' : '');
            var vn = document.createElement('span');
            vn.className = 'ver-name';
            vn.textContent = v.name;
            vli.appendChild(vn);
            if (pr.activeVersionId === v.id) {
              var now = document.createElement('span');
              now.className = 'ver-now';
              now.textContent = 'Versão ativa';
              vli.appendChild(now);
            }
            function mkVerBtn(txt, fn) { var b = document.createElement('button'); b.type = 'button'; b.className = 'reset-btn'; b.textContent = txt; b.addEventListener('click', fn); vli.appendChild(b); return b; }
            mkVerBtn('Usar esta versão', function () {
              pr.data = cloneData(v.data);
              pr.activeVersionId = v.id;
              saveProfiles();
              loadProjectData(pr.data);
            });
            var vdel = mkVerBtn('Excluir', function () {
              if (vdel.dataset.armed) {
                pr.versions = pr.versions.filter(function (x) { return x.id !== v.id; });
                if (pr.activeVersionId === v.id) pr.activeVersionId = null;
                saveProfiles();
                renderProjects();
              } else {
                vdel.dataset.armed = '1'; vdel.textContent = 'Confirmar exclusão?';
                setTimeout(function () { delete vdel.dataset.armed; vdel.textContent = 'Excluir'; }, 3200);
              }
            });
            vul.appendChild(vli);
          });
          verBox.appendChild(vul);
          var verNew = document.createElement('div');
          verNew.className = 'ver-new';
          var verInp = document.createElement('input');
          verInp.type = 'text';
          verInp.maxLength = 40;
          verInp.placeholder = 'Nome da versão (ex.: São João)';
          verInp.setAttribute('aria-label', 'Nome da nova versão do projeto ' + pr.name);
          verNew.appendChild(verInp);
          var verCreate = document.createElement('button');
          verCreate.type = 'button';
          verCreate.className = 'reset-btn';
          verCreate.textContent = 'Criar versão do estado atual';
          verCreate.addEventListener('click', function () {
            var vname = verInp.value.trim() || ('Versão ' + (pr.versions.length + 1));
            var nv = { id: 'ver-' + Date.now().toString(36) + Math.floor(Math.random() * 999), name: vname, data: currentConfigData() };
            pr.versions.push(nv);
            pr.activeVersionId = nv.id;
            pr.data = cloneData(nv.data);
            saveProfiles();
            renderProjects();
            if (typeof exportDone === 'function') exportDone('Versão “' + vname + '” criada no projeto ' + pr.name + ' — ela guarda o estado atual do editor.');
          });
          verNew.appendChild(verCreate);
          verBox.appendChild(verNew);
          li.appendChild(verBox);
          list.appendChild(li);
        });
      }
      var projSaveBtn = document.getElementById('proj-save-btn');
      if (projSaveBtn) projSaveBtn.addEventListener('click', function () {
        var p = activeProfile();
        if (!p) return;
        var nameInp = document.getElementById('proj-name');
        var name = (nameInp && nameInp.value.trim()) || ('Projeto ' + ((p.projects ? p.projects.length : 0) + 1));
        if (!p.projects) p.projects = [];
        p.projects.push({ id: 'proj-' + Date.now().toString(36), name: name, data: currentConfigData(), versions: [], activeVersionId: null });
        saveProfiles();
        if (nameInp) nameInp.value = '';
        renderProjects();
        if (typeof exportDone === 'function') exportDone('Projeto salvo: ' + name + ' (artista ' + p.label + ')');
      });

      // ---------- Backup em JSON ----------
      function downloadJson(obj, filename) {
        var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = filename;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      }
      var expAllBtn = document.getElementById('backup-export-all');
      if (expAllBtn) expAllBtn.addEventListener('click', function () {
        var p = activeProfile();
        if (p) p.data = currentConfigData();
        downloadJson({ app: 'fazedor-de-logo', kind: 'completo', version: '5.1', profiles: profiles }, 'fazedor-de-logo-backup.json');
        markBackupClean();
        if (typeof exportDone === 'function') exportDone('Backup exportado: todos os artistas e projetos em JSON.');
      });
      var expOneBtn = document.getElementById('backup-export-one');
      if (expOneBtn) expOneBtn.addEventListener('click', function () {
        var p = activeProfile();
        if (!p) return;
        p.data = currentConfigData();
        downloadJson({ app: 'fazedor-de-logo', kind: 'artista', version: '5.1', artist: p }, 'artista-' + slugifyName(p.label) + '.json');
        markBackupClean();
        if (typeof exportDone === 'function') exportDone('Artista exportado: ' + p.label + ' (JSON)');
      });
      var backupFile = document.getElementById('backup-file');
      if (backupFile) backupFile.addEventListener('change', function () {
        var f = backupFile.files && backupFile.files[0];
        if (!f) return;
        var rd = new FileReader();
        rd.onload = function () {
          try {
            var obj = JSON.parse(rd.result);
            if (obj && obj.profiles && obj.profiles.artists && obj.profiles.artists.length) {
              profiles = obj.profiles;
              var ok = profiles.artists.some(function (a) { return a.id === profiles.activeId; });
              if (!ok) profiles.activeId = profiles.artists[0].id;
              saveProfiles();
              markBackupClean();
              var p = activeProfile();
              try { localStorage.setItem(SAVE_KEY, JSON.stringify((p && p.data) || {})); } catch (e) { if (typeof showSaveError === 'function') showSaveError(); }
              location.reload();
              return;
            }
            if (obj && obj.artist && obj.artist.label) {
              var art = obj.artist;
              art.id = newArtistId();
              if (!art.projects) art.projects = [];
              profiles.artists.push(art);
              profiles.activeId = art.id;
              saveProfiles();
              markBackupClean();
              try { localStorage.setItem(SAVE_KEY, JSON.stringify(art.data || {})); } catch (e) { if (typeof showSaveError === 'function') showSaveError(); }
              location.reload();
              return;
            }
            if (typeof exportError === 'function') exportError('Esse arquivo não é um backup do Fazedor de Logo. Nada foi importado.');
          } catch (e) {
            if (typeof exportError === 'function') exportError('Não deu pra ler o arquivo de backup. Nada foi importado.');
          }
        };
        rd.readAsText(f);
        backupFile.value = '';
      });

      // ---------- Tamanhos prontos de exportação ----------
      // Composição por formato: o fundo (cor/gradiente + brilho de palco) pinta o
      // formato inteiro e a logo entra dimensionada pra proporção de cada um —
      // nada de logo horizontal perdida no meio de um A4 vertical.
      function renderPresetCanvas(kind) {
        var SIZES = { perfil: [1080, 1080], capa: [1920, 1080], story: [1080, 1920], post: [1080, 1350], a4: [2480, 3508] };
        var S = SIZES[kind];
        if (!S) return null;
        var W = S[0], H = S[1];
        var c = document.createElement('canvas');
        c.width = W; c.height = H;
        var x = c.getContext('2d');
        if (bgStyle && bgStyle.type === 'grad') {
          var grd = x.createLinearGradient(0, 0, W * 0.25, H);
          grd.addColorStop(0, bgStyle.c1); grd.addColorStop(1, bgStyle.c2);
          x.fillStyle = grd;
        } else {
          x.fillStyle = currentColors.bg;
        }
        x.fillRect(0, 0, W, H);
        var glow = x.createRadialGradient(W / 2, -H * 0.08, 20, W / 2, -H * 0.08, H * 0.75);
        glow.addColorStop(0, hexToRgbaAnim(currentColors.accent, 0.30)); glow.addColorStop(1, hexToRgbaAnim(currentColors.accent, 0));
        x.fillStyle = glow; x.fillRect(0, 0, W, H);
        if (kind === 'perfil') {
          var badge = renderBadge();
          var bd = Math.min(W, H) * 0.92;
          x.drawImage(badge, (W - bd) / 2, (H - bd) / 2, bd, bd);
          return c;
        }
        var src = renderLogo('alpha'); // logo sem fundo: compõe sobre o fundo do formato
        var maxW = W * 0.86;
        var maxH = H * (kind === 'capa' ? 0.88 : 0.60);
        var sc = Math.min(maxW / src.width, maxH / src.height);
        var w = src.width * sc, h = src.height * sc;
        var cy = kind === 'story' ? H * 0.42 : (kind === 'a4' ? H * 0.40 : H / 2);
        x.drawImage(src, (W - w) / 2, cy - h / 2, w, h);
        return c;
      }
      document.querySelectorAll('[data-preset-dl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var kind = btn.dataset.presetDl;
          btn.disabled = true;
          document.fonts.ready.then(function () {
            var canvas = renderPresetCanvas(kind);
            if (canvas) downloadCanvas(canvas, slugifyName(logoDisplayName()) + '-' + kind + '.png');
            btn.disabled = false;
          }).catch(function () { btn.disabled = false; if (typeof exportError === 'function') exportError('Não deu pra gerar esse tamanho. Tente de novo.'); });
        });
      });

      // ---------- Agenda visual do mês ----------
      function renderAgendaMonth() {
        var mv = (document.getElementById('agenda-month') || {}).value || '';
        var ym = /^(\d{4})-(\d{2})$/.exec(mv);
        var dp = (typeof flyerDateParts === 'function') ? flyerDateParts() : null;
        var year = ym ? +ym[1] : (dp ? dp.year : 2026);
        var month = ym ? +ym[2] : (dp ? dp.month : 12);
        var shows = {}; // dia -> LISTA de cidades (dois shows no mesmo dia não se apagam mais)
        flyerLines().forEach(function (ln) {
          var m = /^\S+ (\d{2})\/(\d{2}) · (.*)$/.exec(ln);
          if (m && +m[2] === month) { var d = +m[1]; if (!shows[d]) shows[d] = []; shows[d].push(m[3]); }
        });
        var W = 1200, H = 1500;
        var c = document.createElement('canvas');
        c.width = W; c.height = H;
        var x = c.getContext('2d');
        x.fillStyle = currentColors.bg; x.fillRect(0, 0, W, H);
        var g = x.createRadialGradient(W / 2, -80, 40, W / 2, -80, H * 0.6);
        g.addColorStop(0, hexToRgbaAnim(currentColors.accent, 0.35)); g.addColorStop(1, hexToRgbaAnim(currentColors.accent, 0));
        x.fillStyle = g; x.fillRect(0, 0, W, H);
        x.textAlign = 'center';
        var artist = (flyVal('fly-artist') || logoDisplayName()).toUpperCase();
        x.fillStyle = currentColors.accent;
        x.font = '700 40px "Archivo", sans-serif';
        x.fillText('AGENDA DE SHOWS', W / 2, 110);
        x.fillStyle = currentColors.ink;
        fitFont(x, artist, currentDisplay.family, effDisplayWeight(), W * 0.9, 120, false);
        x.fillText(artist, W / 2, 235);
        x.fillStyle = currentColors.accent;
        x.font = '400 64px "' + currentDisplay.family + '", sans-serif';
        x.fillText((MONTH_FULL[month - 1] || '').toUpperCase() + ' · ' + year, W / 2, 325);
        var wd = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
        var gx = 60, gw = (W - 120) / 7, gy = 380, ch = 148;
        x.font = '700 30px "Archivo", sans-serif';
        wd.forEach(function (d, i) { x.fillStyle = currentColors.accent; x.fillText(d, gx + gw * i + gw / 2, gy - 18); });
        var first = new Date(year, month - 1, 1).getDay();
        var days = new Date(year, month, 0).getDate();
        var cell = first, day;
        for (day = 1; day <= days; day++) {
          var col = cell % 7, row = Math.floor(cell / 7);
          var cx0 = gx + gw * col, cy0 = gy + ch * row;
          var cities = shows[day];
          if (cities) {
            x.fillStyle = currentColors.accent;
            x.beginPath();
            if (x.roundRect) x.roundRect(cx0 + 5, cy0 + 5, gw - 10, ch - 10, 14); else x.rect(cx0 + 5, cy0 + 5, gw - 10, ch - 10);
            x.fill();
            x.fillStyle = '#221503';
            x.font = '800 52px "Archivo", sans-serif';
            x.fillText(String(day), cx0 + gw / 2, cy0 + 66);
            if (cities.length === 1) {
              x.font = '700 25px "Archivo", sans-serif';
              var cityTxt = cities[0].length > 11 ? cities[0].slice(0, 10) + '…' : cities[0];
              x.fillText(cityTxt.toUpperCase(), cx0 + gw / 2, cy0 + 108);
            } else {
              // Dois ou mais shows no mesmo dia: todas as cidades aparecem
              x.font = '700 21px "Archivo", sans-serif';
              var firstTxt = cities[0].length > 12 ? cities[0].slice(0, 11) + '…' : cities[0];
              x.fillText(firstTxt.toUpperCase(), cx0 + gw / 2, cy0 + 100);
              if (cities.length === 2) {
                var secondTxt = cities[1].length > 12 ? cities[1].slice(0, 11) + '…' : cities[1];
                x.fillText(secondTxt.toUpperCase(), cx0 + gw / 2, cy0 + 126);
              } else {
                x.fillText('+ ' + (cities.length - 1) + ' SHOWS', cx0 + gw / 2, cy0 + 126);
              }
            }
          } else {
            x.strokeStyle = 'rgba(128,128,128,0.35)';
            x.lineWidth = 1.5;
            x.strokeRect(cx0 + 5, cy0 + 5, gw - 10, ch - 10);
            x.fillStyle = currentColors.ink;
            x.font = '600 40px "Archivo", sans-serif';
            x.fillText(String(day), cx0 + gw / 2, cy0 + 62);
          }
          cell++;
        }
        var totalShows = Object.keys(shows).reduce(function (acc, k) { return acc + shows[k].length; }, 0);
        x.fillStyle = currentColors.ink;
        x.font = '600 32px "Archivo", sans-serif';
        x.fillText(logoDisplayName() + ' · ' + totalShows + (totalShows === 1 ? ' show no mês' : ' shows no mês'), W / 2, H - 56);
        return c;
      }
      var agendaDlBtn = document.getElementById('agenda-dl');
      if (agendaDlBtn) agendaDlBtn.addEventListener('click', function () {
        agendaDlBtn.disabled = true;
        document.fonts.ready.then(function () {
          downloadCanvas(renderAgendaMonth(), slugifyName(logoDisplayName()) + '-agenda-do-mes.png');
          agendaDlBtn.disabled = false;
        }).catch(function () { agendaDlBtn.disabled = false; if (typeof exportError === 'function') exportError('Não deu pra gerar a agenda do mês. Tente de novo.'); });
      });
      var flyDateInp = document.getElementById('fly-date');
      var agendaMonthInp = document.getElementById('agenda-month');
      if (flyDateInp && agendaMonthInp) flyDateInp.addEventListener('change', function () {
        if (/^\d{4}-\d{2}/.test(flyDateInp.value)) agendaMonthInp.value = flyDateInp.value.slice(0, 7);
      });

      // ---------- Aplica o perfil do artista atual ----------
      (function applyActiveProfile() {
        var p = activeProfile();
        if (!p) return;
        applyMonogram(p.mono || 'im');
        window.__txtFx = p.txtFx ? { shadow: !!p.txtFx.shadow, outline: !!p.txtFx.outline, gradient: !!p.txtFx.gradient } : { shadow: false, outline: false, gradient: false };
        applyTxtFxUI();
        if (p.icon) applyIcon(p.icon, false);
        buildArtistUI();
        applyArtistLabels();
        renderPalette();
        renderHarmonies();
        renderProjects();
        renderBackupAlert();
      })();
    
