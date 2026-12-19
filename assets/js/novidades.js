// Fazedor de Logo — Versão do site e o painel Novidades (histórico de versões) (v6.1)
      // ---------- Versão do site + painel Novidades ----------
      // A CADA ATUALIZAÇÃO DO SITE: suba o SITE_VERSION e adicione a nova versão no TOPO do CHANGELOG.
      // SITE_VERSION é a ÚNICA fonte da versão: backups, rodapé e este painel leem dela.
      var SITE_VERSION = '6.1';
      var CHANGELOG = [
        { v: '6.1', date: '19 de dezembro de 2026', items: [
          'Correção do loop: o Painel LED agora mora dentro da aba Loop, aberto de cara — antes ele ficava fora das áreas e parecia que o estilo não mudava nada',
          'Tocar num estilo reinicia o ciclo na hora e ele vale pro loop inteiro: prévia contínua, vídeo exportado e frames saem todos do mesmo estilo, do começo ao fim do ciclo',
          'Exportar vídeo e frames agora começa do início do ciclo do estilo escolhido (antes começava do meio), e o arquivo sai com o nome do estilo'
        ] },
        { v: '6.0', date: '19 de dezembro de 2026', items: [
          'Correção importante: os estilos do Painel LED não mudam mais só a cor — agora cada um é uma animação de verdade, com composição, movimento, ritmo, fundo e logo final próprios',
          'Neon vira letreiro de tubo com as palavras empilhadas acendendo letra a letra (com aquela piscada de neon defeituoso); Glitch anda em cortes secos com fatias RGB, teleporte e scanlines; Ouro é lento e cinematográfico, com a luz varrendo as letras',
          'Fogo tem chamas subindo do rodapé, letras tremendo de calor e brasas densas; Chrome gira em 3D sobre grade synthwave com sol listrado; Laser escaneia e revela as letras por onde o feixe passa',
          'Confete faz as letras despencarem e quicarem com explosões de festa; Minimal é tipografia editorial espaçada em papel claro; Clássico LED segue o painel de linhas repetidas',
          'Cada estilo tem seu tempo de ciclo (glitch rápido, ouro lento) e sua logo final: anel neon piscando, moeda chrome girando, anel de chamas, laser desenhando, explosão de confete e assinatura minimal'
        ] },
        { v: '5.9', date: '19 de dezembro de 2026', items: [
          'Painel LED com 9 estilos prontos de um toque, igual template profissional: Clássico LED, Neon Glow, Glitch RGB, Ouro Luxo, Fogo e Brasas, Chrome 3D, Laser Scan, Confete Show e Minimal Editorial',
          'Galeria de estilos feita pro celular: deslize pro lado, toque e o painel inteiro muda na hora — cores, fundo, animação e efeito juntos',
          'Cada estilo tem efeito próprio: neon piscando, glitch com fatias RGB, ouro e chrome metálicos com brilho varrendo, brasas subindo, feixe de laser escaneando e confete caindo',
          'Exportação igual: vídeo do loop, frame PNG e frames pra GIF em qualquer estilo'
        ] },
        { v: '5.8', date: '19 de dezembro de 2026', items: [
          'Painel LED sem robô: as letras entram uma a uma com elástico e respiração viva, rastro de movimento, brilho de LED e partículas subindo — igual painel de show de verdade',
          'Cores do painel agora fluem uma pra outra sem corte seco, e o fundo respira com vinheta suave',
          'Logo final cinematográfica: raios girando, anel desenhando, halo pulsante, sigla entrando com elástico e nome abrindo o espaçamento como abertura de filme',
          'Prévia otimizada pra rodar lisa no celular, sem pesar'
        ] },
        { v: '5.7', date: '19 de dezembro de 2026', items: [
          'Novo modo Painel LED / Loop animado: nome repetido em outline e sólido com cores mudando, logo final entrando no fim do ciclo, animações de deslize, entrada, zoom e pulso — igual ao painel do show',
          'Formatos painel 16:9, vertical 9:16 e quadrado, com prévia ao vivo pensada pra editar pelo celular',
          'Exportação do loop em vídeo (MP4 quando o aparelho suporta, senão WebM), frame em PNG e frames pra montar GIF',
          'Visual renovado: fundo dourado em camadas, painéis em vidro fosco, palco com brilho de holofote e ícones de linha fina'
        ] },
        { v: '5.6', date: '6 de dezembro de 2026', items: [
          'Carga da página corrigida e vigiada: o estado salvo agora é lido ANTES de qualquer padrão ser aplicado (na ordem antiga, os padrões eram gravados por cima do que você tinha salvo, e o nome editado não voltava ao recarregar). Se algum aparelho ainda guarda dados sob a chave errada da época do bug, eles migram sozinhos pra chave certa. E a Verificação de integridade ganhou o 11º teste — “Nenhum erro na carga” — que reprova se qualquer erro de JavaScript acontecer enquanto a página abre (era esse silêncio que escondia o problema)',
          'Fontes dentro do próprio site: as 14 famílias usadas pela logo agora moram no site (woff2 embutido, só os pesos e estilos que a logo realmente usa) — nada mais de depender do Google Fonts. No local do show, com sinal ruim, a prévia e o PNG saem com a fonte certa do mesmo jeito',
          'Foto do flyer sem o aviso de “grande demais”: foto de celular (2–5 MB) agora é reduzida no próprio navegador ao escolher (no máximo 1600 px, JPEG) e cabe no projeto. O limite salvo foi alinhado com o da importação de backup: 1,5 MB nos dois lugares. E só entram formatos de foto de verdade (JPG, PNG, WebP, GIF) — arquivo SVG não é mais aceito como foto',
          'Varredura de fotos órfãs mais cuidadosa: as referências agora são conferidas depois da listagem do banco, e foto gravada há poucos segundos nunca é removida — escolher uma foto e abrir Configurações logo em seguida não apaga mais a foto recém-escolhida',
          'Celular pequeno: com o palco preso no topo, a miniatura da logo na barra fixa some (a logo grande já está logo ali embaixo) e a barra devolve o espaço pros botões',
          'iPhone: o site agora pede ao navegador armazenamento persistente, pra reduzir o risco de o Safari apagar os dados de sites pouco usados. O aviso de “Backup pendente” continua sendo a garantia — exporte o JSON de vez em quando',
          'Identificador das fotos mais forte: cada foto passa a ser identificada pelo SHA-256 do conteúdo, no lugar do hash caseiro antigo (as fotos já salvas continuam abrindo normalmente)'
        ] },
        { v: '5.5', date: '6 de dezembro de 2026', items: [
          'Exportação de backup sem falsa sensação de segurança: ao exportar, o site agora confere se os dados locais foram gravados de verdade neste aparelho ANTES de desligar o aviso de “Backup pendente”. Se a gravação local falhar (armazenamento cheio ou bloqueado), a mensagem separa as duas coisas: o arquivo JSON baixou completo e seguro, MAS os dados deste aparelho continuam pendentes — e o aviso de backup pendente continua ligado até salvar de verdade',
          'Verificação de integridade com 10 testes (antes eram 8): entraram dois testes de falha forçada, com dados de teste isolados que nunca tocam seus projetos — um sabota a gravação no meio da importação e confere que os valores anteriores voltam (nada de estado misturado), e o outro sabota a limpeza das fotos e confere que a foto que sobra é detectada como órfã e removida pela varredura',
          'Correção de um erro interno que aparecia no console ao abrir a página (“refreshBgPickers is not defined”): os seletores de cor de fundo agora sincronizam desde a primeira carga, sem erro'
        ] },
        { v: '5.4', date: '6 de dezembro de 2026', items: [
          'Backup nunca mais perde a foto em silêncio: se alguma foto de flyer não for encontrada neste aparelho na hora de exportar, a exportação é INTERROMPIDA e o aviso diz exatamente qual foto, de qual artista/projeto/versão, faltou — nenhum arquivo incompleto é gerado. Antes, o backup saía aparentemente normal, mas sem a foto',
          'Importação sem fotos órfãs: as fotos do arquivo importado agora são preparadas só na memória e só são gravadas no aparelho DEPOIS que você confirma a importação. Cancelar não grava nada — nenhuma foto fica ocupando espaço sem pertencer a projeto nenhum',
          'Proteção conjunta dos dois armazenamentos: o site guarda textos e configurações num banco (localStorage) e as fotos em outro (IndexedDB), e agora os dois participam da mesma operação — se a importação gravar as fotos mas falhar ao trocar os dados (ou o contrário), o que já foi feito é desfeito na hora. Importação é tudo-ou-nada nos dois bancos',
          'Varredura de fotos órfãs: fotos que não pertencem mais a nenhum artista, projeto ou versão são removidas sozinhas — ao excluir um projeto, uma versão ou um artista, e toda vez que você abre Configurações',
          'Novo botão “Verificar integridade” (Configurações → Projetos e backup): testa na hora o banco de fotos, a exportação com foto, o bloqueio da exportação quando falta foto, a importação protegida, a consistência entre os dois bancos, a validade do backup atual e a varredura de órfãs — e mostra na tela o que passou e o que falhou, sem tocar nos seus dados',
          'Documentação dentro do site: em Configurações → Projetos e backup, o novo “Saiba mais: recuperação de dados e limites de armazenamento” explica como os dados são guardados, como recuperar tudo com o arquivo JSON e quais são os limites de espaço deste aparelho'
        ] },
        { v: '5.3', date: '6 de dezembro de 2026', items: [
          'Versão certa em todo backup: os arquivos JSON exportados agora gravam a versão atual do site (antes saíam com a versão antiga) — e o número vem de um lugar só, pra nunca mais ficar desatualizado',
          'Importação de backup protegida: o arquivo é conferido por inteiro ANTES de tocar em qualquer dado — artista sem nome, projeto incompleto, versão estranha ou arquivo de outro aplicativo são rejeitados sem alterar nada do que está salvo',
          'Importação em duas etapas com confirmação: um backup completo só substitui todos os artistas depois que você confirma na tela. E a troca só é dada como pronta quando TODAS as gravações conferem — se o armazenamento falhar no meio do caminho, o trabalho anterior fica intacto e o erro aparece na tela',
          'Menos risco de armazenamento cheio: a foto do flyer do artista atual não é mais gravada em duplicidade (ela já vive no estado principal) — sobra mais espaço pros projetos e versões. E quando o armazenamento do aparelho estiver quase cheio, um aviso claro aparece em Configurações → Projetos e backup',
          'Desfazer/Refazer mais firme: a foto do flyer entra no estado na mesma hora (sem depender do carregamento da imagem), então desfazer, refazer e recarregar a página mantêm exatamente o mesmo resultado em todas as etapas',
          'Foto do flyer guardada uma vez só: os bytes da foto agora vivem num banco interno do navegador (IndexedDB) e cada projeto, versão e artista guarda só uma referência curta — o armazenamento rende muito mais. Fotos salvas por versões antigas migram sozinhas ao abrir o site, e o backup em JSON continua levando a foto inteira pra abrir em outro aparelho',
          'Salvamento com debounce: ajustes em sequência não regravam mais todos os perfis a cada toque — a gravação espera você parar por um instante (e acontece na hora ao trocar de artista, abrir projeto ou sair da página). E as mensagens "Projeto salvo" e "Versão criada" agora só aparecem quando a gravação conferiu de verdade',
          'Prévia fixa mais leve no celular: o palco preso no topo agora ocupa no máximo 22% da altura da tela, usa a altura medida da barra do topo (sem número chutado), solta quando o teclado virtual abre (nunca cobre o campo que você está digitando) e desliga em telas baixas, como o celular deitado',
          'Configurações na barra inferior do celular: o novo botão "Ajustes" leva direto a projetos, versões, artistas e backup — antes era preciso rolar até as abas lá embaixo',
          'Vídeo em MP4 quando o navegador permite: no iPhone/Safari a gravação do loop agora sai em MP4, que abre na galeria e no Instagram. Onde o navegador não grava MP4 (Chrome/Android), o vídeo continua em WebM — é uma limitação do navegador, não do site',
          'Faxina: texto do cartão "Noite azul" reescrito, restos de CSS da época de vendas removidos, botões da barra inferior com a acessibilidade corrigida e um favicon de verdade (o monograma dourado) no lugar do ícone vazio'
        ] },
        { v: '5.2', date: '6 de dezembro de 2026', items: [
          'Prévia fixa no celular: o palco com a logo agora fica preso no topo da tela enquanto você rola os controles de edição embaixo — igual ao vídeo do YouTube, que fica no topo enquanto a gente lê os comentários. Dá pra editar e ver o projeto mudando ao vivo, sem precisar subir a página toda hora',
          'Vale pras duas logos (Vem aí e IM) nas áreas Editor de logo e Visual em loop — e a prévia continua atualizando a cada edição, como sempre',
          'Nas outras áreas (Materiais e Configurações) o palco rola junto com a página, pra não disputar espaço com a prévia do flyer. No computador, nada muda'
        ] },
        { v: '5.1', date: '6 de dezembro de 2026', items: [
          'Foto do flyer salva de verdade: a foto de fundo agora fica guardada junto do projeto e volta sozinha ao recarregar a página ou abrir o projeto. Foto grande demais mostra aviso na tela e pede pra selecionar de novo',
          'Dois shows no mesmo dia na agenda do mês: todos aparecem no calendário, cada um com a sua cidade — um show não apaga mais o outro',
          'QR Code embutido no próprio site: não depende mais de internet nem de CDN pra gerar — e se a geração falhar, o erro aparece na tela',
          'Erros ao salvar não somem mais em silêncio: qualquer falha ao salvar projeto, backup ou preferência mostra uma mensagem clara',
          'Lembrete de backup: um aviso “Backup pendente” aparece quando há alterações que ainda não foram exportadas em JSON',
          'Desfazer e Refazer agora valem pra TUDO: nome, fontes, cores, tamanhos, camadas das duas logos, flyer (com a foto) e animação — botões no Editor e Ctrl+Z / Ctrl+Shift+Z',
          'Versões dentro de cada projeto: crie versões nomeadas (Original, São João, Carnaval, Evento especial), veja qual está ativa e volte pra qualquer uma com um toque — sem duplicar o projeto',
          'Exportação com composição por formato: perfil, capa, story, post e A4 pintam o fundo no formato inteiro e dimensionam a logo pra cada proporção — nada de logo perdida no meio do A4'
        ] },
        { v: '5.0', date: '5 de dezembro de 2026', items: [
          'Vários artistas: crie, troque e remova perfis — cada artista com nome, sigla (monograma), cores, fontes, flyer, paleta e projetos próprios. O Ícaro Miranda é o primeiro perfil',
          'Projetos salvos: guarde várias logos/materiais por artista, com abrir, duplicar, renomear e excluir',
          'Backup em arquivo JSON: exporte tudo (ou um artista) e importe de volta — não perde o trabalho ao trocar de celular',
          'Tamanhos prontos de exportação: foto de perfil 1080×1080, capa 1920×1080, story 1080×1920, post 1080×1350 e A4',
          'Flyer com 3 modelos novos (Neon, Minimalista e Luxo), QR Code de verdade gerado do link e selo automático “Faltam X dias”',
          'Agenda visual do mês: imagem do calendário com os shows marcados, pronta pra baixar em PNG',
          'Paleta do artista com harmonias (monocromática, análoga e complementar) de um toque',
          'Efeitos de texto na logo: sombra, contorno e gradiente dourado',
          'Biblioteca de ícones (microfone, nota, estrela, coroa, raio, coração) como camada da logo — e mockups de telão, camiseta e cartaz',
          'Um único menu “Restaurar…”, botões duplicados eliminados, nomes padronizados (Ponto dourado, com Miranda), grade de ajuda e ajuste fino das camadas (botões de seta e teclado) e botão “Pular” no passo a passo'
        ] },
        { v: '4.1', date: '5 de dezembro de 2026', items: [
          'Abas do estúdio com a área atual bem destacada: dourado, com ✓ e anel — e o mesmo destaque na barra inferior do celular',
          'Fluxo de 5 passos vivo: o passo atual fica dourado e os passos já concluídos ganham um ✓ (fica salvo)',
          'Exportação com progresso na tela: barra subindo durante o PNG e o WebM, confirmação ao baixar e mensagem clara se algo falhar',
          'Desfazer e Refazer nas camadas das duas logos (botões no grupo Camadas e Ctrl+Z / Ctrl+Shift+Z no teclado)',
          'Novidades: a versão atual aparece em destaque no topo do painel',
          'Celular: espaço extra no fim da página pra barra inferior nunca cobrir botões — e a barra some enquanto você digita, com o teclado aberto'
        ] },
        { v: '4.0', date: '5 de dezembro de 2026', items: [
          'Estúdio com 4 áreas: Editor de logo, Visual em loop, Materiais e Configurações — e barra inferior no celular pra trocar de área',
          'Fluxo guiado no Editor: 1 Escolher a logo → 2 Cores e fontes → 3 Animação → 4 Material → 5 Exportar, com o botão Exportar projeto (PNG e WebM)',
          'Flyer corrigido: o dia da semana agora é calculado sozinho a partir da data escolhida — 06/12/2026 é domingo',
          'Agenda do flyer marcada como “Agenda de exemplo — troque pelas suas datas”, com os dias da semana calculados de cada data',
          'Editando uma camada, só os controles dela aparecem',
          'Textos de ajuda bem mais curtos e este rodapé de versão com o histórico de novidades'
        ] },
        { v: '3.0', date: '5 de dezembro de 2026', items: [
          'Flyer de show: 3 modelos (Palco escuro, Retrô/Paredão e Agenda), foto do artista de fundo, QR Code de ingressos e exportação em stories, feed, paisagem e A5/A4',
          'Variações novas: horizontal, vertical, símbolo “im” isolado, só o nome, marca d’água e versão agenda',
          'Página reorganizada em seções numeradas que abrem e fecham, com a barra fixa mostrando a logo enquanto você rola'
        ] },
        { v: '2.0', date: '5 de dezembro de 2026', items: [
          'Segunda logo: “IM — Vem com Miranda”, recriada da foto, editada uma de cada vez com a principal',
          'Camadas livres: mover, girar, aumentar e ocultar cada peça das duas logos',
          'Animações em loop (Pulso, Flutuar, Holofote, Neon, Mergulho e a Formação, com as letras surgindo do nada) e exportação do loop em vídeo WebM',
          'Visual em loop em tela cheia, com elementos de palco e a cena Loop Ícaro',
          'Cores livres com código hexadecimal, combinações prontas e fundos em gradiente — tudo salvo no aparelho'
        ] },
        { v: '1.0', date: '5 de dezembro de 2026', items: [
          'Primeira versão do Fazedor de Logo: a logo “Vem aí com Miranda” com nome e fontes editáveis',
          'Download em PNG (fundo escuro, claro e transparente) e variações, incluindo o selo redondo pra foto de perfil'
        ] }
      ];
      (function novidades() {
        var btn = document.getElementById('version-btn');
        var overlay = document.getElementById('news-overlay');
        var list = document.getElementById('news-list');
        if (btn) btn.textContent = 'v' + SITE_VERSION + ' — Fazedor de Logo · ver novidades';
        if (list) {
          CHANGELOG.forEach(function (entry, idx) {
            var item = document.createElement('div');
            item.className = 'news-item' + (idx === 0 ? ' current' : '');
            var head = document.createElement('div');
            head.className = 'news-ver';
            var strong = document.createElement('strong');
            strong.textContent = 'v' + entry.v;
            head.appendChild(strong);
            var date = document.createElement('span');
            date.textContent = entry.date;
            head.appendChild(date);
            if (idx === 0) {
              var now = document.createElement('span');
              now.className = 'news-now';
              now.textContent = 'Versão atual';
              head.appendChild(now);
            }
            item.appendChild(head);
            var ul = document.createElement('ul');
            entry.items.forEach(function (txt) {
              var li = document.createElement('li');
              li.textContent = txt;
              ul.appendChild(li);
            });
            item.appendChild(ul);
            list.appendChild(item);
          });
        }
        function openNews() { if (overlay) overlay.hidden = false; }
        function closeNews() { if (overlay) overlay.hidden = true; }
        if (btn) btn.addEventListener('click', openNews);
        var closeBtn = document.getElementById('news-close');
        if (closeBtn) closeBtn.addEventListener('click', closeNews);
        if (overlay) overlay.addEventListener('click', function (e) { if (e.target === overlay) closeNews(); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && overlay && !overlay.hidden) closeNews(); });
      })();
    
