// Fazedor de Logo — Projetos salvos e suas versões, backup em JSON, tamanhos prontos de exportação e agenda visual do mês (v5.6)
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
              if (pp) { pp.projects = pp.projects.filter(function (x) { return x.id !== pr.id; }); saveProfiles(); flushProfilesSave(); }
              renderProjects();
              sweepOrphanPhotos(); // v5.4: a foto deste projeto não fica órfã no banco de fotos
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
                flushProfilesSave();
                renderProjects();
                sweepOrphanPhotos(); // v5.4: idem — foto da versão excluída não fica órfã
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
      // v5.4: se QUALQUER foto referenciada não for encontrada no banco de fotos (ou a
      // leitura falhar), a exportação é INTERROMPIDA e o aviso diz exatamente qual foto
      // de qual projeto/artista faltou. Nunca mais sai um backup "completo" sem a foto.
      function resolveExportPhotos(obj) {
        var clone = JSON.parse(JSON.stringify(obj));
        var jobs = [];
        var missing = [];
        (function walk(o, trail) {
          if (!o || typeof o !== 'object') return;
          var here = trail;
          var nm = (typeof o.label === 'string' && o.label) ? o.label : ((typeof o.name === 'string' && o.name) ? o.name : '');
          if (nm) here = trail.concat([nm]);
          Object.keys(o).forEach(function (k) {
            var v = o[k];
            if (k === 'photo' && typeof v === 'string' && v.indexOf('idb:') === 0) {
              var pid = v.slice(4);
              var where = here.length ? here.join(' → ') : 'configuração atual';
              jobs.push(photoStoreGet(pid).then(function (d) {
                if (d) o[k] = d;
                else missing.push({ id: pid, where: where });
              }).catch(function () { missing.push({ id: pid, where: where }); }));
            } else if (v && typeof v === 'object') walk(v, here);
          });
        })(clone, []);
        return Promise.all(jobs).then(function () {
          if (missing.length) return { ok: false, missing: missing };
          return { ok: true, data: clone };
        });
      }
      function exportPhotoAbortMessage(missing) {
        var parts = missing.map(function (m) { return 'a foto do flyer de ' + m.where + ' (foto ' + m.id + ')'; });
        return 'Backup NÃO exportado: ' + parts.join('; ') + ' não foi encontrada neste aparelho — o armazenamento de fotos pode ter sido limpo pelo navegador. Abra o flyer desse projeto, selecione a foto de novo e exporte outra vez. Nenhum arquivo incompleto foi gerado.';
      }
      // Na importação é o caminho inverso — v5.4: as fotos do arquivo são preparadas
      // SÓ EM MEMÓRIA (a referência "idb:…" entra no objeto, mas nada é gravado no
      // banco de fotos ainda). A gravação acontece apenas DEPOIS da confirmação do
      // usuário, dentro do fluxo do botão "Confirmar importação". Se a pessoa cancelar
      // ou a importação falhar, nenhuma foto nova ocupa espaço: não nasce foto órfã.
      // v5.6: virou assíncrona — o id da foto agora é o SHA-256 do conteúdo
      // (photoIdForAsync, em flyer.js). Devolve uma Promise da lista preparada.
      function stageImportPhotos(obj) {
        var staged = [];
        var jobs = [];
        (function walk(o) {
          if (!o || typeof o !== 'object') return;
          Object.keys(o).forEach(function (k) {
            var v = o[k];
            if (k === 'photo' && typeof v === 'string' && v.indexOf('data:') === 0) {
              jobs.push(photoIdForAsync(v).then(function (id) {
                staged.push({ id: id, dataUrl: v });
                o[k] = 'idb:' + id;
              }));
            } else if (v && typeof v === 'object') walk(v);
          });
        })(obj);
        return Promise.all(jobs).then(function () { return staged; });
      }
      // Grava as fotos preparadas (só roda após a confirmação). Devolve os ids gravados;
      // se alguma gravação falhar, apaga as que já entraram (e não pertencem aos dados
      // atuais) e rejeita — a importação inteira é cancelada, tudo-ou-nada.
      function writeStagedPhotos(staged, protectedIds) {
        var written = [];
        var chain = Promise.resolve();
        staged.forEach(function (s) {
          chain = chain.then(function () {
            return photoStorePut(s.dataUrl).then(function (id) { if (written.indexOf(id) < 0) written.push(id); });
          });
        });
        return chain.then(function () { return written; }).catch(function (err) {
          return deleteUnprotectedPhotos(written, protectedIds).then(function () { throw err; });
        });
      }
      // Apaga fotos recém-gravadas que NÃO são referenciadas pelos dados atuais —
      // a compensação conjunta localStorage × IndexedDB quando a importação falha.
      function deleteUnprotectedPhotos(ids, protectedIds) {
        var jobs = ids.filter(function (id) { return !(protectedIds && protectedIds[id]); }).map(function (id) {
          return photoStoreDelete(id).catch(function () {});
        });
        return Promise.all(jobs);
      }
      // ---------- v5.4: varredura de fotos órfãs ----------
      // Uma foto só deve existir no banco de fotos enquanto ALGUM dado a referencia:
      // artista, projeto, versão, o estado atual do editor, a foto aberta no flyer
      // ou um passo do Desfazer/Refazer desta sessão. O que não é referenciado por
      // nada é foto órfã (sobrou de exclusão, de importação cancelada ou de salvamento
      // que falhou no meio) e a varredura remove. Roda ao excluir projeto/versão/
      // artista e ao abrir a área de Configurações.
      function collectReferencedPhotoIds() {
        var set = {};
        function scanCfg(cfg) {
          if (cfg && cfg.flyer && typeof cfg.flyer.photo === 'string' && cfg.flyer.photo.indexOf('idb:') === 0) set[cfg.flyer.photo.slice(4)] = true;
        }
        if (profiles) profiles.artists.forEach(function (a) {
          scanCfg(a.data);
          (a.projects || []).forEach(function (p) { scanCfg(p.data); (p.versions || []).forEach(function (v) { scanCfg(v.data); }); });
        });
        scanCfg(currentConfigData());
        if (typeof flyerPhotoRef === 'string' && flyerPhotoRef.indexOf('idb:') === 0) set[flyerPhotoRef.slice(4)] = true;
        try {
          var scanSnap = function (s) {
            var m = String(s || '').match(/idb:(foto-[a-z0-9-]+)/g);
            if (m) m.forEach(function (x) { set[x.slice(4)] = true; });
          };
          if (typeof layerHist !== 'undefined' && layerHist) layerHist.forEach(scanSnap);
          if (typeof histPendingSnap !== 'undefined') scanSnap(histPendingSnap);
        } catch (e) {}
        return set;
      }
      function sweepOrphanPhotos() {
        if (typeof photoStoreAllKeys !== 'function' || typeof photoStoreDelete !== 'function') return Promise.resolve(0);
        // v5.6 — ORDEM CORRIGIDA (achado do Claude): as referências são
        // calculadas DEPOIS da listagem do banco, nunca antes — calcular antes
        // enxergava um retrato velho dos dados e a varredura podia apagar uma
        // foto recém-escolhida cuja referência tinha acabado de entrar. E foto
        // gravada há poucos segundos (photoWrittenAt, nesta sessão) NUNCA é
        // removida: a referência dela pode ainda estar a caminho do salvamento.
        return photoStoreAllKeys().then(function (keys) {
          var refs = collectReferencedPhotoIds();
          var now = Date.now();
          var orphans = keys.filter(function (k) {
            if (refs[k]) return false;
            var writtenAt = (typeof photoWrittenAt !== 'undefined' && photoWrittenAt) ? photoWrittenAt[k] : 0;
            if (writtenAt && now - writtenAt < (typeof PHOTO_RECENT_MS !== 'undefined' ? PHOTO_RECENT_MS : 20000)) return false;
            return true;
          });
          if (!orphans.length) return 0;
          return Promise.all(orphans.map(function (k) { return photoStoreDelete(k).catch(function () {}); })).then(function () { return orphans.length; });
        }).catch(function () { return 0; });
      }
      // v5.5: a exportação distingue os TRÊS estados na tela, sem misturar:
      // (1) backup exportado com sucesso — o arquivo JSON baixou completo;
      // (2) dados locais salvos com sucesso — a gravação neste aparelho conferiu
      //     (flushProfilesSave verificado + assinatura do backup gravada e relida);
      // (3) dados locais AINDA PENDENTES — a gravação local falhou: o arquivo está
      //     certo, mas NÃO marca o backup como limpo e o aviso "Backup pendente"
      //     continua ligado, porque este aparelho ainda não guardou as alterações.
      function reportExportOutcome(exportedMsg, localSaved) {
        var clean = false;
        if (localSaved) clean = markBackupClean(); // só marca limpo com a gravação local confirmada — e a assinatura também confere
        if (clean) {
          if (typeof exportDone === 'function') exportDone(exportedMsg + ' Os dados deste aparelho também estão salvos — nada pendente.');
        } else {
          renderBackupAlert(); // garante o aviso de backup pendente visível
          if (typeof exportError === 'function') exportError(exportedMsg + ' MAS atenção: os dados locais NÃO foram gravados neste aparelho (o armazenamento falhou ou está cheio), então o aviso de backup pendente continua ligado. O arquivo que você baixou está completo e seguro — guarde ele. Feche outras abas, libere espaço e edite qualquer coisa pra tentar salvar de novo.');
        }
      }
      var expAllBtn = document.getElementById('backup-export-all');
      if (expAllBtn) expAllBtn.addEventListener('click', function () {
        var p = activeProfile();
        if (p) p.data = currentConfigData();
        saveProfiles();
        var localSaved = flushProfilesSave(); // v5.5: o retorno é VERIFICADO antes de anunciar qualquer coisa
        resolveExportPhotos({ app: 'fazedor-de-logo', kind: 'completo', version: SITE_VERSION, profiles: profiles }).then(function (res) {
          if (!res.ok) { if (typeof exportError === 'function') exportError(exportPhotoAbortMessage(res.missing)); return; }
          downloadJson(res.data, 'fazedor-de-logo-backup.json');
          reportExportOutcome('Backup exportado: todos os artistas e projetos em JSON.', localSaved);
        }).catch(function () { if (typeof exportError === 'function') exportError('Backup NÃO exportado: não deu pra ler o banco de fotos deste aparelho. Tente de novo — nenhum arquivo incompleto foi gerado.'); });
      });
      var expOneBtn = document.getElementById('backup-export-one');
      if (expOneBtn) expOneBtn.addEventListener('click', function () {
        var p = activeProfile();
        if (!p) return;
        p.data = currentConfigData();
        saveProfiles();
        var localSaved = flushProfilesSave(); // v5.5: idem — retorno verificado
        resolveExportPhotos({ app: 'fazedor-de-logo', kind: 'artista', version: SITE_VERSION, artist: p }).then(function (res) {
          if (!res.ok) { if (typeof exportError === 'function') exportError(exportPhotoAbortMessage(res.missing)); return; }
          downloadJson(res.data, 'artista-' + slugifyName(p.label) + '.json');
          reportExportOutcome('Artista exportado: ' + p.label + ' (JSON).', localSaved);
        }).catch(function () { if (typeof exportError === 'function') exportError('Backup NÃO exportado: não deu pra ler o banco de fotos deste aparelho. Tente de novo — nenhum arquivo incompleto foi gerado.'); });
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
              // v5.6: só imagem RASTER inline (JPG/PNG/GIF/WebP) — SVG em
              // data:image/ é recusado; o limite (1,5 MB) é o mesmo do editor.
              var isInline = /^data:image\/(png|jpe?g|gif|webp)[;,]/i.test(fv) && fv.length <= 1500000;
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

      // ---------- v5.3/v5.4: importação TRANSACIONAL nos dois bancos ----------
      // Grava tudo, RELÊ cada chave pra conferir, e só então confirma: marca o
      // backup como limpo e recarrega. Se qualquer gravação falhar, restaura os
      // valores anteriores e avisa — nunca fica estado misturado. Na v5.4 a
      // transação cobre também o IndexedDB: as fotos só são gravadas após a
      // confirmação e são apagadas de volta se o localStorage falhar (e o
      // contrário: se as fotos falharem, o localStorage nem é tocado).
      // v5.5: a escrita transacional no localStorage virou uma função própria —
      // commitImport usa ela, e o teste 9 da verificação de integridade chama a
      // MESMA função com chaves temporárias e uma falha forçada, provando a
      // restauração sem arriscar os dados reais. Fotografa os valores atuais das
      // chaves vigiadas, grava tudo, RELÊ cada gravação pra conferir e, se
      // qualquer passo falhar, restaura os valores anteriores. Devolve true/false.
      function writeLocalTransaction(writes, watchKeys) {
        var prev = {};
        watchKeys.forEach(function (k) { try { prev[k] = localStorage.getItem(k); } catch (e) { prev[k] = null; } });
        try {
          writes.forEach(function (w) { localStorage.setItem(w[0], w[1]); });
          writes.forEach(function (w) { if (localStorage.getItem(w[0]) !== w[1]) throw new Error('verify'); });
        } catch (e) {
          watchKeys.forEach(function (k) { try { if (prev[k] === null) localStorage.removeItem(k); else localStorage.setItem(k, prev[k]); } catch (e2) {} });
          return false;
        }
        return true;
      }
      function commitImport(newProfiles, activeData) {
        cancelProfilesSave(); // nenhuma gravação adiada pode sobrescrever a importação
        var writes = [
          [ART_KEY, JSON.stringify(newProfiles)],
          [SAVE_KEY, JSON.stringify(activeData || {})]
        ];
        if (!writeLocalTransaction(writes, [ART_KEY, SAVE_KEY, BACKUP_HASH_KEY])) {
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
        // v5.4: SÓ AGORA, com a confirmação dada, as fotos preparadas em memória são
        // gravadas no banco de fotos. Se a gravação das fotos falhar, ou se a troca
        // dos dados (localStorage) falhar depois, as fotos novas são apagadas de
        // volta — importação tudo-ou-nada nos DOIS bancos, sem órfãs.
        var protectedIds = collectReferencedPhotoIds();
        var staged = pending.stagedPhotos || [];
        writeStagedPhotos(staged, protectedIds).then(function (writtenIds) {
          var ok;
          if (pending.kind === 'completo') {
            var np = pending.profiles;
            var hasActive = np.artists.some(function (a) { return a.id === np.activeId; });
            if (!hasActive) np.activeId = np.artists[0].id;
            var act = null;
            np.artists.forEach(function (a) { if (a.id === np.activeId) act = a; });
            ok = commitImport(np, (act && act.data) || {});
          } else {
            var base = JSON.parse(JSON.stringify(profiles));
            var art = pending.artist;
            art.id = newArtistId();
            if (!Array.isArray(art.projects)) art.projects = [];
            base.artists.push(art);
            base.activeId = art.id;
            ok = commitImport(base, art.data || {});
          }
          if (!ok) deleteUnprotectedPhotos(writtenIds, protectedIds); // commitImport já avisou o erro; aqui só desfaz o lado do IndexedDB
        }).catch(function () {
          if (typeof exportError === 'function') exportError('Não deu pra gravar as fotos deste backup neste aparelho (o banco de fotos pode estar cheio ou indisponível). A importação foi cancelada e NADA foi alterado — seus artistas e projetos continuam como estavam.');
        });
      });
      var importNo = document.getElementById('import-confirm-no');
      if (importNo) importNo.addEventListener('click', function () {
        hideImportConfirm(); // v5.4: as fotos estavam só em memória — cancelar não gravou nada, nenhuma órfã fica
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
          // v5.4: fotos preparadas só em memória — o banco de fotos só é tocado
          // depois que a pessoa confirma (ver o botão "Confirmar importação").
          // v5.6: a preparação é assíncrona (o id da foto é o SHA-256 do conteúdo).
          stageImportPhotos(obj).then(function (stagedPhotos) {
            if (check.kind === 'completo') {
              var n = obj.profiles.artists.length;
              showImportConfirm({ kind: 'completo', profiles: obj.profiles, stagedPhotos: stagedPhotos },
                'Este backup vai SUBSTITUIR todos os artistas e projetos atuais por ' + n + (n === 1 ? ' artista' : ' artistas') + ' do arquivo. O trabalho atual sai de cena — pra guardá-lo, cancele e exporte um backup antes. Confirmar a importação?');
            } else {
              showImportConfirm({ kind: 'artista', artist: obj.artist, stagedPhotos: stagedPhotos },
                'Importar o artista "' + obj.artist.label + '" deste arquivo? Ele entra como um artista novo e vira o artista atual. Os artistas que você já tem ficam guardados.');
            }
          }).catch(function () { if (typeof exportError === 'function') exportError('Não deu pra preparar as fotos deste backup. Nada foi importado.'); });
        };
        rd.onerror = function () { if (typeof exportError === 'function') exportError('Não deu pra ler o arquivo de backup. Nada foi importado.'); };
        rd.readAsText(f);
      });

      // ---------- v5.4/v5.5: autoverificação de integridade (Configurações → Projetos e backup) ----------
      // Roda os mesmos caminhos do backup de verdade, com fotos de teste minúsculas:
      // gravar/ler foto, exportar com foto, exportação interrompida quando a foto
      // falta, importação preparada em memória (sem gravar antes da confirmação),
      // compensação que apaga a foto gravada, consistência entre localStorage e
      // IndexedDB, backup atual válido, arquivo inválido recusado e varredura de
      // órfãs. A v5.5 soma dois testes de FALHA FORÇADA, pedidos na avaliação da
      // v5.4: (9) a gravação do localStorage falha NO MEIO da troca de dados da
      // importação — usando chaves temporárias isoladas e a mesma função da
      // importação de verdade — e os valores anteriores têm que voltar; (10) a
      // limpeza compensatória no IndexedDB falha de propósito — a foto que sobra
      // tem que ser detectada como órfã e removida pela varredura. A v5.6 soma o
      // teste (11): NENHUM erro de JavaScript durante a carga da página, lido do
      // vigia window.__loadErrors instalado no <head> — os outros testes passam
      // mesmo com o app quebrado na carga, este não. Tudo com dados
      // de teste isolados: os projetos reais do usuário nunca são o campo de prova.
      // As fotos de teste são apagadas no fim — a verificação não deixa lixo.
      var TEST_PHOTO_A = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      var TEST_PHOTO_B = 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
      var TEST_PHOTO_C = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
      var integrityBtn = document.getElementById('integrity-check');
      var integrityBox = document.getElementById('integrity-results');
      function renderIntegrityResults(results, hashOk) {
        if (!integrityBox) return;
        integrityBox.innerHTML = '';
        var passed = results.filter(function (r) { return r.ok; }).length;
        var head = document.createElement('p');
        head.className = 'integrity-head';
        head.innerHTML = '';
        var strong = document.createElement('strong');
        strong.textContent = passed === results.length ? 'Integridade OK — ' : 'Integridade com problemas — ';
        head.appendChild(strong);
        head.appendChild(document.createTextNode(passed + ' de ' + results.length + ' verificações passaram' + (hashOk ? ' e os seus dados não foram tocados.' : '. ATENÇÃO: os dados mudaram durante a verificação.')));
        integrityBox.appendChild(head);
        var ul = document.createElement('ul');
        ul.className = 'integrity-list';
        results.forEach(function (r) {
          var li = document.createElement('li');
          li.className = r.ok ? 'ok' : 'fail';
          var mark = document.createElement('span');
          mark.className = 'integrity-mark';
          mark.textContent = r.ok ? '✓' : '✗';
          mark.setAttribute('aria-hidden', 'true');
          li.appendChild(mark);
          var body = document.createElement('span');
          var b = document.createElement('strong');
          b.textContent = r.name;
          body.appendChild(b);
          if (r.detail) body.appendChild(document.createTextNode(' — ' + r.detail));
          li.appendChild(body);
          ul.appendChild(li);
        });
        integrityBox.appendChild(ul);
        integrityBox.hidden = false;
        integrityBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      async function runIntegrityCheck() {
        var results = [];
        function rec(name, ok, detail) { results.push({ name: name, ok: !!ok, detail: detail || '' }); }
        var hashBefore = (typeof profilesHash === 'function') ? profilesHash() : '';
        var idA = await photoIdForAsync(TEST_PHOTO_A);
        var idB = await photoIdForAsync(TEST_PHOTO_B);
        var idC = await photoIdForAsync(TEST_PHOTO_C);
        var refsAtStart = collectReferencedPhotoIds();
        try {
          // 1) O banco de fotos grava e devolve exatamente os mesmos bytes
          try {
            var putId = await photoStorePut(TEST_PHOTO_A);
            var back = await photoStoreGet(putId);
            rec('Banco de fotos grava e lê de volta', putId === idA && back === TEST_PHOTO_A, 'a foto de teste entrou e voltou idêntica');
          } catch (e) { rec('Banco de fotos grava e lê de volta', false, 'o banco de fotos (IndexedDB) não respondeu neste navegador'); }
          // 2) Exportação resolve a foto: o backup sai com os bytes, não com a referência
          try {
            var expObj = { app: 'fazedor-de-logo', kind: 'artista', version: SITE_VERSION, artist: { id: 'teste', label: 'Artista de teste', data: { flyer: { photo: 'idb:' + idA } } } };
            var resExp = await resolveExportPhotos(expObj);
            rec('Exportação inclui a foto no arquivo', resExp.ok && resExp.data.artist.data.flyer.photo === TEST_PHOTO_A, 'o arquivo de backup carrega a foto inteira');
          } catch (e) { rec('Exportação inclui a foto no arquivo', false, 'a resolução das fotos falhou'); }
          // 3) Foto faltando INTERROMPE a exportação, nomeando a foto e o projeto
          try {
            var missObj = { app: 'fazedor-de-logo', kind: 'artista', version: SITE_VERSION, artist: { id: 'teste', label: 'Artista de teste', data: { flyer: { photo: 'idb:foto-teste-ausente-v54' } } } };
            var resMiss = await resolveExportPhotos(missObj);
            rec('Exportação para quando a foto falta', !resMiss.ok && resMiss.missing.length === 1 && resMiss.missing[0].id === 'foto-teste-ausente-v54', 'nenhum backup incompleto é gerado — o aviso diz qual foto faltou');
          } catch (e) { rec('Exportação para quando a foto falta', false, 'a exportação não sinalizou a foto ausente'); }
          // 4) Importação: prepara em memória (nada gravado), grava só na confirmação, compensação apaga
          try {
            if (!refsAtStart[idB]) { try { await photoStoreDelete(idB); } catch (e) {} }
            var impObj = { flyer: { photo: TEST_PHOTO_B } };
            var staged = await stageImportPhotos(impObj);
            var beforeConfirm = await photoStoreGet(idB);
            var stagedOk = staged.length === 1 && impObj.flyer.photo === 'idb:' + idB && beforeConfirm === null;
            var written = await writeStagedPhotos(staged, collectReferencedPhotoIds());
            var afterConfirm = await photoStoreGet(idB);
            await deleteUnprotectedPhotos(written, collectReferencedPhotoIds());
            var afterUndo = await photoStoreGet(idB);
            rec('Importação só grava a foto após confirmar', stagedOk && afterConfirm === TEST_PHOTO_B && afterUndo === null, 'cancelar não deixa foto órfã e a compensação desfaz a gravação quando precisa');
          } catch (e) { rec('Importação só grava a foto após confirmar', false, 'o ciclo preparar → gravar → desfazer falhou'); }
          // 5) Consistência entre os dois bancos: toda foto referenciada existe
          try {
            var refs = collectReferencedPhotoIds();
            var refIds = Object.keys(refs);
            var missingReal = [];
            for (var i = 0; i < refIds.length; i++) { var got = await photoStoreGet(refIds[i]); if (!got) missingReal.push(refIds[i]); }
            rec('Toda foto referenciada existe no banco', missingReal.length === 0, refIds.length ? (refIds.length + (refIds.length === 1 ? ' foto conferida' : ' fotos conferidas') + ', nenhuma faltando') : 'nenhum projeto usa foto no momento');
          } catch (e) { rec('Toda foto referenciada existe no banco', false, 'não deu pra conferir as fotos referenciadas'); }
          // 6) O backup atual (o de verdade) resolve e passa na validação completa
          try {
            var pNow = activeProfile();
            if (pNow) pNow.data = currentConfigData();
            var resReal = await resolveExportPhotos({ app: 'fazedor-de-logo', kind: 'completo', version: SITE_VERSION, profiles: profiles });
            if (!resReal.ok) rec('Backup atual completo e válido', false, 'faltam fotos: ' + resReal.missing.map(function (m) { return m.where; }).join('; '));
            else {
              var valReal = validateBackupObject(resReal.data);
              rec('Backup atual completo e válido', valReal.ok, valReal.ok ? 'exportar e reimportar este backup funciona' : ('a validação recusou: ' + valReal.error));
            }
          } catch (e) { rec('Backup atual completo e válido', false, 'a conferência do backup atual falhou'); }
          // 7) Arquivo inválido é recusado na validação, sem tocar nos dados
          try {
            var bad1 = validateBackupObject({ app: 'outro-app' });
            var bad2 = validateBackupObject({ app: 'fazedor-de-logo', profiles: { artists: 'não-é-lista' } });
            var bad3 = validateBackupObject(null);
            rec('Arquivo inválido é recusado', !bad1.ok && !bad2.ok && !bad3.ok, 'arquivo de outro app, backup incompleto e arquivo vazio não passam');
          } catch (e) { rec('Arquivo inválido é recusado', false, 'a validação deixou passar ou quebrou'); }
          // 8) Varredura: nenhuma foto órfã sobra no banco
          try {
            var keysBefore = await photoStoreAllKeys();
            var refsNow = collectReferencedPhotoIds();
            var orphansBefore = keysBefore.filter(function (k) { return !refsNow[k] && k !== idA && k !== idB; }).length;
            var removed = await sweepOrphanPhotos();
            var keysAfter = await photoStoreAllKeys();
            var refsAfter = collectReferencedPhotoIds();
            var orphansAfter = keysAfter.filter(function (k) { return !refsAfter[k] && k !== idA && k !== idB; }).length;
            rec('Nenhuma foto órfã no banco', orphansAfter === 0, orphansBefore ? (orphansBefore + (orphansBefore === 1 ? ' foto órfã encontrada' : ' fotos órfãs encontradas') + ' e removida(s) na varredura') : 'o banco só guarda fotos em uso');
          } catch (e) { rec('Nenhuma foto órfã no banco', false, 'a varredura não pôde rodar'); }
          // 9) v5.5 — FALHA FORÇADA na gravação do localStorage durante a troca de
          // dados da importação: a segunda gravação é sabotada de propósito, usando
          // chaves temporárias isoladas e a MESMA writeLocalTransaction da
          // importação de verdade. A transação tem que devolver false E os valores
          // anteriores das duas chaves têm que estar de volta — nada de estado
          // misturado (metade novo, metade antigo).
          try {
            var TK = 'fazedor-teste-integridade-v55';
            localStorage.setItem(TK + '-a', 'valor-anterior-a');
            localStorage.setItem(TK + '-b', 'valor-anterior-b');
            var origSetItem = Storage.prototype.setItem;
            var sabotageArmed = true;
            Storage.prototype.setItem = function (k, v) {
              if (sabotageArmed && String(k) === TK + '-b') { sabotageArmed = false; throw new Error('falha forçada pelo teste de integridade'); }
              return origSetItem.call(this, k, v);
            };
            var txResult;
            try {
              txResult = writeLocalTransaction([[TK + '-a', 'valor-novo-a'], [TK + '-b', 'valor-novo-b']], [TK + '-a', TK + '-b']);
            } finally { Storage.prototype.setItem = origSetItem; }
            var backA = localStorage.getItem(TK + '-a');
            var backB = localStorage.getItem(TK + '-b');
            try { localStorage.removeItem(TK + '-a'); localStorage.removeItem(TK + '-b'); } catch (e) {}
            rec('Falha na gravação durante a importação restaura os dados anteriores', txResult === false && backA === 'valor-anterior-a' && backB === 'valor-anterior-b', 'a gravação foi sabotada no meio da troca, em chaves de teste isoladas: a transação recusou e os dois valores anteriores voltaram — nenhum dado real foi tocado');
          } catch (e) { rec('Falha na gravação durante a importação restaura os dados anteriores', false, 'não deu pra rodar a falha forçada neste navegador'); }
          // 10) v5.5 — FALHA FORÇADA na limpeza compensatória do IndexedDB: a
          // remoção da foto é sabotada de propósito, então a compensação "roda"
          // mas a foto continua no banco. O sistema tem que enxergar isso: a foto
          // que sobrou é órfã (nenhum dado a referencia) e a varredura a detecta
          // e remove de verdade — a falha da limpeza não passa despercebida.
          try {
            if (!refsAtStart[idC]) { try { await photoStoreDelete(idC); } catch (e) {} }
            await photoStorePut(TEST_PHOTO_C);
            var realDelete = photoStoreDelete;
            photoStoreDelete = function () { return Promise.reject(new Error('falha forçada pelo teste de integridade')); };
            try { await deleteUnprotectedPhotos([idC], {}); } finally { photoStoreDelete = realDelete; }
            var leftBehind = await photoStoreGet(idC);
            // v5.6: a foto de teste é tratada como gravada há tempos (fora da
            // janela de proteção de fotos recém-gravadas da varredura) — é o
            // retrato fiel de uma órfã antiga esperando limpeza.
            if (typeof photoWrittenAt !== 'undefined' && photoWrittenAt) delete photoWrittenAt[idC];
            await sweepOrphanPhotos();
            var afterSweep = await photoStoreGet(idC);
            rec('Falha na limpeza das fotos é detectada e corrigida', leftBehind === TEST_PHOTO_C && afterSweep === null, 'a remoção foi sabotada de propósito: a foto sobrou, foi detectada como órfã e a varredura removeu — a falha não fica escondida');
          } catch (e) { rec('Falha na limpeza das fotos é detectada e corrigida', false, 'não deu pra simular a falha da limpeza neste navegador'); }
          // 11) v5.6 — NENHUM ERRO NA CARGA: os testes acima passam mesmo com o
          // app quebrado, porque nenhum olhava os erros de JavaScript da carga
          // (foi assim que a v5.4 quebrou em silêncio: um erro no meio de um
          // arquivo abortava o resto dele). O vigia instalado no <head> da
          // página (window.__loadErrors) guarda todo erro da carga — este
          // teste só passa se a lista de erros DURANTE a carga estiver vazia.
          try {
            if (!Array.isArray(window.__loadErrors)) {
              rec('Nenhum erro na carga da página', false, 'o vigia de erros de carga não foi instalado — recarregue a página e tente de novo');
            } else {
              var loadErrs = window.__loadErrors.filter(function (x) { return x && x.duringLoad; });
              rec('Nenhum erro na carga da página', loadErrs.length === 0, loadErrs.length ? ('erros durante a carga: ' + loadErrs.map(function (x) { return x.msg; }).join('; ')) : 'nenhum erro de JavaScript aconteceu enquanto a página carregava');
            }
          } catch (e) { rec('Nenhum erro na carga da página', false, 'não deu pra ler o vigia de erros neste navegador'); }
        } finally {
          // Limpeza: as fotos de teste saem (se algum dado de verdade as referenciar, ficam)
          var refsEnd = collectReferencedPhotoIds();
          if (!refsEnd[idA]) { try { await photoStoreDelete(idA); } catch (e) {} }
          if (!refsEnd[idB]) { try { await photoStoreDelete(idB); } catch (e) {} }
          if (!refsEnd[idC]) { try { await photoStoreDelete(idC); } catch (e) {} }
        }
        var hashAfter = (typeof profilesHash === 'function') ? profilesHash() : '';
        renderIntegrityResults(results, hashBefore === hashAfter);
      }
      if (integrityBtn) integrityBtn.addEventListener('click', function () {
        integrityBtn.disabled = true;
        if (integrityBox) { integrityBox.hidden = false; integrityBox.innerHTML = '<p class="integrity-head">Verificando…</p>'; }
        runIntegrityCheck().catch(function () {
          if (integrityBox) integrityBox.innerHTML = '<p class="integrity-head"><strong>A verificação não pôde rodar</strong> — o armazenamento deste navegador não respondeu.</p>';
        }).then(function () { integrityBtn.disabled = false; });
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
    
