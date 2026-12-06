// Fazedor de Logo — Flyer de show (modelos, foto, QR, agenda) e a carga inicial do estado salvo (v5.6)
// ---------- Flyer de show ----------
      var flyerPhoto = null; // HTMLImageElement da foto enviada
      var flyerPhotoData = null; // dataURL da foto em memória (pra desenhar a prévia e os PNGs)
      var flyerPhotoRef = null; // forma SALVA da foto: "idb:foto-…" (IndexedDB) ou o dataURL até a migração confirmar
      // v5.6: limite ALINHADO com a importação de backup (1,5 MB nos dois lugares).
      // Foto de celular (2–5 MB) não cai mais aqui: ela é reduzida no navegador
      // antes de gravar (máx. 1600 px, JPEG 85%) — ver downscalePhotoDataUrl.
      var FLYER_PHOTO_MAX = 1500000; // limite do dataURL salvo (~1,5 MB); acima disso, avisa e não persiste

      // ---------- v5.3: fotos guardadas UMA vez no IndexedDB, referenciadas por id ----------
      // O estado salvo (estado principal, artistas, projetos e versões) guarda só a
      // referência "idb:foto-…" — os bytes da foto vivem uma única vez no IndexedDB,
      // identificados pelo conteúdo (a mesma foto = o mesmo id = uma cópia só).
      // Fotos antigas em dataURL inline continuam abrindo e migram ao salvar.
      var PHOTO_DB_NAME = 'fazedor-fotos-v1';
      var photoDbPromise = null;
      function photoDb() {
        if (photoDbPromise) return photoDbPromise;
        photoDbPromise = new Promise(function (resolve, reject) {
          if (!window.indexedDB) { reject(new Error('IndexedDB indisponível')); return; }
          var rq = window.indexedDB.open(PHOTO_DB_NAME, 1);
          rq.onupgradeneeded = function () { try { rq.result.createObjectStore('photos'); } catch (e) {} };
          rq.onsuccess = function () { resolve(rq.result); };
          rq.onerror = function () { reject(rq.error || new Error('IndexedDB falhou')); };
        });
        return photoDbPromise;
      }
      function photoIdFor(dataUrl) {
        // Hash síncrono — mantido como reserva (quando crypto.subtle não existe,
        // ex.: contexto sem HTTPS) e pra compatibilidade com ids antigos.
        var s = String(dataUrl), h1 = 5381, h2 = 52711;
        for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = ((h1 * 33) ^ c) >>> 0; h2 = ((h2 * 31) ^ c) >>> 0; }
        return 'foto-' + h1.toString(36) + h2.toString(36) + '-' + s.length.toString(36);
      }
      // v5.6: o identificador da foto agora é o SHA-256 do conteúdo
      // (crypto.subtle) — colisão praticamente impossível, diferente do hash
      // caseiro. É assíncrono; quem precisa do id usa esta função e aguarda.
      // Sem crypto.subtle, cai pro hash síncrono acima.
      function photoIdForAsync(dataUrl) {
        var s = String(dataUrl);
        if (window.crypto && crypto.subtle && crypto.subtle.digest && window.TextEncoder) {
          return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (buf) {
            var bytes = new Uint8Array(buf), hex = '';
            for (var i = 0; i < bytes.length; i++) { var h = bytes[i].toString(16); hex += h.length < 2 ? '0' + h : h; }
            return 'foto-' + hex;
          }).catch(function () { return photoIdFor(s); });
        }
        return Promise.resolve(photoIdFor(s));
      }
      // v5.6: instante da última gravação de cada foto NESTA sessão — a varredura
      // de órfãs (projetos.js) ignora fotos gravadas há poucos segundos, pra
      // nunca apagar uma foto recém-escolhida cuja referência ainda está sendo salva.
      var photoWrittenAt = {};
      var PHOTO_RECENT_MS = 20000;
      function photoStorePut(dataUrl) {
        return photoIdForAsync(dataUrl).then(function (id) {
          return photoDb().then(function (db) {
            return new Promise(function (resolve, reject) {
              var tx = db.transaction('photos', 'readwrite');
              tx.objectStore('photos').put(String(dataUrl), id);
              tx.oncomplete = function () { photoWrittenAt[id] = Date.now(); resolve(id); };
              tx.onerror = function () { reject(tx.error || new Error('gravação da foto falhou')); };
              tx.onabort = function () { reject(tx.error || new Error('gravação da foto abortada')); };
            });
          });
        });
      }
      function photoStoreGet(id) {
        return photoDb().then(function (db) {
          return new Promise(function (resolve, reject) {
            var rq = db.transaction('photos', 'readonly').objectStore('photos').get(id);
            rq.onsuccess = function () { resolve(typeof rq.result === 'string' ? rq.result : null); };
            rq.onerror = function () { reject(rq.error || new Error('leitura da foto falhou')); };
          });
        });
      }
      // v5.4: apagar e listar — base da varredura de fotos órfãs e da compensação
      // da importação (se a importação falhar depois de gravar fotos, elas saem).
      function photoStoreDelete(id) {
        return photoDb().then(function (db) {
          return new Promise(function (resolve, reject) {
            var tx = db.transaction('photos', 'readwrite');
            tx.objectStore('photos').delete(id);
            tx.oncomplete = function () { resolve(true); };
            tx.onerror = function () { reject(tx.error || new Error('remoção da foto falhou')); };
            tx.onabort = function () { reject(tx.error || new Error('remoção da foto abortada')); };
          });
        });
      }
      function photoStoreAllKeys() {
        return photoDb().then(function (db) {
          return new Promise(function (resolve, reject) {
            var rq = db.transaction('photos', 'readonly').objectStore('photos').getAllKeys();
            rq.onsuccess = function () { resolve(Array.prototype.map.call(rq.result || [], function (k) { return String(k); })); };
            rq.onerror = function () { reject(rq.error || new Error('listagem das fotos falhou')); };
          });
        });
      }
      var FLY_IDS = ['fly-artist', 'fly-kicker', 'fly-weekday', 'fly-date', 'fly-open', 'fly-start', 'fly-venue', 'fly-city', 'fly-price', 'fly-insta', 'fly-link', 'fly-agenda', 'fly-template'];
      function flyVal(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
      // Dia da semana calculado da data escolhida — sempre certo, pra qualquer data
      var WD_FULL = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
      var WD_ABBR = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
      var MONTH_FULL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
      var MONTH_ABBR = { JAN: 1, FEV: 2, MAR: 3, ABR: 4, MAI: 5, JUN: 6, JUL: 7, AGO: 8, SET: 9, OUT: 10, NOV: 11, DEZ: 12 };
      function pad2(n) { return (n < 10 ? '0' : '') + n; }
      function validDate(y, mo, d) { var dt = new Date(y, mo - 1, d); return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d ? dt : null; }
      function flyerDateParts() {
        var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(flyVal('fly-date'));
        if (!m) return null;
        var dt = validDate(+m[1], +m[2], +m[3]);
        if (!dt) return null;
        return { weekday: WD_FULL[dt.getDay()], text: pad2(+m[3]) + ' de ' + MONTH_FULL[+m[2] - 1] + ' de ' + m[1], year: +m[1], month: +m[2], day: +m[3] };
      }
      function flyerYear() { var dp = flyerDateParts(); return dp ? dp.year : 2026; }
      // Linha da agenda vira "DOM 06/12 · Cidade", com o dia da semana calculado da data
      function normalizeAgendaLine(line, year) {
        var m = /^(?:[A-ZÁÉÍÓÚÇ]{3,9}\s+)?(\d{1,2})\/(\d{1,2})(?:\s*·\s*|\s+-\s+|\s+)(.*)$/i.exec(line);
        if (m) {
          var dt = validDate(year, +m[2], +m[1]);
          if (dt) return WD_ABBR[dt.getDay()] + ' ' + pad2(+m[1]) + '/' + pad2(+m[2]) + (m[3] ? ' · ' + m[3] : '');
        }
        m = /^(?:\S+\s+)?(\d{1,2})\s+(JAN|FEV|MAR|ABR|MAI|JUN|JUL|AGO|SET|OUT|NOV|DEZ)\b\.?\s*(?:·\s*|-\s*)?(.*)$/i.exec(line);
        if (m) {
          var mo = MONTH_ABBR[m[2].toUpperCase()];
          var dt2 = validDate(year, mo, +m[1]);
          if (dt2) return WD_ABBR[dt2.getDay()] + ' ' + pad2(+m[1]) + '/' + pad2(mo) + (m[3] ? ' · ' + m[3] : '');
        }
        return line;
      }
      function flyerLines() { var y = flyerYear(); return flyVal('fly-agenda').split('\n').map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) { return normalizeAgendaLine(s, y); }); }
      function getFlyerSave() { var o = {}; FLY_IDS.forEach(function (id) { o[id] = flyVal(id); }); var ref = flyerPhotoRef || flyerPhotoData; if (ref) o.photo = ref; return o; }
      function applyFlyerSave(o) {
        if (!o) return;
        FLY_IDS.forEach(function (id) {
          if (o[id] == null) return;
          var e = document.getElementById(id);
          if (!e) return;
          if (id === 'fly-date' && !/^\d{4}-\d{2}-\d{2}$/.test(o[id])) return; // salva antiga em texto: mantém a data padrão
          if (id === 'fly-weekday') return; // o dia da semana é sempre calculado da data
          e.value = o[id];
        });
        // Foto salva junto do projeto: restaura (ou limpa, se este projeto não tem foto).
        // "idb:…" busca os bytes no IndexedDB; dataURL é foto antiga inline (migra ao salvar).
        var savedPhoto = o.photo || null;
        var currentRef = flyerPhotoRef || flyerPhotoData;
        if (savedPhoto && savedPhoto !== currentRef) {
          if (savedPhoto.indexOf('idb:') === 0) setFlyerPhotoByRef(savedPhoto);
          else setFlyerPhotoData(savedPhoto, false);
        } else if (!savedPhoto && (flyerPhotoData || flyerPhoto || flyerPhotoRef)) {
          setFlyerPhotoData(null, false);
        }
        syncFlyerPreview();
      }
      // Define a foto do flyer a partir de um dataURL: mostra na prévia e, se couber no limite, persiste junto do projeto.
      // v5.3: a REFERÊNCIA da foto entra no estado salvo NA HORA, sem esperar a imagem
      // carregar — assim Desfazer/Refazer, salvar e recarregar enxergam sempre o mesmo
      // estado. O token descarta carregamentos antigos que terminariam fora de ordem.
      var flyerPhotoToken = 0;
      var flyerPhotoOversize = false;
      function loadFlyerImage(dataUrl, token) {
        var im = new Image();
        im.onload = function () {
          if (token !== flyerPhotoToken) return; // uma foto mais nova já assumiu — ignora esta
          flyerPhoto = im;
          syncFlyerPhotoNote();
          syncFlyerPreview();
        };
        im.onerror = function () {
          if (token !== flyerPhotoToken) return;
          flyerPhoto = null;
          flyerPhotoData = null;
          flyerPhotoRef = null;
          flyerPhotoOversize = false;
          syncFlyerPhotoNote();
          syncFlyerPreview();
          if (typeof exportError === 'function') exportError('Não deu pra abrir essa foto. Tente outra imagem.');
        };
        im.src = dataUrl;
      }
      // v5.6: só formato de imagem raster entra como foto (nada de SVG em
      // data:image/ — SVG pode carregar script e não é foto de verdade).
      var RASTER_PHOTO_RE = /^data:image\/(png|jpe?g|gif|webp)[;,]/i;
      function setFlyerPhotoData(dataUrl, fromUser) {
        var token = ++flyerPhotoToken;
        if (dataUrl && !RASTER_PHOTO_RE.test(String(dataUrl))) {
          if (fromUser && typeof exportError === 'function') exportError('Esse arquivo não é uma foto válida. Use uma imagem JPG, PNG, WebP ou GIF.');
          return;
        }
        if (!dataUrl) {
          flyerPhoto = null;
          flyerPhotoData = null;
          flyerPhotoRef = null;
          flyerPhotoOversize = false;
          syncFlyerPhotoNote();
          syncFlyerPreview();
          return;
        }
        if (String(dataUrl).length <= FLYER_PHOTO_MAX) {
          flyerPhotoData = dataUrl;
          flyerPhotoOversize = false;
          // Até o IndexedDB confirmar, a referência salva é o próprio dataURL (a foto nunca
          // se perde); confirmando, a referência vira "idb:…" e o estado regrava já enxuto.
          flyerPhotoRef = dataUrl;
          photoStorePut(dataUrl).then(function (id) {
            if (token !== flyerPhotoToken) return;
            flyerPhotoRef = 'idb:' + id;
            saveState();
            // v5.4 (proteção conjunta dos dois bancos): se a gravação do estado no
            // localStorage falhar depois da foto já estar no IndexedDB, a foto fica
            // sem referência — a varredura de órfãs (projetos.js) a remove ao abrir
            // Configurações ou excluir um projeto. Nada fica perdido em silêncio:
            // a foto em memória continua visível e o erro de salvamento aparece.
          }).catch(function () { /* sem IndexedDB neste navegador: fica o dataURL inline, como antes */ });
        } else {
          flyerPhotoData = null;
          flyerPhotoRef = null;
          flyerPhotoOversize = true;
          if (fromUser && typeof exportError === 'function') exportError('Essa foto é grande demais pra ficar salva junto do projeto (' + Math.round(String(dataUrl).length / 1024) + ' KB). Ela aparece no flyer agora, mas ao recarregar a página você vai precisar selecionar a foto de novo. Dica: use uma foto menor ou recortada.');
        }
        loadFlyerImage(dataUrl, token);
        syncFlyerPhotoNote();
        syncFlyerPreview();
      }
      // Restaura a foto a partir da referência "idb:…" salva no projeto/estado
      function setFlyerPhotoByRef(ref) {
        var token = ++flyerPhotoToken;
        flyerPhotoRef = ref;
        flyerPhotoData = null;
        flyerPhotoOversize = false;
        photoStoreGet(ref.slice(4)).then(function (dataUrl) {
          if (token !== flyerPhotoToken) return;
          if (!dataUrl) {
            flyerPhoto = null;
            flyerPhotoRef = null;
            syncFlyerPhotoNote();
            syncFlyerPreview();
            if (typeof exportError === 'function') exportError('A foto salva deste projeto não foi encontrada neste aparelho — o armazenamento de fotos pode ter sido limpo pelo navegador. Selecione a foto de novo pra recolocá-la.');
            return;
          }
          flyerPhotoData = dataUrl;
          loadFlyerImage(dataUrl, token);
          syncFlyerPhotoNote();
          syncFlyerPreview();
        }).catch(function () {
          if (token !== flyerPhotoToken) return;
          flyerPhoto = null;
          flyerPhotoRef = null;
          syncFlyerPhotoNote();
          syncFlyerPreview();
        });
      }
      function syncFlyerPhotoNote() {
        var el = document.getElementById('fly-photo-note');
        var txt = document.getElementById('fly-photo-note-txt');
        if (!el || !txt) return;
        if (flyerPhotoData || flyerPhotoRef) {
          el.hidden = false; el.classList.remove('warn');
          txt.textContent = 'Foto salva junto com o projeto — ela volta sozinha ao recarregar a página.';
        } else if (flyerPhotoOversize) {
          el.hidden = false; el.classList.add('warn');
          txt.textContent = 'Foto grande demais pra salvar junto do projeto: ao recarregar a página, selecione a foto de novo.';
        } else {
          el.hidden = true; txt.textContent = '';
        }
      }
      // QR Code de verdade, gerado no aparelho a partir do link — a biblioteca é embutida
      // no próprio site (sem CDN); se a geração falhar, o erro aparece na tela, nunca em silêncio.
      var qrErrFor = '';
      function qrUrl() {
        var l = flyVal('fly-link');
        if (!l) return '';
        try {
          if (typeof qrcode === 'function') {
            var qr = qrcode(0, 'M');
            qr.addData(l);
            qr.make();
            qrErrFor = '';
            return qr.createDataURL(5, 10);
          }
          if (qrErrFor !== l) { qrErrFor = l; if (typeof exportError === 'function') exportError('A biblioteca do QR Code não carregou neste aparelho. Recarregue a página e tente de novo.'); }
        } catch (e) {
          if (qrErrFor !== l) { qrErrFor = l; if (typeof exportError === 'function') exportError('Não deu pra gerar o QR Code deste link — ele pode ser longo demais. Encurte o link e tente de novo.'); }
        }
        return '';
      }
      function syncFlyerPreview() {
        var pv = document.getElementById('flyer-preview'); if (!pv) return;
        var tpl = flyVal('fly-template') || 'palco';
        pv.classList.toggle('tpl-retro', tpl === 'retro'); pv.classList.toggle('tpl-palco', tpl === 'palco'); pv.classList.toggle('tpl-agenda', tpl === 'agenda');
        pv.classList.toggle('tpl-neon', tpl === 'neon'); pv.classList.toggle('tpl-minimal', tpl === 'minimal'); pv.classList.toggle('tpl-luxo', tpl === 'luxo');
        pv.style.backgroundImage = (flyerPhoto && tpl !== 'agenda') ? 'url(' + flyerPhoto.src + ')' : '';
        document.getElementById('fp-kicker').textContent = flyVal('fly-kicker');
        document.getElementById('fp-artist').textContent = (flyVal('fly-artist') || logoDisplayName()).toUpperCase();
        var dp = flyerDateParts();
        var wdInput = document.getElementById('fly-weekday');
        if (wdInput && dp) wdInput.value = dp.weekday;
        var dateLine = dp ? (dp.weekday + ' · ' + dp.text) : flyVal('fly-date');
        document.getElementById('fp-block').innerHTML = '';
        document.getElementById('fp-block').appendChild(document.createTextNode(dateLine));
        document.getElementById('fp-block').appendChild(document.createElement('br'));
        document.getElementById('fp-block').appendChild(document.createTextNode('Abertura ' + flyVal('fly-open') + ' · Show ' + flyVal('fly-start')));
        document.getElementById('fp-block').appendChild(document.createElement('br'));
        document.getElementById('fp-block').appendChild(document.createTextNode((flyVal('fly-venue') + ' — ' + flyVal('fly-city')).trim()));
        var ag = document.getElementById('fp-agenda'); ag.innerHTML = '';
        var isAg = tpl === 'agenda'; ag.hidden = !isAg;
        document.getElementById('fp-block').style.display = isAg ? 'none' : '';
        if (isAg) flyerLines().slice(0, 7).forEach(function (ln) { var parts = ln.split('·'); var d = document.createElement('div'); var s1 = document.createElement('span'); s1.textContent = (parts[0] || '').trim(); var s2 = document.createElement('span'); s2.textContent = (parts.slice(1).join('·') || '').trim(); d.appendChild(s1); d.appendChild(s2); ag.appendChild(d); });
        document.getElementById('fp-foot-txt').innerHTML = '';
        document.getElementById('fp-foot-txt').appendChild(document.createTextNode(flyVal('fly-price')));
        document.getElementById('fp-foot-txt').appendChild(document.createElement('br'));
        document.getElementById('fp-foot-txt').appendChild(document.createTextNode(flyVal('fly-insta')));
        var q = qrUrl(), qw = document.getElementById('fp-qr'), qi = document.getElementById('fp-qr-img'), qe = document.getElementById('fp-qr-empty');
        if (q) { qi.src = q; qi.hidden = false; if (qe) qe.hidden = true; }
        else { qi.removeAttribute('src'); qi.hidden = true; if (qe) { qe.hidden = false; qe.textContent = flyVal('fly-link') ? 'Não deu pra gerar o QR deste link — confira o link' : 'Cole o link para gerar o QR Code'; } }
        // Selo de contagem regressiva: quantos dias faltam pro show
        var cnt = document.getElementById('fp-count');
        if (cnt) {
          var showCnt = false;
          if (dp && !isAg) {
            var tdN = new Date();
            var ddN = Math.round((new Date(dp.year, dp.month - 1, dp.day) - new Date(tdN.getFullYear(), tdN.getMonth(), tdN.getDate())) / 86400000);
            if (ddN >= 0) { showCnt = true; cnt.textContent = ddN === 0 ? 'É HOJE!' : (ddN === 1 ? 'FALTA 1 DIA' : 'FALTAM ' + ddN + ' DIAS'); }
          }
          cnt.hidden = !showCnt;
        }
        // O cartão "Versão agenda" mostra as mesmas datas, já com o dia da semana certo
        var mini = document.getElementById('agenda-mini-list');
        if (mini) {
          mini.innerHTML = '';
          flyerLines().slice(0, 3).forEach(function (ln) { var li = document.createElement('li'); li.textContent = ln; mini.appendChild(li); });
        }
        saveState();
      }
      FLY_IDS.forEach(function (id) { var e = document.getElementById(id); if (e) e.addEventListener('input', syncFlyerPreview); if (e) e.addEventListener('change', syncFlyerPreview); });
      // v5.6: redução da foto no navegador ANTES de gravar — foto de celular
      // (2–5 MB) encolhe pra no máximo 1600 px no lado maior, em JPEG 85%, e
      // passa a caber no limite salvo. Se a imagem já é pequena, fica como está;
      // se a redução não ajudar (ou falhar), vale o dataURL original.
      function downscalePhotoDataUrl(dataUrl, done) {
        if (String(dataUrl).length <= FLYER_PHOTO_MAX && !/^data:image\/(png|bmp)/i.test(String(dataUrl))) { done(dataUrl); return; }
        var im = new Image();
        im.onload = function () {
          try {
            var w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
            if (!w || !h) { done(dataUrl); return; }
            var scale = Math.min(1, 1600 / Math.max(w, h));
            if (scale >= 1 && String(dataUrl).length <= FLYER_PHOTO_MAX) { done(dataUrl); return; }
            var c = document.createElement('canvas');
            c.width = Math.max(1, Math.round(w * scale));
            c.height = Math.max(1, Math.round(h * scale));
            var cx = c.getContext('2d');
            cx.fillStyle = '#000'; cx.fillRect(0, 0, c.width, c.height);
            cx.drawImage(im, 0, 0, c.width, c.height);
            var small = c.toDataURL('image/jpeg', 0.85);
            done(small && small.length < String(dataUrl).length ? small : dataUrl);
          } catch (e) { done(dataUrl); }
        };
        im.onerror = function () { done(dataUrl); };
        im.src = dataUrl;
      }
      var flyPhotoInput = document.getElementById('fly-photo');
      if (flyPhotoInput) flyPhotoInput.addEventListener('change', function () {
        var f = flyPhotoInput.files && flyPhotoInput.files[0]; if (!f) return;
        // v5.6: só imagem raster (JPG/PNG/WebP/GIF) — SVG e outros formatos são recusados
        if (!/^image\/(jpeg|png|webp|gif)$/i.test(f.type || '')) {
          if (typeof exportError === 'function') exportError('Esse arquivo não é uma foto válida. Use uma imagem JPG, PNG, WebP ou GIF.');
          flyPhotoInput.value = '';
          return;
        }
        var rd = new FileReader();
        rd.onload = function () { downscalePhotoDataUrl(rd.result, function (finalUrl) { setFlyerPhotoData(finalUrl, true); }); };
        rd.onerror = function () { if (typeof exportError === 'function') exportError('Não deu pra ler essa foto. Tente outra imagem.'); };
        rd.readAsDataURL(f);
      });
      var flyPhotoRemove = document.getElementById('fly-photo-remove');
      if (flyPhotoRemove) flyPhotoRemove.addEventListener('click', function () { setFlyerPhotoData(null, false); if (flyPhotoInput) flyPhotoInput.value = ''; });
      function drawCover(ctx, img, W, H) {
        var s = Math.max(W / img.width, H / img.height), w = img.width * s, h = img.height * s;
        ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      }
      function renderFlyer(W, H) {
        var c = document.createElement('canvas'); c.width = W; c.height = H; var ctx = c.getContext('2d');
        var tpl = flyVal('fly-template') || 'palco', u = Math.min(W, H) / 1080;
        var ink = currentColors.ink, accent = currentColors.accent, bg = currentColors.bg;
        var retro = tpl === 'retro', agenda = tpl === 'agenda';
        var neon = tpl === 'neon', minimal = tpl === 'minimal', luxo = tpl === 'luxo';
        if (agenda) { ctx.fillStyle = '#FFF8E8'; ctx.fillRect(0, 0, W, H); }
        else if (retro) { ctx.fillStyle = '#F3C542'; ctx.fillRect(0, 0, W, H); }
        else { ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H); if (flyerPhoto) { drawCover(ctx, flyerPhoto, W, H); var ov = ctx.createLinearGradient(0, 0, 0, H); ov.addColorStop(0, 'rgba(0,0,0,0.30)'); ov.addColorStop(1, 'rgba(0,0,0,0.78)'); ctx.fillStyle = ov; ctx.fillRect(0, 0, W, H); } var g = ctx.createRadialGradient(W / 2, -H * 0.05, 40, W / 2, -H * 0.05, H * 0.7); g.addColorStop(0, hexToRgbaAnim(accent, 0.38)); g.addColorStop(1, hexToRgbaAnim(accent, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
        if (retro && flyerPhoto) { ctx.save(); ctx.globalAlpha = 0.22; drawCover(ctx, flyerPhoto, W, H); ctx.restore(); }
        if (retro) { ctx.strokeStyle = '#7A1F0D'; ctx.lineWidth = 10 * u; ctx.strokeRect(36 * u, 36 * u, W - 72 * u, H - 72 * u); }
        if (neon) {
          ctx.fillStyle = '#05060F'; ctx.fillRect(0, 0, W, H);
          var ng1 = ctx.createRadialGradient(W * 0.18, H * 0.05, 30, W * 0.18, H * 0.05, H * 0.85);
          ng1.addColorStop(0, 'rgba(25,240,255,0.30)'); ng1.addColorStop(1, 'rgba(25,240,255,0)');
          ctx.fillStyle = ng1; ctx.fillRect(0, 0, W, H);
          var ng2 = ctx.createRadialGradient(W * 0.85, H * 0.95, 30, W * 0.85, H * 0.95, H * 0.85);
          ng2.addColorStop(0, 'rgba(255,47,179,0.32)'); ng2.addColorStop(1, 'rgba(255,47,179,0)');
          ctx.fillStyle = ng2; ctx.fillRect(0, 0, W, H);
        }
        if (minimal) { ctx.fillStyle = '#FAF7F0'; ctx.fillRect(0, 0, W, H); }
        if (luxo) {
          ctx.fillStyle = '#0B0B0D'; ctx.fillRect(0, 0, W, H);
          ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = 4 * u; ctx.strokeRect(30 * u, 30 * u, W - 60 * u, H - 60 * u);
          ctx.lineWidth = 1.5 * u; ctx.strokeRect(46 * u, 46 * u, W - 92 * u, H - 92 * u);
        }
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
        var cx = W / 2, y = H * (agenda ? 0.10 : 0.16);
        var mainCol = retro ? '#7A1F0D' : (agenda ? '#1D1710' : (minimal ? '#191919' : (luxo ? '#F3E5C3' : (neon ? '#FFFFFF' : ink))));
        var accCol = retro ? '#B33A12' : (neon ? '#FF2FB3' : (luxo ? '#D4AF37' : (minimal ? '#191919' : accent)));
        if (!agenda) {
          ctx.fillStyle = accCol; ctx.font = '700 ' + Math.round(44 * u) + 'px "Archivo", sans-serif';
          ctx.fillText((flyVal('fly-kicker') || '').toUpperCase(), cx, y); y += 30 * u;
          var artist = (flyVal('fly-artist') || logoDisplayName()).toUpperCase();
          var fam = retro ? 'Alfa Slab One' : currentDisplay.family;
          fitFont(ctx, artist, fam, retro ? '400' : effDisplayWeight(), W * 0.88, Math.round(H * 0.11), false);
          ctx.fillStyle = mainCol; if (neon) { ctx.shadowColor = accCol; ctx.shadowBlur = 34 * u; } ctx.fillText(artist, cx, y + H * 0.10); ctx.shadowBlur = 0;
          y += H * 0.10 + 54 * u;
          ctx.fillStyle = accCol; ctx.fillRect(cx - 90 * u, y, 180 * u, 6 * u); y += 70 * u;
          ctx.fillStyle = mainCol; ctx.font = '700 ' + Math.round(52 * u) + 'px "Archivo", sans-serif';
          var dpR = flyerDateParts();
          ctx.fillText(dpR ? (dpR.weekday + ' · ' + dpR.text) : flyVal('fly-date'), cx, y); y += 62 * u;
          ctx.font = '600 ' + Math.round(46 * u) + 'px "Archivo", sans-serif';
          ctx.fillText('Abertura ' + flyVal('fly-open') + '  ·  Show ' + flyVal('fly-start'), cx, y); y += 62 * u;
          ctx.fillText((flyVal('fly-venue') + ' — ' + flyVal('fly-city')).trim(), cx, y);
          // Selo de contagem regressiva no canto do flyer
          var cdp = flyerDateParts();
          if (cdp) {
            var nowD = new Date();
            var diffD = Math.round((new Date(cdp.year, cdp.month - 1, cdp.day) - new Date(nowD.getFullYear(), nowD.getMonth(), nowD.getDate())) / 86400000);
            if (diffD >= 0) {
              var cTxt = diffD === 0 ? 'É HOJE!' : (diffD === 1 ? 'FALTA 1 DIA' : 'FALTAM ' + diffD + ' DIAS');
              ctx.font = '800 ' + Math.round(34 * u) + 'px "Archivo", sans-serif';
              var bwD = ctx.measureText(cTxt).width + 48 * u, bxD = W - bwD - 56 * u, byD = 54 * u, bhD = 60 * u;
              ctx.fillStyle = minimal ? '#191919' : (luxo ? '#D4AF37' : accent);
              ctx.beginPath();
              if (ctx.roundRect) ctx.roundRect(bxD, byD, bwD, bhD, 30 * u); else ctx.rect(bxD, byD, bwD, bhD);
              ctx.fill();
              ctx.fillStyle = minimal ? '#FAF7F0' : '#221503';
              ctx.textAlign = 'center';
              ctx.fillText(cTxt, bxD + bwD / 2, byD + 42 * u);
            }
          }
          // Rodapé: preço + Instagram à esquerda, QR à direita
          var fy = H - 90 * u;
          ctx.textAlign = 'left'; ctx.fillStyle = mainCol; ctx.font = '700 ' + Math.round(46 * u) + 'px "Archivo", sans-serif';
          ctx.fillText(flyVal('fly-price'), 70 * u, fy - 50 * u);
          ctx.font = '600 ' + Math.round(40 * u) + 'px "Archivo", sans-serif'; ctx.fillText(flyVal('fly-insta'), 70 * u, fy);
          var link = flyVal('fly-link');
          if (link) {
            var qs = Math.round(190 * u), qx = W - qs - 70 * u, qy = H - qs - 60 * u;
            var qi = document.getElementById('fp-qr-img');
            if (qi && qi.complete && qi.naturalWidth > 0) {
              ctx.fillStyle = '#FFF'; ctx.fillRect(qx - 10, qy - 10, qs + 20, qs + 20);
              try { ctx.drawImage(qi, qx, qy, qs, qs); } catch (e) {}
              ctx.textAlign = 'center'; ctx.fillStyle = mainCol; ctx.font = '600 ' + Math.round(26 * u) + 'px "Archivo", sans-serif';
              ctx.fillText('INGRESSOS', qx + qs / 2, qy - 22 * u);
            }
          }
        } else {
          ctx.fillStyle = '#1D1710'; var artist2 = (flyVal('fly-artist') || logoDisplayName()).toUpperCase();
          fitFont(ctx, artist2, currentDisplay.family, effDisplayWeight(), W * 0.88, Math.round(120 * u), false);
          ctx.fillText(artist2, cx, y + 90 * u);
          ctx.fillStyle = accCol; ctx.font = '700 ' + Math.round(40 * u) + 'px "Archivo", sans-serif';
          ctx.fillText('AGENDA DE SHOWS', cx, y + 170 * u);
          ctx.strokeStyle = accCol; ctx.lineWidth = 5 * u; ctx.beginPath(); ctx.moveTo(W * 0.12, y + 210 * u); ctx.lineTo(W * 0.88, y + 210 * u); ctx.stroke();
          var lines = flyerLines(), ly = y + 330 * u;
          ctx.textAlign = 'left';
          lines.slice(0, 10).forEach(function (ln) {
            var parts = ln.split('·'); ctx.fillStyle = '#1D1710'; ctx.font = '700 ' + Math.round(48 * u) + 'px "Archivo", sans-serif';
            ctx.fillText((parts[0] || '').trim(), W * 0.12, ly);
            ctx.textAlign = 'right'; ctx.font = '600 ' + Math.round(48 * u) + 'px "Archivo", sans-serif';
            ctx.fillText((parts.slice(1).join('·') || '').trim(), W * 0.88, ly); ctx.textAlign = 'left';
            ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W * 0.12, ly + 22 * u); ctx.lineTo(W * 0.88, ly + 22 * u); ctx.stroke();
            ly += 105 * u;
          });
          ctx.textAlign = 'center'; ctx.fillStyle = '#1D1710'; ctx.font = '600 ' + Math.round(38 * u) + 'px "Archivo", sans-serif';
          ctx.fillText(flyVal('fly-insta') + (flyVal('fly-price') ? '  ·  ' + flyVal('fly-price') : ''), cx, H - 70 * u);
        }
        return c;
      }
      document.querySelectorAll('[data-flyer-dl]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var parts = btn.dataset.flyerDl.split('x'), W = parseInt(parts[0], 10), H = parseInt(parts[1], 10);
          btn.disabled = true;
          document.fonts.ready.then(function () {
            return Promise.all([document.fonts.load('100px "' + currentDisplay.family + '"'), document.fonts.load('400 100px "Alfa Slab One"'), document.fonts.load('700 100px "Archivo"')]);
          }).then(function () {
            downloadCanvas(renderFlyer(W, H), slugifyName(flyVal('fly-artist') || logoDisplayName()) + '-flyer-' + W + 'x' + H + '.png');
            btn.disabled = false;
          }).catch(function () { btn.disabled = false; exportError('Não deu pra gerar o flyer. Tente de novo — se continuar, feche outras abas e tente outra vez.'); });
        });
      });
      syncVarCards();
      syncFlyerPreview();

      // ---------- Ao abrir: carrega tudo que ficou salvo ----------
      // Função nomeada (não é mais IIFE): o Desfazer/Refazer reaplica um estado
      // inteiro chamando applySavedConfig() de novo, sem recarregar a página.
      // v5.6: chamadas protegidas feitas UMA vez no fim da carga — garantem que
      // as letras da Formação e os seletores de fundo sincronizam mesmo quando
      // alguma etapa anterior pulou a chamada.
      function finishLoadRefresh() {
        if (typeof refreshFormacao === 'function') refreshFormacao();
        if (typeof refreshBgPickers === 'function') refreshBgPickers();
      }
      function applySavedConfig() {
        // v5.6 — ORDEM CORRIGIDA (achado do Claude rodando a v5.4): o estado
        // salvo é lido PRIMEIRO, antes de ligar o stateReady e antes de
        // qualquer apply* com os padrões. Na ordem antiga, o stateReady já
        // estava ligado quando applyTextFmt() chamava saveState() — e o estado
        // PADRÃO era gravado por cima do salvo antes da leitura, então o nome
        // editado (e tudo mais) nunca voltava ao recarregar a página.
        var s = loadSavedState();
        stateReady = true;
        splitHeroLetters();
        applyAllLayers();
        if (typeof applyAllImLayers === 'function') applyAllImLayers();
        if (typeof updatePontoUI === 'function') updatePontoUI();
        if (typeof applyName === 'function') applyName();
        if (typeof applyTextFmt === 'function') applyTextFmt();
        highlightVarCards();
        if (!s) { applyMyEdit(); finishLoadRefresh(); return; }
        if (s.name) {
          nameTopInput.value = s.name.top != null ? s.name.top : DEFAULT_NAME.top;
          namePrefixInput.value = s.name.prefix != null ? s.name.prefix : DEFAULT_NAME.prefix;
          nameMainInput.value = s.name.main != null ? s.name.main : DEFAULT_NAME.main;
          readNameInputs();
        }
        if (s.display && s.display.family) {
          var db = document.querySelector('[data-font-group="display"] [data-family="' + s.display.family + '"]');
          if (db) db.click();
        }
        if (s.script && s.script.family) {
          var sb = document.querySelector('[data-font-group="script"] [data-family="' + s.script.family + '"]');
          if (sb) sb.click();
        }
        if (s.colors) {
          currentColors = {
            ink: s.colors.ink || DEFAULT_COLORS.ink,
            accent: s.colors.accent || DEFAULT_COLORS.accent,
            bg: s.colors.bg || DEFAULT_COLORS.bg
          };
        }
        if (s.bgStyle && (s.bgStyle.type === 'grad' || s.bgStyle.type === 'solid')) bgStyle = s.bgStyle;
        if (s.stageMode) stageMode = s.stageMode;
        applyColors();
        applyStageBg();
        if (s.layers) {
          var dl = defaultLayers();
          LAYER_KEYS.forEach(function (k) {
            if (s.layers[k]) {
              dl[k] = {
                dx: +s.layers[k].dx || 0,
                dy: +s.layers[k].dy || 0,
                s: +s.layers[k].s || 1,
                r: +s.layers[k].r || 0,
                hidden: !!s.layers[k].hidden
              };
            }
          });
          layerState = dl;
        }
        applyAllLayers();
        if (s.fmt) {
          textFmt = { caseMode: s.fmt.caseMode || 'original', topBold: !!s.fmt.topBold, topItalic: !!s.fmt.topItalic, mainBold: !!s.fmt.mainBold, mainItalic: !!s.fmt.mainItalic };
          applyName();
          applyTextFmt();
        }
        if (s.sizes) {
          ['logo', 'top', 'main', 'imMono', 'imVem', 'imMir'].forEach(function (k) {
            var v = parseFloat(s.sizes[k]);
            if (v >= 0.4 && v <= 2) sizeState[k] = v;
          });
          applySizes();
        }
        if (typeof applyAllImLayers === 'function') {
          if (s.imLayers) { var dil = defaultImLayers(); IM_LAYER_KEYS.forEach(function(k){ if(s.imLayers[k]) dil[k]={dx:+s.imLayers[k].dx||0, dy:+s.imLayers[k].dy||0, s:+s.imLayers[k].s||1, r:+s.imLayers[k].r||0, hidden:!!s.imLayers[k].hidden}; }); imLayerState = dil; }
          applyAllImLayers();
        }
        if (s.imBold && s.imBold.family) { var ib=document.querySelector('[data-im-font-group="imbold"] [data-family="'+s.imBold.family+'"][data-weight="'+s.imBold.weight+'"]') || document.querySelector('[data-im-font-group="imbold"] [data-family="'+s.imBold.family+'"]'); if(ib) ib.click(); }
        if (s.imLight && s.imLight.family) { var il=document.querySelector('[data-im-font-group="imlight"] [data-family="'+s.imLight.family+'"][data-weight="'+s.imLight.weight+'"]') || document.querySelector('[data-im-font-group="imlight"] [data-family="'+s.imLight.family+'"]'); if(il) il.click(); }
        if (s.speed) {
          var spb = document.querySelector('[data-speed="' + s.speed + '"]');
          if (spb) spb.click();
        }
        if (s.anim) {
          var ab = document.querySelector('[data-anim="' + s.anim + '"]');
          if (ab) ab.click();
        }
        if (s.variation) selectedVariation = s.variation;
        if (s.logo === 'im' || s.logo === 'principal') activeLogo = s.logo;
        applyLogoTab();
        if (s.visual && typeof applyVisualSave === 'function') applyVisualSave(s.visual);
        if (s.flyer && typeof applyFlyerSave === 'function') applyFlyerSave(s.flyer);
        if (typeof syncVarCards === 'function') syncVarCards();
        highlightVarCards();
        saveState();
        finishLoadRefresh();
      }
      applySavedConfig();
      // v5.6 — iPhone/Safari: pede ao navegador armazenamento PERSISTENTE. Sem
      // instalar na tela inicial, o Safari pode apagar os dados de sites pouco
      // usados depois de ~7 dias; com a persistência concedida (e o uso
      // frequente), o risco cai muito. O aviso de "Backup pendente" continua
      // sendo a garantia de verdade — ele segue visível em Configurações.
      try {
        if (navigator.storage && navigator.storage.persist) {
          if (navigator.storage.persisted) {
            navigator.storage.persisted().then(function (p) { if (!p) return navigator.storage.persist(); }).catch(function () {});
          } else {
            var persistReq = navigator.storage.persist();
            if (persistReq && persistReq.catch) persistReq.catch(function () {});
          }
        }
      } catch (e) {}
    
