// Foguinho de partículas: sobe, tremula e solta brasas. Reage ao dedo/mouse (vento) e ao toque (labareda).
// Desenhado em duas camadas para aparecer no fundo claro e no escuro: corpo de cor forte + miolo que soma luz.
// A cor vem de L.flameLook(dias). Para quando o app sai da tela; fica parado com "reduzir movimento".
(() => {
  const W = 220, H = 250, BX = W / 2, BY = H - 16, TONES = 16; // "mundo" do fogo; a tela ampliada para o tamanho do canvas
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cv = null, ctx = null, days = 0, look = null, P = [], E = [], flare = 0, ptr = null, wind = 0, raf = 0, scale = 1;
  let T = 0, bodySpr = [], coreSpr = [], q = 1, slow = 0, lastT = 0, odd = false;

  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const local = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  // Leveza: cada círculo de luz é desenhado uma vez por tom e depois só copiado (drawImage), sem degradê por partícula.
  function sprite(rgb) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
  }
  function tones() {
    const [c0, c1, c2, c3] = look.cols, base = look.base, bz = look.bz;
    const body = (t) => (base && t < bz ? mix(base, c1, t / bz) : t < 0.35 ? mix(c1, c2, (t - bz) / (0.35 - bz || 1)) : mix(c2, c3, Math.min(1, (t - 0.35) / 0.65)));
    bodySpr = Array.from({ length: TONES }, (_, i) => sprite(body(i / (TONES - 1))));
    coreSpr = Array.from({ length: 6 }, (_, i) => sprite(mix(c0, c1, i / 5)));
  }
  const blit = (spr, x, y, r, a) => { if (r > 0 && a > 0.004) { ctx.globalAlpha = Math.min(1, a); ctx.drawImage(spr, x - r, y - r, r * 2, r * 2); } };

  function burst(x, y, n) {
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 3.5; E.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, l: 0, m: 50 + Math.random() * 50 }); }
  }

  function step() {
    const k = look.k * (1 + flare * 0.45), [c0, c1, c2] = look.cols, base = look.base, bz = look.bz;
    flare *= 0.94; T++;
    let fx = 0, fy = 0, px = -999, py = -999;
    if (ptr && performance.now() - ptr.t < 400) { fx = Math.max(-8, Math.min(8, ptr.vx)); fy = Math.max(-8, Math.min(8, ptr.vy)); px = ptr.x; py = ptr.y; ptr.vx *= 0.85; ptr.vy *= 0.85; }
    wind += (((px > -999 ? (px - BX) / W * 1.2 : 0) + fx * 0.08) - wind) * 0.08;
    // Menos partículas, um pouco maiores; q baixa sozinho se o celular estiver engasgando.
    const n = days === 0 ? 1 : Math.max(2, Math.round((3 + k * 5) * (1 + flare) * q));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 36 * k, x = BX + Math.cos(a) * r;
      P.push({ x, y: BY - Math.abs(Math.sin(a)) * r * 0.3, vx: (BX - x) * 0.013 + (Math.random() - 0.5) * 0.4, vy: -(1.4 + Math.random() * 1.8) * (0.6 + k * 0.7), l: 0, m: (36 + Math.random() * 30) * (0.5 + k * 0.6), sz: (16 + Math.random() * 13) * (0.55 + k * 0.55) });
    }
    if (days >= 14 && Math.random() < 0.2 * Math.min(k, 1.05)) E.push({ x: BX + (Math.random() - 0.5) * 40 * k, y: BY - 30, vx: (Math.random() - 0.5) * 1.2, vy: -(2 + Math.random() * 2.5), l: 0, m: 60 + Math.random() * 50 });

    P = P.filter((p) => p.l < p.m);
    for (const p of P) {
      p.l++; const t = p.l / p.m;
      p.vx += wind * t * 0.9;
      if (px > -999) { const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy; if (d2 < 3600) { const f = 1 - d2 / 3600; p.vx += fx * 0.12 * f + dx * 0.012 * f; p.vy += fy * 0.12 * f + dy * 0.008 * f; } }
      // balanço que muda com o tempo: tremula sem entortar a chama
      p.x += p.vx + Math.sin(p.y * 0.05 + T * 0.07) * 0.35 * t; p.y += p.vy; p.vx *= 0.97;
    }
    E = E.filter((e) => e.l < e.m && e.y > -10);
    for (const e of E) {
      e.l++;
      if (px > -999) { const dx = e.x - px, dy = e.y - py; if (dx * dx + dy * dy < 2500) { e.vx += fx * 0.1; e.vy += fy * 0.1; } }
      e.x += e.vx + Math.sin(e.l * 0.15) * 0.5; e.y += e.vy; e.vx *= 0.97; e.vy = e.vy * 0.98 - 0.03;
    }

    const dark = document.documentElement.dataset.theme === 'dark';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(scale, 0, 0, scale, 0, 0);
    // Halo suave: mais quente no claro, mais luminoso no escuro
    if (days > 0) {
      const gc = dark ? c1 : c2, r = 140 * k + 20, g = ctx.createRadialGradient(BX, BY - 60 * k, 0, BX, BY - 60 * k, r);
      g.addColorStop(0, `rgba(${gc},${(dark ? 0.24 : 0.16) * Math.min(1.3, k)})`); g.addColorStop(1, `rgba(${gc},0)`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    // Camada 1: corpo de cor forte (aparece no fundo claro): base azul nas fases fortes → corpo → borda → pontas que somem rápido
    const ba = days === 0 ? 0.2 : 0.42;
    for (const p of P) { const t = p.l / p.m; blit(bodySpr[Math.round(t * (TONES - 1))], p.x, p.y, p.sz * (1 - t * 0.6), ba * Math.pow(1 - t, 1.6) * (t < 0.08 ? t / 0.08 : 1)); }
    // Camada 2: miolo que soma luz
    ctx.globalCompositeOperation = 'lighter';
    for (const p of P) { const t = p.l / p.m; if (t > 0.45 || (base && t < bz * 0.6)) continue; blit(coreSpr[Math.round(t / 0.45 * 5)], p.x, p.y, p.sz * 0.55 * (1 - t), (days === 0 ? 0.12 : 0.34) * (1 - t / 0.45)); }
    ctx.globalCompositeOperation = 'source-over';
    for (const e of E) { ctx.globalAlpha = 1 - e.l / e.m; ctx.fillStyle = `rgb(${c2})`; ctx.fillRect(e.x - 1.6, e.y - 1.6, 3.2, 3.2); ctx.fillStyle = `rgb(${c0})`; ctx.fillRect(e.x - 0.8, e.y - 0.8, 1.6, 1.6); }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    raf = 0;
    if (!cv || !cv.isConnected || document.hidden) return; // trocou de tela ou o app saiu da frente
    // Ajuste automático: quadros lentos seguidos → menos partículas; se ainda assim lento, 30 quadros por segundo.
    if (lastT) { const dt = now - lastT; slow = dt > 24 ? slow + 1 : Math.max(0, slow - 1); if (slow > 20) { q = Math.max(0.45, q - 0.1); slow = 0; } }
    lastT = now;
    odd = !odd;
    if (q > 0.45 || odd) step();
    raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf && !reduced) { lastT = 0; raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', start);

  function mount(canvas, d) {
    const fresh = d !== days || !look;
    cv = canvas; ctx = cv.getContext('2d'); days = d;
    if (fresh) { look = L.flameLook(d); tones(); P = []; }
    // O fogo é desfocado: não precisa da resolução máxima da tela (no máximo 1,5x)
    scale = Math.min(1.5, devicePixelRatio || 1) * (cv.clientWidth || W) / W;
    cv.width = Math.round(W * scale); cv.height = Math.round(H * scale);
    cv.addEventListener('pointermove', (e) => { const p = local(e); ptr = { ...p, vx: ptr ? p.x - ptr.x : 0, vy: ptr ? p.y - ptr.y : 0, t: performance.now() }; });
    cv.addEventListener('pointerleave', () => { ptr = null; });
    cv.addEventListener('pointerdown', (e) => { const p = local(e); flare = 1; if (days > 0) burst(p.x, p.y, 26); if (reduced) { for (let i = 0; i < 20; i++) step(); } });
    if (reduced) { for (let i = 0; i < 70; i++) step(); } else start();
  }

  // Comemoração (check-in "não fumei"): labareda e brasas saindo da chama
  function celebrate() { flare = 1; if (days > 0) burst(BX, BY - 60, 40); }

  window.Fire = { mount, celebrate };
})();
