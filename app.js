// Pousada Nativamar — 19/12/2026
(() => {
  const topo = document.getElementById('topo');
  const abrir = topo.querySelector('.topo__abrir');
  const menu = document.getElementById('menu');
  const abertura = document.getElementById('inicio');
  const whats = document.querySelector('.whats-fixo');

  // Topo sólido depois da abertura e botão fixo do WhatsApp no celular
  const aviso = document.getElementById('cookies');
  const aoRolar = () => {
    topo.classList.toggle('solido', scrollY > 40 || !abertura);
    if (whats) whats.classList.toggle('visivel', !!abertura && scrollY > abertura.offsetHeight - 120 && (!aviso || aviso.hidden));
  };
  addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  // Menu do celular
  const fecharMenu = () => {
    topo.classList.remove('aberto');
    abrir.setAttribute('aria-expanded', 'false');
    abrir.setAttribute('aria-label', 'Abrir menu');
  };
  abrir.addEventListener('click', () => {
    const aberto = topo.classList.toggle('aberto');
    abrir.setAttribute('aria-expanded', String(aberto));
    abrir.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) fecharMenu(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && topo.classList.contains('aberto')) { fecharMenu(); abrir.focus(); } });

  // Galeria: setas no desktop
  const trilho = document.getElementById('trilho');
  if (trilho) {
  document.querySelectorAll('[data-trilho]').forEach(b => b.addEventListener('click', () => {
    const passo = trilho.querySelector('li').getBoundingClientRect().width + 20;
    trilho.scrollBy({ left: passo * Number(b.dataset.trilho) * 2, behavior: 'smooth' });
  }));

  // Foto ampliada
  const caixa = document.getElementById('ampliar');
  const itens = [...trilho.querySelectorAll('.trilho__item')];
  const foto = caixa.querySelector('img');
  let atual = 0;
  const mostrar = i => {
    atual = (i + itens.length) % itens.length;
    const mini = itens[atual].querySelector('img');
    foto.src = itens[atual].dataset.grande;
    foto.alt = mini.alt;
    foto.style.animation = 'none'; foto.offsetWidth; foto.style.animation = '';
  };
  itens.forEach((b, i) => b.addEventListener('click', () => { mostrar(i); caixa.showModal(); }));
  caixa.querySelector('.ampliar__fechar').addEventListener('click', () => caixa.close());
  caixa.querySelector('.ampliar__ant').addEventListener('click', () => mostrar(atual - 1));
  caixa.querySelector('.ampliar__prox').addEventListener('click', () => mostrar(atual + 1));
  caixa.addEventListener('click', e => { if (e.target === caixa) caixa.close(); });
  caixa.addEventListener('close', () => itens[atual].focus());
  caixa.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') mostrar(atual - 1);
    if (e.key === 'ArrowRight') mostrar(atual + 1);
  });
  let toqueX = null;
  caixa.addEventListener('touchstart', e => { toqueX = e.touches[0].clientX; }, { passive: true });
  caixa.addEventListener('touchend', e => {
    if (toqueX === null) return;
    const d = e.changedTouches[0].clientX - toqueX;
    if (Math.abs(d) > 50) mostrar(atual + (d < 0 ? 1 : -1));
    toqueX = null;
  });
  }

  // Cliques no WhatsApp para o Google Tag Manager
  window.dataLayer = window.dataLayer || [];
  document.querySelectorAll('[data-evento]').forEach(a => a.addEventListener('click', () => {
    window.dataLayer.push({ event: 'clique_whatsapp', local: a.dataset.evento });
  }));

  // Cookies: o Clarity só carrega para quem não recusou
  const escolha = localStorage.getItem('cookie-consent');
  const carregarClarity = () => {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'xgy5ry6mj7');
  };
  if (escolha === 'accepted') addEventListener('load', () => setTimeout(carregarClarity, 1500));
  if (!aviso) return;
  if (!escolha) {
    setTimeout(() => { aviso.hidden = false; }, 1800);
  }
  aviso.addEventListener('click', e => {
    const b = e.target.closest('[data-cookies]');
    if (!b) return;
    const aceito = b.dataset.cookies === 'aceito';
    localStorage.setItem('cookie-consent', aceito ? 'accepted' : 'declined');
    aviso.hidden = true;
    if (aceito) carregarClarity();
    aoRolar();
  });
})();

// Transições por rolagem também em navegadores sem animation-timeline (ex.: Safari antigo no iPhone)
(() => {
  if (CSS.supports('animation-timeline: view()') || matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('sem-rolagem');
  const io = new IntersectionObserver(itens => itens.forEach(i => {
    if (i.isIntersecting) { i.target.classList.add('visto'); io.unobserve(i.target); }
  }), { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.cabeca h2, .cabeca p, .fatos__lista li, .ambiente__foto, .ambiente__texto, .trilho__item, .lugar__texto, .lugar__mapa, .reserva__caixa, .duvidas details').forEach((el, n) => {
    el.classList.add('revela');
    el.style.transitionDelay = (n % 4) * 70 + 'ms';
    io.observe(el);
  });
})();
