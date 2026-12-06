// Fazedor de Logo — Projetos salvos e suas versões, backup em JSON, tamanhos prontos de exportação e agenda visual do mês (v5.3)
// ---------- Projetos salvos (com versões nomeadas dentro de cada projeto) ----------
      var openVersionsFor = null; // id do projeto com o painel de versões aberto
      function cloneData(o) { return JSON.parse(JSON.stringify(o || {})); }
      function loadProjectData(data) {
        var pp = activeProfile();
        if (pp) { pp.data = cloneData(data); saveProfiles(); flushProfilesSave(); }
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
            var verSaved = flushProfilesSave(); // "Versão criada" só aparece se a gravação conferiu
            renderProjects();
            if (verSaved) { if (typeof exportDone === 'function') exportDone('Versão “' + vname + '” criada no projeto ' + pr.name + ' — ela guarda o estado atual do editor.'); }
            else if (typeof exportError === 'function') exportError('Não deu pra salvar a versão “' + vname + '” — o armazenamento pode estar cheio. Exporte o backup em JSON pra não perder o trabalho.');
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
        var projSaved = flushProfilesSave(); // confirmação só depois da gravação conferida
        if (nameInp) nameInp.value = '';
        renderProjects();
        if (projSaved) { if (typeof exportDone === 'function') exportDone('Projeto salvo: ' + name + ' (artista ' + p.label + ')'); }
        else if (typeof exportError === 'function') exportError('Não deu pra salvar o projeto “' + name + '” — o armazenamento pode estar cheio. Exporte o backup em JSON pra não perder o trabalho.');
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
      // A versão gravada nos backups vem SEMPRE da constante SITE_VERSION (novidades.js):
      // um lugar só, nunca mais fica desatualizada.
      // Fotos no backup exportado: o arquivo carrega os BYTES da foto (dataURL), pra
      // continuar abrindo em outro aparelho — a referência "idb:…" só vale neste.
      function resolveExportPhotos(obj) {
        var clone = JSON.parse(JSON.stringify(obj));
        var jobs = [];
        (function walk(o) {
          if (!o || typeof o !== 'object') return;
          Object.keys(o).forEach(function (k) {
            var v = o[k];
            if (k === 'photo' && typeof v === 'string' && v.indexOf('idb:') === 0) {
              jobs.push(photoStoreGet(v.slice(4)).then(function (d) { if (d) o[k] = d; else delete o[k]; }).catch(function () { delete o[k]; }));
            } else if (v && typeof v === 'object') walk(v);
          });
        })(clone);
        return Promise.all(jobs).then(function () { return clone; });
      }
      // Na importação é o caminho inverso: o dataURL do arquivo vira referência "idb:…"
      function extractImportPhotos(obj) {
        var jobs = [];
        (function walk(o) {
          if (!o || typeof o !== 'object') return;
          Object.keys(o).forEach(function (k) {
            var v = o[k];
            if (k === 'photo' && typeof v === 'string' && v.indexOf('data:') === 0) {
              jobs.push(photoStorePut(v).then(function (id) { o[k] = 'idb:' + id; }).catch(function () { /* sem IndexedDB: mantém o dataURL inline */ }));
            } else if (v && typeof v === 'object') walk(v);
          });
        })(obj);
        return Promise.all(jobs).then(function () { return obj; });
      }
      var expAllBtn = document.getElementById('backup-export-all');
      if (expAllBtn) expAllBtn.addEventListener('click', function () {
        var p = activeProfile();
        if (p) p.data = currentConfigData();
        flushProfilesSave();
        resolveExportPhotos({ app: 'fazedor-de-logo', kind: 'completo', version: SITE_VERSION, profiles: profiles }).then(function (out) {
          downloadJson(out, 'fazedor-de-logo-backup.json');
          markBackupClean();
          if (typeof exportDone === 'function') exportDone('Backup exportado: todos os artistas e projetos em JSON.');
        });
      });
      var expOneBtn = document.getElementById('backup-export-one');
      if (expOneBtn) expOneBtn.addEventListener('click', function () {
        var p = activeProfile();
        if (!p) return;
        p.data = currentConfigData();
        flushProfilesSave();
        resolveExportPhotos({ app: 'fazedor-de-logo', kind: 'artista', version: SITE_VERSION, artist: p }).then(function (out) {
          downloadJson(out, 'artista-' + slugifyName(p.label) + '.json');
          markBackupClean();
          if (typeof exportDone === 'function') exportDone('Artista exportado: ' + p.label + ' (JSON)');
        });
      });

      // ---------- v5.3: validação profunda do backup, ANTES de tocar em qualquer dado ----------
      function bkIsObj(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
      function bkIsStr(v, max) { return typeof v === 'string' && v.length <= max; }
      function bkFail(msg) { return { ok: false, error: msg }; }
      function validateConfigData(d, where) {
        if (d === null || d === undefined) return null;
        if (!bkIsObj(d)) return where + ': a configuração não é um objeto válido';
        if (d.name !== undefined) {
          if (!bkIsObj(d.name)) return where + ': o nome da logo está fora do formato';
          var nk = ['top', 'prefix', 'main'];
          for (var i = 0; i < nk.length; i++) if (d.name[nk[i]] !== undefined && !bkIsStr(d.name[nk[i]], 160)) return where + ': um texto do nome é longo demais ou não é texto';
        }
        if (d.colors !== undefined) {
          if (!bkIsObj(d.colors)) return where + ': as cores estão fora do formato';
          var ck = ['ink', 'accent', 'bg'];
          for (var j = 0; j < ck.length; j++) if (d.colors[ck[j]] !== undefined && !bkIsStr(d.colors[ck[j]], 24)) return where + ': uma cor é longa demais ou não é texto';
        }
        var fontSecs = ['display', 'script', 'imBold', 'imLight'];
        for (var f = 0; f < fontSecs.length; f++) {
          var fs = d[fontSecs[f]];
          if (fs !== undefined && fs !== null && (!bkIsObj(fs) || !bkIsStr(fs.family, 80))) return where + ': uma fonte está fora do formato';
        }
        var objSecs = ['bgStyle', 'layers', 'imLayers', 'fmt', 'sizes', 'visual'];
        for (var s = 0; s < objSecs.length; s++) {
          var sv = d[objSecs[s]];
          if (sv !== undefined && sv !== null && !bkIsObj(sv)) return where + ': a seção "' + objSecs[s] + '" está fora do formato';
        }
        if (d.flyer !== undefined && d.flyer !== null) {
          if (!bkIsObj(d.flyer)) return where + ': os dados do flyer estão fora do formato';
          var fkeys = Object.keys(d.flyer);
          for (var k = 0; k < fkeys.length; k++) {
            var fv = d.flyer[fkeys[k]];
            if (typeof fv !== 'string') return where + ': um campo do flyer não é texto';
            if (fkeys[k] === 'photo') {
              var isRef = /^idb:foto-[a-z0-9-]{1,90}$/.test(fv);
              var isInline = fv.indexOf('data:image/') === 0 && fv.length <= 1500000;
              if (!isRef && !isInline) return where + ': a foto do flyer está fora do formato esperado';
            } else if (fv.length > 20000) return where + ': um campo do flyer é longo demais';
          }
        }
        return null;
      }
      function validateVersionData(v, where) {
        if (!bkIsObj(v)) return where + ': uma versão não é um objeto válido';
        if (!bkIsStr(v.id, 90) || !v.id) return where + ': uma versão está sem identificador';
        if (!bkIsStr(v.name, 80) || !v.name) return where + ': uma versão está sem nome';
        return validateConfigData(v.data, where);
      }
      function validateProjectData(p, where) {
        if (!bkIsObj(p)) return where + ': um projeto não é um objeto válido';
        if (!bkIsStr(p.id, 90) || !p.id) return where + ': um projeto está sem identificador';
        if (!bkIsStr(p.name, 80) || !p.name) return where + ': um projeto está sem nome';
        var err = validateConfigData(p.data, where + ' (projeto "' + p.name + '")');
        if (err) return err;
        if (p.versions !== undefined) {
          if (!Array.isArray(p.versions) || p.versions.length > 100) return where + ': a lista de versões do projeto "' + p.name + '" está fora do formato';
          for (var i = 0; i < p.versions.length; i++) { var ve = validateVersionData(p.versions[i], where + ' (projeto "' + p.name + '")'); if (ve) return ve; }
        }
        if (p.activeVersionId !== undefined && p.activeVersionId !== null && !bkIsStr(p.activeVersionId, 90)) return where + ': a versão ativa do projeto "' + p.name + '" está fora do formato';
        return null;
      }
      function validateArtistData(a, idx) {
        var where = 'Artista ' + (idx + 1);
        if (!bkIsObj(a)) return where + ': não é um objeto válido';
        if (!bkIsStr(a.id, 90) || !a.id) return where + ': está sem identificador';
        if (!bkIsStr(a.label, 80) || !a.label.trim()) return where + ': está sem nome';
        where = 'Artista "' + a.label + '"';
        if (a.mono !== undefined && a.mono !== null && !bkIsStr(a.mono, 6)) return where + ': a sigla está fora do formato';
        if (a.palette !== undefined && a.palette !== null) {
          if (!Array.isArray(a.palette) || a.palette.length > 32) return where + ': a paleta está fora do formato';
          for (var i = 0; i < a.palette.length; i++) if (!bkIsStr(a.palette[i], 24)) return where + ': uma cor da paleta está fora do formato';
        }
        if (a.txtFx !== undefined && a.txtFx !== null) {
          if (!bkIsObj(a.txtFx)) return where + ': os efeitos de texto estão fora do formato';
          var tk = ['shadow', 'outline', 'gradient'];
          for (var t = 0; t < tk.length; t++) if (a.txtFx[tk[t]] !== undefined && typeof a.txtFx[tk[t]] !== 'boolean') return where + ': um efeito de texto não é verdadeiro/falso';
        }
        if (a.icon !== undefined && a.icon !== null && !bkIsStr(a.icon, 40)) return where + ': o ícone está fora do formato';
        var err = validateConfigData(a.data, where);
        if (err) return err;
        if (a.projects !== undefined) {
          if (!Array.isArray(a.projects) || a.projects.length > 200) return where + ': a lista de projetos está fora do formato';
          for (var p = 0; p < a.projects.length; p++) { var pe = validateProjectData(a.projects[p], where); if (pe) return pe; }
        }
        return null;
      }
      function validateBackupObject(obj) {
        if (!bkIsObj(obj)) return bkFail('o arquivo não contém um backup válido (não é um objeto JSON)');
        if (obj.app !== 'fazedor-de-logo') return bkFail('esse arquivo não é um backup do Fazedor de Logo');
        if (obj.version !== undefined) {
          if (!bkIsStr(obj.version, 12) || !/^\d+\.\d+(\.\d+)?$/.test(obj.version)) return bkFail('a versão do formato do backup não foi reconhecida');
          var major = parseInt(obj.version, 10);
          var curMajor = parseInt(SITE_VERSION, 10) || 5;
          if (!(major >= 1) || major > curMajor) return bkFail('este backup usa um formato mais novo (versão ' + obj.version + ') do que esta versão do site entende');
        }
        if (bkIsObj(obj.profiles)) {
          var pr = obj.profiles;
          if (!Array.isArray(pr.artists) || pr.artists.length < 1 || pr.artists.length > 50) return bkFail('a lista de artistas do backup está vazia ou fora do formato');
          if (!bkIsStr(pr.activeId, 90)) return bkFail('o backup não indica qual é o artista atual');
          var seen = {};
          for (var i = 0; i < pr.artists.length; i++) {
            var ae = validateArtistData(pr.artists[i], i);
            if (ae) return bkFail(ae);
            if (seen[pr.artists[i].id]) return bkFail('o backup tem dois artistas com o mesmo identificador');
            seen[pr.artists[i].id] = true;
          }
          return { ok: true, kind: 'completo' };
        }
        if (bkIsObj(obj.artist)) {
          var oe = validateArtistData(obj.artist, 0);
          if (oe) return bkFail(oe);
          return { ok: true, kind: 'artista' };
        }
        return bkFail('o backup está incompleto: não traz nem a lista de artistas nem um artista');
      }

      // ---------- v5.3: importação TRANSACIONAL ----------
      // Grava tudo, RELÊ cada chave pra conferir, e só então confirma: marca o
      // backup como limpo e recarrega. Se qualquer gravação falhar, restaura os
      // valores anteriores e avisa — nunca fica estado misturado.
      function commitImport(newProfiles, activeData) {
        cancelProfilesSave(); // nenhuma gravação adiada pode sobrescrever a importação
        var keys = [ART_KEY, SAVE_KEY, BACKUP_HASH_KEY];
        var prev = {};
        keys.forEach(function (k) { try { prev[k] = localStorage.getItem(k); } catch (e) { prev[k] = null; } });
        var writes = [
          [ART_KEY, JSON.stringify(newProfiles)],
          [SAVE_KEY, JSON.stringify(activeData || {})]
        ];
        try {
          writes.forEach(function (w) { localStorage.setItem(w[0], w[1]); });
          writes.forEach(function (w) { if (localStorage.getItem(w[0]) !== w[1]) throw new Error('verify'); });
        } catch (e) {
          keys.forEach(function (k) { try { if (prev[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, prev[k]); } catch (e2) {} });
          if (typeof exportError === 'function') exportError('Não deu pra concluir a importação: o armazenamento falhou durante a gravação (pode estar cheio). Nada foi alterado — seus artistas e projetos continuam exatamente como estavam.');
          return false;
        }
        profiles = newProfiles;
        markBackupClean();
        location.reload();
        return true;
      }
      var pendingImport = null;
      var importBox = document.getElementById('import-confirm');
      var importTxt = document.getElementById('import-confirm-txt');
      function hideImportConfirm() { pendingImport = null; if (importBox) importBox.hidden = true; }
      function showImportConfirm(pending, message) {
        pendingImport = pending;
        if (importTxt) importTxt.textContent = message;
        if (importBox) { importBox.hidden = false; importBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      }
      var importYes = document.getElementById('import-confirm-yes');
      if (importYes) importYes.addEventListener('click', function () {
        var pending = pendingImport;
        hideImportConfirm();
        if (!pending) return;
        if (pending.kind === 'completo') {
          var np = pending.profiles;
          var hasActive = np.artists.some(function (a) { return a.id === np.activeId; });
          if (!hasActive) np.activeId = np.artists[0].id;
          var act = null;
          np.artists.forEach(function (a) { if (a.id === np.activeId) act = a; });
          commitImport(np, (act && act.data) || {});
        } else {
          var base = JSON.parse(JSON.stringify(profiles));
          var art = pending.artist;
          art.id = newArtistId();
          if (!Array.isArray(art.projects)) art.projects = [];
          base.artists.push(art);
          base.activeId = art.id;
          commitImport(base, art.data || {});
        }
      });
      var importNo = document.getElementById('import-confirm-no');
      if (importNo) importNo.addEventListener('click', function () {
        hideImportConfirm();
        if (typeof exportDone === 'function') exportDone('Importação cancelada — nada foi alterado.');
      });
      var backupFile = document.getElementById('backup-file');
      if (backupFile) backupFile.addEventListener('change', function () {
        var f = backupFile.files && backupFile.files[0];
        backupFile.value = '';
        if (!f) return;
        hideImportConfirm();
        if (f.size > 12 * 1024 * 1024) {
          if (typeof exportError === 'function') exportError('Esse arquivo é grande demais pra ser um backup do Fazedor de Logo (máx. 12 MB). Nada foi importado.');
          return;
        }
        var rd = new FileReader();
        rd.onload = function () {
          var obj = null;
          try { obj = JSON.parse(rd.result); } catch (e) {
            if (typeof exportError === 'function') exportError('Não deu pra ler o arquivo: ele não é um JSON válido. Nada foi importado.');
            return;
          }
          var check = validateBackupObject(obj);
          if (!check.ok) {
            if (typeof exportError === 'function') exportError('Backup recusado: ' + check.error + '. Nada foi importado — seus dados continuam como estavam.');
            return;
          }
          extractImportPhotos(obj).then(function () {
            if (check.kind === 'completo') {
              var n = obj.profiles.artists.length;
              showImportConfirm({ kind: 'completo', profiles: obj.profiles },
                'Este backup vai SUBSTITUIR todos os artistas e projetos atuais por ' + n + (n === 1 ? ' artista' : ' artistas') + ' do arquivo. O trabalho atual sai de cena — pra guardá-lo, cancele e exporte um backup antes. Confirmar a importação?');
            } else {
              showImportConfirm({ kind: 'artista', artist: obj.artist },
                'Importar o artista "' + obj.artist.label + '" deste arquivo? Ele entra como um artista novo e vira o artista atual. Os artistas que você já tem ficam guardados.');
            }
          });
        };
        rd.onerror = function () { if (typeof exportError === 'function') exportError('Não deu pra ler o arquivo de backup. Nada foi importado.'); };
        rd.readAsText(f);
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
    
