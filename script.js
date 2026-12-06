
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
    // Menu do celular: botão com aria-expanded; Esc fecha e devolve o foco; clicar num link fecha.
    var barra = document.querySelector('.barra'), botao = barra.querySelector('.abre-menu');
    function menu(abrir) { barra.classList.toggle('aberta', abrir); botao.setAttribute('aria-expanded', abrir); }
    botao.addEventListener('click', function () { menu(botao.getAttribute('aria-expanded') !== 'true'); });
    barra.querySelector('.menu').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && barra.classList.contains('aberta')) { menu(false); botao.focus(); }
    });

    // Topo: vídeo da tábua de frios em loop (HTML já tem muted/autoplay/loop).
    // Com "reduzir movimento": tira o vídeo e fica só o poster parado.
    var v = document.querySelector('.topo-video');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      v.removeAttribute('autoplay'); v.removeAttribute('loop'); v.pause();
      v.preload = 'none'; v.removeAttribute('src'); v.load();
    } else {
      // fora da tela o vídeo pausa (economiza bateria no celular); autoplay barrado pelo navegador: tenta tocar de novo
      if (window.IntersectionObserver) new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
      }).observe(v);
    }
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
