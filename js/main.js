(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const WA = '5519971582709';
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- nav ---------- */
  const nav = $('.nav'), menu = $('#menu'), abre = $('.abre-menu');
  const onScroll = () => nav.classList.toggle('rolou', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  abre.addEventListener('click', () => { const a = abre.getAttribute('aria-expanded') !== 'true'; abre.setAttribute('aria-expanded', a); menu.classList.toggle('aberto', a); });
  $$('a', menu).forEach(a => a.addEventListener('click', () => { abre.setAttribute('aria-expanded', 'false'); menu.classList.remove('aberto'); }));

  /* ---------- hero: a porta pivotante escondida no ripado ---------- */
  const parede = $('.parede'), porta = $('.porta'), amb = $('.amb'), led = $('.led'), leg = $('.legenda');
  const AMBS = window.AMB || [];
  const largo = () => innerWidth >= 900;
  AMBS.forEach((a, i) => { const im = new Image(); im.src = `img/hero/${a.id}${largo() ? '-l' : ''}.webp`; im.alt = ''; im.decoding = 'async'; if (i === 0) im.className = 'ativa'; amb.appendChild(im); });
  const imgs = $$('img', amb);

  function medir() {
    const W = parede.clientWidth, H = parede.clientHeight;
    const L = largo(), k = L ? 4 / 3 : 1.5;
    imgs.forEach((im, i) => { const src = `img/hero/${AMBS[i].id}${L ? '-l' : ''}.webp`; if (!im.src.endsWith(src)) im.src = src; });
    let dh = Math.round(H * .9), dw = dh / k;
    const max = W * (W < 640 ? .64 : .52);
    if (dw > max) { dw = max; dh = Math.round(dw * k); }
    const N = L ? 9 : 7, rip = dw / N;
    dw = Math.round(rip * N);
    const dl = Math.round(W / 2 - dw / 2), dt = H - dh;
    const ox = dl % rip;
    const st = parede.style;
    st.setProperty('--rip', rip + 'px'); st.setProperty('--dw', dw + 'px'); st.setProperty('--dh', dh + 'px');
    st.setProperty('--dl', dl + 'px'); st.setProperty('--dt', dt + 'px'); st.setProperty('--ox', ox + 'px'); st.setProperty('--ph', H + 'px');
  }
  medir();
  let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(medir, 80); });

  const ANG = -80;
  const abrir = () => { porta.style.transition = 'transform 1.7s cubic-bezier(.62,0,.22,1)'; porta.style.transform = `rotateY(${ANG}deg)`; parede.classList.add('aberta'); };
  const fechar = () => { porta.style.transition = 'transform 1.15s cubic-bezier(.55,0,.35,1)'; porta.style.transform = 'rotateY(0deg)'; parede.classList.remove('aberta'); };
  const legenda = i => { const a = AMBS[i]; if (!a) return; leg.innerHTML = `<b>${a.n}</b><span>${a.d}</span>`; };

  let atual = 0, timer = null, rodando = false, visivel = true;
  const espera = ms => new Promise(r => { timer = setTimeout(r, ms); });
  async function ciclo() {
    if (rodando) return; rodando = true;
    while (visivel && !document.hidden) {
      await espera(4200); if (!visivel || document.hidden) break;
      fechar(); leg.classList.add('troca');
      await espera(1250);
      imgs[atual].classList.remove('ativa'); atual = (atual + 1) % imgs.length; imgs[atual].classList.add('ativa');
      legenda(atual); leg.classList.remove('troca');
      await espera(380); abrir();
      await espera(1700);
    }
    rodando = false;
  }
  if (calmo) { porta.style.transform = `rotateY(${ANG}deg)`; parede.classList.add('aberta'); led.classList.add('on'); led.style.transform = 'scaleX(1)'; }
  else {
    setTimeout(() => led.classList.add('on'), 150);
    setTimeout(abrir, 450);
    setTimeout(ciclo, 2150);
    new IntersectionObserver(es => { visivel = es[0].isIntersecting; if (visivel) ciclo(); }).observe(parede);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) ciclo(); });
  }

  /* ---------- projetos ---------- */
  const OB = window.OBRAS || [], grade = $('#grade'), mais = $('#mais');
  let filtro = 'todos', mostrar = 24, lista = [];
  function render() {
    lista = OB.filter(o => filtro === 'todos' || o.c === filtro);
    const vis = lista.slice(0, mostrar);
    grade.innerHTML = vis.map((o, i) => `<li style="animation-delay:${Math.min(i, 12) * 35}ms"><button data-i="${i}" aria-label="Ampliar: ${o.t}"><span class="mold"><img src="img/p/${o.id}.webp" alt="${o.t}" width="720" height="900"></span><span class="t">${o.t}</span></button></li>`).join('');
    mais.hidden = lista.length <= mostrar;
  }
  const setFiltro = f => {
    filtro = f; mostrar = 24;
    $$('.filtros button').forEach(b => { const on = b.dataset.f === f; b.classList.toggle('ativo', on); b.setAttribute('aria-pressed', on); });
    render();
  };
  $$('.filtros button').forEach(b => b.addEventListener('click', () => setFiltro(b.dataset.f)));
  mais.addEventListener('click', () => { mostrar += 16; render(); });
  $$('[data-ir]').forEach(a => a.addEventListener('click', () => setFiltro(a.dataset.ir)));
  render();

  /* ---------- lightbox ---------- */
  const lb = $('#lb'), lbImg = $('#lb-img'), lbT = $('#lb-t');
  let li = 0, ultimoFoco = null;
  function abreLb(i) {
    li = (i + lista.length) % lista.length; const o = lista[li];
    lbImg.src = `img/p/${o.id}-g.webp`; lbImg.alt = o.t; lbT.textContent = o.t;
    if (lb.hidden) { ultimoFoco = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; $('.lb-x').focus(); }
  }
  const fechaLb = () => { lb.hidden = true; document.body.style.overflow = ''; ultimoFoco && ultimoFoco.focus(); };
  grade.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) abreLb(+b.dataset.i); });
  $('.lb-x').addEventListener('click', fechaLb);
  $('.lb-ant').addEventListener('click', () => abreLb(li - 1));
  $('.lb-prox').addEventListener('click', () => abreLb(li + 1));
  lb.addEventListener('click', e => { if (e.target === lb) fechaLb(); });
  addEventListener('keydown', e => { if (lb.hidden) return; if (e.key === 'Escape') fechaLb(); if (e.key === 'ArrowLeft') abreLb(li - 1); if (e.key === 'ArrowRight') abreLb(li + 1); });
  let tx = 0; lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - tx; if (Math.abs(d) > 50) abreLb(li + (d < 0 ? 1 : -1)); });

  const form = $('#form');
  const AMB_CHIP = { cozinha: 'Cozinha', sala: 'Sala / painel de TV', quarto: 'Quarto', gourmet: 'Área gourmet / bar', comercial: 'Loja / clínica / escritório' };
  $('#lb-quero').addEventListener('click', () => {
    const o = lista[li]; fechaLb();
    const ch = $(`input[name=amb][value="${AMB_CHIP[o.c]}"]`, form); if (ch) ch.checked = true;
    const ta = form.ideia; const linha = `Quero algo como o projeto "${o.t}" do site.`;
    if (!ta.value.includes(linha)) ta.value = (linha + (ta.value ? '\n' + ta.value : ''));
    $('#form').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => form.nome.focus({ preventScroll: true }), 700);
  });

  /* ---------- pedido de orçamento → WhatsApp ---------- */
  const erro = $('.erro', form), aviso = $('.aviso', form);
  form.nome.addEventListener('input', () => { erro.hidden = true; });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nome = form.nome.value.trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    const ambs = $$('input[name=amb]:checked', form).map(i => i.value);
    const v = n => (form.querySelector(`[name=${n}]:checked`) || {}).value || '';
    const L = [`Olá, Lux Design! Sou *${nome}* e quero um orçamento.`];
    if (ambs.length) L.push(`*Ambientes:* ${ambs.join(', ')}`);
    if (v('imovel')) L.push(`*Imóvel:* ${v('imovel')}`);
    if (v('cidade')) L.push(`*Cidade:* ${v('cidade')}`);
    if (form.arq.value) L.push(`*Projeto de arquiteto:* ${form.arq.value}`);
    if (form.prazo.value) L.push(`*Prazo:* ${form.prazo.value}`);
    if (form.ideia.value.trim()) L.push(`*Ideia:* ${form.ideia.value.trim()}`);
    L.push('(pedido enviado pelo site)');
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(L.join('\n'))}`, '_blank', 'noopener');
    aviso.textContent = 'Abrimos o WhatsApp com a sua mensagem. É só enviar.'; aviso.hidden = false;
  });

  /* ---------- entrada ao rolar ---------- */
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('vis'); io.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rev').forEach(el => io.observe(el));
})();
