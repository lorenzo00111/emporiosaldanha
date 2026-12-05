
  // Aparecimento ao rolar: só liga se o navegador suporta e o usuário não pediu menos movimento.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js-revela');
    var io = new IntersectionObserver(function (itens) {
      itens.forEach(function (i) {
        if (i.isIntersecting) { i.target.classList.add('visivel'); io.unobserve(i.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.revela').forEach(function (el) { io.observe(el); });
  }

  (function () {
    var d = document.documentElement;

    // Menu do celular: botão com aria-expanded; Esc fecha e devolve o foco; clicar num link fecha.
    var barra = document.querySelector('.barra'), botao = barra.querySelector('.abre-menu');
    function menu(abrir) { barra.classList.toggle('aberta', abrir); botao.setAttribute('aria-expanded', abrir); }
    botao.addEventListener('click', function () { menu(botao.getAttribute('aria-expanded') !== 'true'); });
    barra.querySelector('.menu').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && barra.classList.contains('aberta')) { menu(false); botao.focus(); }
    });

    // Topo com o vídeo da garrafa (IA). Fora da intro o vídeo não roda: fica parado no último quadro, como imagem.
    // Intro (1x por aba): a cada quadro o JS lê video.currentTime e põe .ver em cada parte no seu tempo; no fim tira .intro.
    var v = document.querySelector('.topo-video'), pular = document.querySelector('.pular'), rodando = false;

    // Rótulo que gira (só com a garrafa parada). AJUSTE AQUI: bordas do rótulo em fração do quadro 1344x768 do vídeo.
    // Abra a página com ?ajuste para ver o contorno e mover com as setas (Shift: borda direita/de baixo).
    var ROTULO = { esq: .733, dir: .866, topo: .44, base: .75 };
    var rc = document.querySelector('.rotulo'), rctx = rc.getContext('2d'), topo = v.parentNode;
    var R = 180, TW = Math.round(2 * Math.PI * R), TH = 480; // textura = a volta inteira do rótulo; 1 radiano = R px
    var tex = document.createElement('canvas'), giro = 0, ligado = false, visivel = true;
    var mexe = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    tex.width = TW; tex.height = TH;
    (function (c) {
      var F = TW / 2; // frente no meio da textura; o contrarrótulo fica nas costas (x = 0 = TW)
      c.lineCap = 'round';
      // filetes duplos em cima e embaixo, losangos e moldura dupla
      c.fillStyle = '#7d1f2c';
      c.fillRect(F - 150, 34, 300, 6); c.fillRect(F - 150, 46, 300, 1.5);
      c.fillRect(F - 150, 440, 300, 6); c.fillRect(F - 150, 432.5, 300, 1.5);
      c.fillRect(F - 44, 372, 88, 1.5);
      [62, 419].forEach(function (y) { c.save(); c.translate(F, y); c.rotate(Math.PI / 4); c.fillRect(-4, -4, 8, 8); c.restore(); });
      c.strokeStyle = '#6b4a33'; c.lineWidth = 2; c.strokeRect(F - 126, 76, 252, 330);
      c.lineWidth = .8; c.strokeRect(F - 119, 83, 238, 316);
      // folha de parreira, cabinho e gavinha
      c.fillStyle = '#6f6a3a';
      c.beginPath(); c.moveTo(F + 5, 150); c.quadraticCurveTo(F - 25, 112, F - 78, 128); c.quadraticCurveTo(F - 34, 168, F + 5, 150); c.fill();
      c.strokeStyle = '#3f3b1e'; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(F + 2, 149); c.quadraticCurveTo(F - 34, 134, F - 72, 129); c.stroke();
      c.strokeStyle = '#5a3d28'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(F, 180); c.quadraticCurveTo(F + 2, 150, F + 14, 128); c.stroke();
      c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(F + 9, 142); c.bezierCurveTo(F + 34, 138, F + 42, 112, F + 28, 108); c.arc(F + 30, 116, 6, -1.8, 2.5); c.stroke();
      // cacho: fileiras de bagos com brilho
      function bagos(cx, cy, r, linhas) {
        c.strokeStyle = '#4a0f19'; c.lineWidth = r / 10;
        linhas.forEach(function (n, k) {
          for (var j = 0; j < n; j++) {
            var x = cx + (j - (n - 1) / 2) * r * 1.93, y = cy + k * r * 1.67;
            c.fillStyle = '#7d1f2c'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
            c.fillStyle = 'rgba(255, 244, 228, .6)'; c.beginPath(); c.arc(x - r / 3, y - r / 2.5, r / 4.3, 0, 7); c.fill();
          }
        });
      }
      bagos(F, 192, 15, [4, 5, 4, 3, 2, 1]);
      // contrarrótulo: moldura simples e cacho pequeno, desenhado nas duas pontas para fechar a volta
      [0, TW].forEach(function (x) {
        c.strokeStyle = '#6b4a33'; c.lineWidth = 1.2; c.strokeRect(x - 62, 150, 124, 180);
        c.fillStyle = '#7d1f2c'; c.fillRect(x - 40, 300, 80, 1.2);
        bagos(x, 212, 8, [3, 2, 1]);
      });
    })(tex.getContext('2d'));
    function pinta() {
      // cada coluna do canvas mostra a fatia da textura que cai ali num cilindro: ângulo = asin(x)
      var n = rc.width, k = 2 * R / n;
      rctx.clearRect(0, 0, n, rc.height);
      for (var i = 0; i < n; i++) {
        var x = (i + .5) / n * 2 - 1, u = ((Math.asin(x) * R + giro) % TW + TW) % TW;
        rctx.drawImage(tex, u, 0, Math.min(k / Math.sqrt(1 - x * x), TW - u), TH, i, 0, 1, rc.height);
      }
    }
    function posiciona() {
      if (!ligado) return;
      var rv = v.getBoundingClientRect(), rt = topo.getBoundingClientRect(), nw = v.videoWidth || 1344, nh = v.videoHeight || 768;
      var s = Math.max(rv.width / nw, rv.height / nh); // object-fit: cover (no computador a caixa já tem a proporção do quadro)
      // shortcut: object-position lido só em porcentagem, como está no CSS; trocar por palavras-chave exige converter aqui
      var op = getComputedStyle(v).objectPosition.split(' ').map(parseFloat);
      var x0 = rv.left - rt.left + (rv.width - nw * s) * op[0] / 100, y0 = rv.top - rt.top + (rv.height - nh * s) * op[1] / 100;
      var w = (ROTULO.dir - ROTULO.esq) * nw * s, h = (ROTULO.base - ROTULO.topo) * nh * s, dpr = Math.min(window.devicePixelRatio || 1, 2);
      rc.style.left = x0 + ROTULO.esq * nw * s + 'px'; rc.style.top = y0 + ROTULO.topo * nh * s + 'px';
      rc.style.width = w + 'px'; rc.style.height = h + 'px';
      rc.width = Math.round(w * dpr); rc.height = Math.round(h * dpr);
      pinta();
    }
    function liga() {
      if (ligado) return;
      ligado = true;
      giro = mexe ? 120 : TW / 2; // girando: o desenho entra pela direita, vindo das costas; sem movimento: parado de frente
      posiciona();
      rc.classList.add('on');
      var t0;
      if (mexe) requestAnimationFrame(function gira(t) {
        t0 = t0 || t;
        giro = 120 + (t - t0) * TW / 20000; // uma volta a cada 20 s
        if (visivel) pinta();
        requestAnimationFrame(gira);
      });
    }
    if (window.ResizeObserver) { var ro = new ResizeObserver(posiciona); ro.observe(v); ro.observe(topo); }
    else window.addEventListener('resize', posiciona);
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }).observe(topo);
    if (/[?&]ajuste\b/.test(location.search)) {
      d.classList.add('ajuste');
      var painel = document.body.appendChild(document.createElement('pre'));
      painel.className = 'ajuste-painel';
      var mostra = function () {
        painel.textContent = 'Setas: mover · Shift+setas: borda direita/de baixo\nvar ROTULO = { ' +
          ['esq', 'dir', 'topo', 'base'].map(function (c) { return c + ': ' + ROTULO[c].toFixed(3); }).join(', ') + ' };';
      };
      mostra();
      document.addEventListener('keydown', function (e) {
        var p = { ArrowLeft: -.002, ArrowRight: .002, ArrowUp: -.002, ArrowDown: .002 }[e.key];
        if (!p) return;
        e.preventDefault();
        var eixo = /Left|Right/.test(e.key) ? ['esq', 'dir'] : ['topo', 'base'];
        if (!e.shiftKey) ROTULO[eixo[0]] += p;
        ROTULO[eixo[1]] += p;
        mostra(); posiciona();
      });
    }

    function ultimoQuadro() {
      v.pause(); // pausar antes de o autoplay começar também cancela o autoplay
      if (v.ended) return liga();
      v.addEventListener('seeked', liga, { once: true }); // rótulo só entra com a garrafa parada no último quadro
      function vai() { v.currentTime = Math.max(0, v.duration - .05); }
      if (v.readyState) vai(); else v.addEventListener('loadedmetadata', vai, { once: true });
    }
    if (!d.classList.contains('intro')) {
      v.style.opacity = 0; // esconde o 1º quadro (fundo vazio) até o último quadro estar pronto
      v.addEventListener('seeked', function () { v.style.opacity = ''; }, { once: true });
      ultimoQuadro();
      return;
    }
    try { sessionStorage.setItem('introVideoSaldanha', '1'); } catch (e) {}
    rodando = true;
    function fim() {
      if (!rodando) return;
      rodando = false;
      d.classList.remove('intro', 'trava');
      pular.hidden = true;
      ultimoQuadro();
    }
    // [segundo do vídeo, o que aparece] depois que a garrafa para (~6 s)
    var passos = [[5.8, '.aviso, .barra'], [6.6, 'main > :not(.topo), footer, .whats']];
    // [segundo, borda esquerda da garrafa em fração da largura do quadro], medido no vídeo quadro a quadro
    var trilha = [[0, -.07], [.25, -.01], [.5, .023], [1, .04], [1.25, .067], [1.5, .115], [1.75, .16], [2, .258], [2.25, .303], [2.5, .344], [2.75, .386], [3.25, .433], [3.5, .475], [3.75, .511], [4, .585], [4.25, .615], [4.5, .642], [5, .663], [5.25, .683], [5.5, .701], [5.75, .71], [6, .725]];
    function borda(t) {
      for (var i = 1; i < trilha.length; i++) {
        if (t < trilha[i][0]) { var a = trilha[i - 1], b = trilha[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
      }
      return trilha[trilha.length - 1][1];
    }
    var grade = document.querySelector('.topo-grade');
    v.defaultPlaybackRate = v.playbackRate = .75; // garrafa passa devagar (o default evita o Chrome voltar para 1x ao carregar)
    (function quadro() {
      if (!rodando) return;
      while (passos.length && v.currentTime >= passos[0][0]) {
        document.querySelectorAll(passos.shift()[1]).forEach(function (el) { el.classList.add('ver'); });
      }
      var f = borda(v.currentTime), rv = v.getBoundingClientRect(), rg = grade.getBoundingClientRect(), x;
      if (rv.bottom <= rg.top + 1) x = rg.width * f / .725; // celular: vídeo em cima, o texto embaixo é varrido no mesmo ritmo
      else x = rv.left + rv.width * f - rg.left; // tela deitada: a revelação segue a garrafa na tela
      grade.style.setProperty('--x', x + 'px');
      requestAnimationFrame(quadro);
    })();
    v.addEventListener('ended', fim);
    v.addEventListener('error', fim);
    var tocando = v.play();
    if (tocando) tocando.catch(fim);
    setTimeout(function () { if (!v.currentTime) fim(); }, 2500); // vídeo não carregou: direto ao estado final
    setTimeout(fim, 14000); // vídeo travou no meio (8 s a 0,75x = ~10,7 s)
    pular.hidden = false;
    pular.addEventListener('click', fim);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fim(); });
  })();

  // O diferencial: --p vai de 0 a 1 enquanto a seção fica presa na tela.
  (function () {
    var s = document.querySelector('.diferencial');
    if (!s || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var palco = s.firstElementChild, antes = s.querySelector('.dif-antes'), svg = s.querySelector('.dif-linhas');
    var prato = s.querySelector('.dif-prato'), itens = s.querySelectorAll('.dif-itens li'), NS = 'http://www.w3.org/2000/svg';
    // solta a frase em letras, cada uma com seu atraso (--k) e giro (--r)
    var txt = antes.textContent, n = txt.length;
    antes.textContent = '';
    txt.split('').forEach(function (ch, i) {
      var l = document.createElement('span');
      l.className = 'letra'; l.textContent = ch;
      l.style.setProperty('--k', (i / (n - 1)).toFixed(3));
      l.style.setProperty('--r', ((i * 37) % 50) - 25); // giro fixo, sem sorteio: igual a cada visita
      antes.appendChild(l);
    });
    // linhas de cada destaque até o prato, medidas no estado final (--p = 1)
    function linhas() {
      var p = s.style.getPropertyValue('--p');
      s.style.setProperty('--p', 1);
      var rp = palco.getBoundingClientRect(), rr = prato.getBoundingClientRect();
      var cx = rr.left + rr.width / 2 - rp.left, cy = rr.top + rr.height / 2 - rp.top, raio = rr.width / 2 + 10;
      var g = document.createElementNS(NS, 'g');
      itens.forEach(function (li, i) {
        var r = li.getBoundingClientRect(), x = r.left + r.width / 2 - rp.left, y = r.top + r.height / 2 - rp.top;
        var dx = cx - x, dy = cy - y, d = Math.hypot(dx, dy) || 1, x2 = cx - dx / d * raio, y2 = cy - dy / d * raio;
        var ln = document.createElementNS(NS, 'line'), pt = document.createElementNS(NS, 'circle');
        ln.setAttribute('x1', x); ln.setAttribute('y1', y); ln.setAttribute('x2', x2); ln.setAttribute('y2', y2);
        ln.style.opacity = 'clamp(0, calc((var(--p) - ' + (.5 + i * .08) + ') * 7), 1)';
        pt.setAttribute('cx', x2); pt.setAttribute('cy', y2); pt.setAttribute('r', 3);
        pt.style.opacity = ln.style.opacity;
        g.appendChild(ln); g.appendChild(pt);
      });
      svg.replaceChildren(g);
      s.style.setProperty('--p', p);
    }
    function rola() {
      var total = s.offsetHeight - palco.offsetHeight;
      var p = Math.min(1, Math.max(0, -s.getBoundingClientRect().top / (total * .85)));
      s.style.setProperty('--p', p.toFixed(3));
    }
    addEventListener('scroll', rola, { passive: true });
    addEventListener('resize', function () { linhas(); rola(); });
    if (prato.complete) linhas(); else prato.addEventListener('load', linhas);
    rola();
  })();
