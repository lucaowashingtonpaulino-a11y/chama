// Barra de abas estilo iPhone (Liquid Glass), portada para JS puro do componente React
// "liquid-glass-tab-bar": a gota segue a aba com física de mola, cresce ao tocar, pode ser
// arrastada entre as abas (com elástico nas pontas) e mostra o ícone colorido ampliado por dentro.
(() => {
  const bar = document.getElementById('tabbar'), row = document.getElementById('tb-icons');
  const lens = document.getElementById('tb-lens'), tint = document.getElementById('tb-tint');
  const rest = lens.querySelector('.tb-rest'), shell = lens.querySelector('.tb-shell');
  const buttons = [...row.querySelectorAll('button')];
  // Cópia colorida dos ícones, vista só por dentro da gota.
  tint.innerHTML = buttons.map((b) => `<div class="tb-item">${b.innerHTML}</div>`).join('');

  const PAD = 5, n = buttons.length;
  const p = { x: 0, vx: 0, tx: 0, lift: 0, vl: 0, tl: 0, dragging: false, init: false, W: 0, H: 64, slot: 0, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches };
  const g = { downX: 0, downT: 0, moved: false, startX: 0 };
  let raf = 0, last = 0, settle = 0;

  const center = (i) => PAD + (i + 0.5) * p.slot;
  const active = () => Math.max(0, buttons.findIndex((b) => b.classList.contains('on')));
  const nearest = (x) => Math.max(0, Math.min(n - 1, Math.round((x - PAD) / Math.max(1, p.slot) - 0.5)));
  const rubber = (v, min, max, o = 14) => (v < min ? min - o * (1 - Math.exp(-(min - v) / 42)) : v > max ? max + o * (1 - Math.exp(-(v - max) / 42)) : v);
  function measure() { const r = bar.getBoundingClientRect(); p.W = r.width; p.H = r.height || 64; p.slot = Math.max(0, p.W - PAD * 2) / n; }

  function draw(cx, vx, lift) {
    if (!p.slot) return;
    const L = Math.max(0, Math.min(1.18, lift)), vis = Math.max(0, Math.min(1, lift));
    const restW = p.slot, restH = p.H - 8, upW = p.slot + 24, upH = p.H + 18;
    const vel = p.reduced ? 0 : Math.min(1, Math.abs(vx) / 1150);
    const w = (restW + (upW - restW) * L) * (1 + vel * 0.28 * vis);
    const h = Math.max(restH, (restH + (upH - restH) * L) * (1 - vel * 0.14 * vis));
    const bx = cx - w / 2, by = p.H / 2 - h / 2;
    Object.assign(lens.style, { opacity: 1, width: `${w}px`, height: `${h}px`, transform: `translate3d(${bx}px, ${by}px, 0)` });
    rest.style.opacity = Math.max(0, 1 - vis * 1.9);
    shell.style.opacity = Math.min(1, vis * 1.25);
    const mag = p.reduced ? 1 : 1 + 0.16 * vis;
    Object.assign(tint.style, { width: `${p.W}px`, height: `${p.H}px`, transform: `translate3d(${w / 2 - cx * mag}px, ${h / 2 - (p.H / 2) * mag}px, 0) scale(${mag})` });
    // Recorta os ícones pretos exatamente no formato da gota, para não aparecerem duplicados.
    const r = Math.max(0, Math.min(w, h) / 2 - 0.05), x1 = bx + r, x2 = Math.max(x1, bx + w - r), y1 = by, y2 = by + h;
    row.style.clipPath = `path(evenodd, "M -120 -120 H ${p.W + 120} V ${p.H + 120} H -120 Z M ${x1} ${y1} H ${x2} A ${r} ${r} 0 0 1 ${x2} ${y2} H ${x1} A ${r} ${r} 0 0 1 ${x1} ${y1} Z")`;
  }

  function loop() {
    if (raf) return;
    last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000)); last = now;
      const ks = p.dragging ? 540 : 280, kd = p.dragging ? 31 : 20.5;
      p.vx += ((p.tx - p.x) * ks - p.vx * kd) * dt; p.x += p.vx * dt;
      const up = p.tl > p.lift;
      p.vl += ((p.tl - p.lift) * (up ? 420 : 280) - p.vl * (up ? 23 : 22)) * dt; p.lift = Math.max(0, p.lift + p.vl * dt);
      draw(p.x, p.vx, p.lift);
      if (!p.dragging && Math.abs(p.tx - p.x) < 0.06 && Math.abs(p.vx) < 0.35 && Math.abs(p.tl - p.lift) < 0.002 && Math.abs(p.vl) < 0.015) {
        Object.assign(p, { x: p.tx, vx: 0, lift: p.tl, vl: 0 }); draw(p.x, 0, p.lift); raf = 0; return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }

  function commit(i, flight) {
    i = Math.max(0, Math.min(n - 1, i));
    p.tx = center(i);
    if (flight) { p.tl = 1; clearTimeout(settle); settle = setTimeout(() => { if (!p.dragging) { p.tl = 0; loop(); } }, 210); }
    if (!buttons[i].classList.contains('on')) buttons[i].click(); // o app troca a tela (app.js)
    loop();
  }

  bar.addEventListener('pointerdown', (e) => {
    bar.setPointerCapture(e.pointerId); clearTimeout(settle); measure();
    const i = nearest(e.clientX - bar.getBoundingClientRect().left);
    Object.assign(p, { dragging: true, tl: 1, tx: center(i) });
    Object.assign(g, { downX: e.clientX, downT: performance.now(), moved: false, startX: center(i) });
    loop();
  });
  bar.addEventListener('pointermove', (e) => {
    if (!p.dragging) return;
    const dx = e.clientX - g.downX;
    // Folga de 10 px: o dedo sempre treme um pouco; com 3 px, toques viravam arrasto e iam para a aba vizinha
    if (!g.moved) { if (Math.abs(dx) <= 10) return; g.moved = true; }
    p.tx = rubber(g.startX + dx, center(0), center(n - 1)); loop();
  });
  const up = () => {
    if (!p.dragging) return;
    p.dragging = false;
    const tap = !g.moved; // toque demorado também conta: muita gente encosta o dedo devagar
    const i = nearest(g.moved ? p.tx + p.vx * 0.03 : p.tx);
    if (tap) commit(i, true); else { p.tl = 0; commit(i, false); }
  };
  bar.addEventListener('pointerup', up);
  bar.addEventListener('pointercancel', up);
  bar.addEventListener('contextmenu', (e) => e.preventDefault());
  bar.addEventListener('keydown', (e) => {
    const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (k === undefined) return;
    e.preventDefault(); const i = (active() + k + n) % n; commit(i, true); buttons[i].focus();
  });

  // Chamado pelo app sempre que a tela muda (inclusive por botões fora da barra).
  function sync() {
    measure(); if (!p.slot) return;
    const cx = center(active());
    if (!p.init) { Object.assign(p, { x: cx, tx: cx, init: true }); draw(cx, 0, p.lift); }
    else if (!p.dragging) { p.tx = cx; loop(); }
  }
  new ResizeObserver(sync).observe(bar);
  window.chamaTabs = { sync }; // não "tabbar": o id do <nav> já ocupa window.tabbar
  sync();
})();
