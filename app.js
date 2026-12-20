// Pousada Nativamar — 19/12/2026
(() => {
  const topo = document.getElementById('topo');
  const abrir = topo.querySelector('.topo__abrir');
  const menu = document.getElementById('menu');
  const abertura = document.getElementById('inicio');
  const whats = document.querySelector('.whats-fixo');

  // Topo sólido depois da abertura e botão fixo do WhatsApp no celular
  const aviso = document.getElementById('cookies');
  const reserva = document.getElementById('reserva');
  // some enquanto a pessoa monta o pedido, para não cobrir os campos
  const naReserva = () => { if (!reserva) return false; const r = reserva.getBoundingClientRect(); return r.top < innerHeight * .75 && r.bottom > innerHeight * .4; };
  const aoRolar = () => {
    topo.classList.toggle('solido', scrollY > 40 || !abertura);
    if (whats) whats.classList.toggle('visivel', !!abertura && scrollY > abertura.offsetHeight - 120 && !naReserva() && (!aviso || aviso.hidden));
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
  document.querySelectorAll('.cabeca h2, .cabeca p, .fatos__lista li, .trilho__item, .lugar__texto, .lugar__mapa, .reserva__caixa, .duvidas details').forEach((el, n) => {
    el.classList.add('revela');
    el.style.transitionDelay = (n % 4) * 70 + 'ms';
    io.observe(el);
  });
})();

// Filmes feitos da própria foto: entram por cima dela, só depois que a página abriu
(() => {
  const rede = navigator.connection;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || (rede && rede.saveData)) return;
  const ver = new IntersectionObserver(l => l.forEach(({ target: img, isIntersecting }) => {
    let v = img.nextElementSibling;
    if (!v && isIntersecting) {
      v = document.createElement('video');
      Object.assign(v, { muted: true, loop: true, playsInline: true, src: img.dataset.viva, className: 'viva' });
      v.setAttribute('aria-hidden', 'true');
      v.tabIndex = -1;
      v.disablePictureInPicture = true;
      v.addEventListener('playing', () => v.classList.add('tocando'), { once: true });
      img.after(v);
    }
    if (v) isIntersecting ? v.play().catch(() => {}) : v.pause();
  }), { rootMargin: '80px' });
  const ligar = () => document.querySelectorAll('[data-viva]').forEach(i => {
    if (innerWidth >= Number(i.dataset.vivaMin || 0)) ver.observe(i);
  });
  document.readyState === 'complete' ? ligar() : addEventListener('load', () => setTimeout(ligar, 300));
})();

// Um dia na pousada: a rolagem leva o sol pelo céu
(() => {
  const dia = document.querySelector('.dia');
  if (!dia) return;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const momentos = [...dia.querySelectorAll('.momento')];
  const horas = dia.querySelector('.dia__horas');
  const botoes = [...horas.children];
  const sol = dia.querySelector('.dia__sol'), lua = dia.querySelector('.dia__lua'), palco = dia.querySelector('.dia__palco');
  const n = momentos.length;
  let vivo = false, passo = -1, marcado = false;
  const astro = (el, t) => {
    const x = palco.clientWidth * (.06 + .88 * t), y = palco.clientHeight * (.86 - .72 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))));
    el.style.transform = `translate(${x}px, ${y}px)`;
  };
  const andar = () => {
    marcado = false;
    if (!vivo) return;
    const r = dia.getBoundingClientRect();
    // o aviso de cookies espera a pessoa sair daqui, para não cobrir os botões do dia
    document.getElementById('cookies')?.classList.toggle('espera', r.top < innerHeight * .4 && r.bottom > innerHeight * .9);
    if (r.bottom < -200 || r.top > innerHeight + 200) return;
    const p = Math.min(1, Math.max(0, -r.top / (r.height - palco.offsetHeight)));
    astro(sol, .1 + p / .62 * .9);
    const sobe = Math.min(1, Math.max(0, (p - .56) / .26));
    lua.style.transform = `translate(${palco.clientWidth * (.98 - .07 * sobe)}px, ${palco.clientHeight * (1.15 - .93 * Math.sin(sobe * Math.PI / 2))}px)`;
    const novo = Math.min(n - 1, Math.floor(p * n));
    if (novo === passo) return;
    passo = novo;
    dia.dataset.passo = passo;
    momentos.forEach((m, i) => m.classList.toggle('agora', i === passo));
    botoes.forEach((b, i) => i === passo ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  };
  const pedir = () => { if (!marcado) { marcado = true; requestAnimationFrame(andar); } };
  const ajustar = () => {
    const pode = !calmo.matches && innerHeight >= 600;
    if (pode !== vivo) {
      vivo = pode; passo = -1;
      dia.classList.toggle('vivo', vivo);
      horas.hidden = !vivo;
      if (!vivo) dia.dataset.passo = 0;
    }
    andar();
  };
  botoes.forEach((b, i) => b.addEventListener('click', () => {
    const topo = dia.getBoundingClientRect().top + scrollY;
    scrollTo({ top: topo + (dia.offsetHeight - palco.offsetHeight) * (i + .5) / n, behavior: 'smooth' });
  }));
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', ajustar, { passive: true });
  calmo.addEventListener('change', ajustar);
  ajustar();
})();

// Cartão-postal: escreve o recado e deixa pronto no WhatsApp. Nada é guardado nem enviado pelo site.
(() => {
  const f = document.getElementById('postal');
  if (!f) return;
  const recado = document.getElementById('recado'), enviar = document.getElementById('enviar'), cartao = f.querySelector('.postal__cartao');
  const { chegada, saida } = f.elements;
  const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const depois = (s, k) => { const d = new Date(s + 'T12:00'); d.setDate(d.getDate() + k); return iso(d); };
  const dito = s => new Date(s + 'T12:00').toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
  const conta = nome => Number(f.querySelector(`[data-conta="${nome}"]`).textContent);
  chegada.min = iso(new Date());
  saida.min = depois(chegada.min, 1);
  const escrever = () => {
    if (chegada.value) {
      saida.min = depois(chegada.value, 1);
      if (saida.value && saida.value <= chegada.value) saida.value = saida.min;
    }
    const a = conta('adultos'), c = conta('criancas');
    const gente = `${a} ${a > 1 ? 'adultos' : 'adulto'}${c ? ` e ${c} ${c > 1 ? 'crianças' : 'criança'}` : ''}`;
    let quando = 'Ainda estou escolhendo as datas';
    if (chegada.value && saida.value) {
      const noites = Math.round((new Date(saida.value) - new Date(chegada.value)) / 864e5);
      quando = `Quero ir de ${dito(chegada.value)} a ${dito(saida.value)} (${noites} ${noites > 1 ? 'noites' : 'noite'})`;
    } else if (chegada.value) quando = `Quero chegar em ${dito(chegada.value)}`;
    const quero = [...f.querySelectorAll('.postal__quero input:checked')].map(i => i.value);
    const lista = quero.length > 1 ? quero.slice(0, -1).join(', ') + ' e ' + quero.at(-1) : quero[0];
    const texto = `Olá, Nativamar! ${quando}. Seremos ${gente}.${lista ? ` Quero saber sobre ${lista}.` : ''} Tem vaga?`.replace('Seremos 1 adulto.', 'Será 1 adulto.');
    recado.textContent = texto;
    enviar.href = 'https://wa.me/5541985121201?text=' + encodeURIComponent(texto);
    f.querySelectorAll('.conta').forEach(g => {
      const o = g.querySelector('output'), [menos, mais] = g.querySelectorAll('button');
      menos.disabled = Number(o.textContent) <= Number(o.dataset.min);
      mais.disabled = Number(o.textContent) >= Number(o.dataset.max);
    });
    cartao.classList.toggle('escreve');
  };
  f.addEventListener('click', e => {
    const b = e.target.closest('[data-soma]');
    if (!b) return;
    const o = b.parentElement.querySelector('output');
    o.textContent = Math.min(o.dataset.max, Math.max(o.dataset.min, Number(o.textContent) + Number(b.dataset.soma)));
    escrever();
  });
  f.addEventListener('change', escrever);
  f.addEventListener('submit', e => e.preventDefault());
  f.hidden = false;
  escrever();
})();
