// Foguinho em loop: a simulação de partículas roda UMA vez (aos poucos, sem travar a tela) e vira uma animação
// de 60 quadros que depois só é repetida — um drawImage por quadro, a 30 fps. Leve até em celular simples.
// Duas camadas para aparecer no fundo claro e no escuro: corpo de cor forte + miolo que soma luz.
// Cor de L.flameLook(dias). Dedo/mouse inclina a chama (vento); toque solta labareda e brasas.
(() => {
  const W = 220, H = 250, BX = W / 2, BY = H - 16, TONES = 16;
  const FR = 60, XF = 12, RES = 0.8, FW = Math.round(W * RES), FH = Math.round(H * RES); // quadros, quadros de costura, resolução
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cv = null, ctx = null, days = 0, look = null, P = [], E = [], T = 0, bodySpr = [], coreSpr = [];
  let key = '', frames = [], baking = null, LE = [], flare = 0, wind = 0, aim = 0, raf = 0, last = 0, acc = 0, shown = -1;

  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const canvas = () => { const c = document.createElement('canvas'); c.width = FW; c.height = FH; return c; };
  const local = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };
  // Cada círculo de luz é desenhado uma vez por tom e depois só copiado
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

  function sim() {
    const k = look.k; T++;
    const n = days === 0 ? 1 : Math.max(2, Math.round(3 + k * 5));
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.random() * 36 * k, x = BX + Math.cos(a) * r;
      P.push({ x, y: BY - Math.abs(Math.sin(a)) * r * 0.3, vx: (BX - x) * 0.013 + (Math.random() - 0.5) * 0.4, vy: -(1.4 + Math.random() * 1.8) * (0.6 + k * 0.7), l: 0, m: (36 + Math.random() * 30) * (0.5 + k * 0.6), sz: (16 + Math.random() * 13) * (0.55 + k * 0.55) });
    }
    if (days >= 14 && Math.random() < 0.2 * Math.min(k, 1.05)) E.push({ x: BX + (Math.random() - 0.5) * 40 * k, y: BY - 30, vx: (Math.random() - 0.5) * 1.2, vy: -(2 + Math.random() * 2.5), l: 0, m: 60 + Math.random() * 50 });
    P = P.filter((p) => p.l < p.m);
    // balanço que muda com o tempo: tremula sem entortar a chama
    for (const p of P) { p.l++; const t = p.l / p.m; p.x += p.vx + Math.sin(p.y * 0.05 + T * 0.07) * 0.35 * t; p.y += p.vy; p.vx *= 0.97; }
    E = E.filter((e) => e.l < e.m && e.y > -10);
    for (const e of E) { e.l++; e.x += e.vx + Math.sin(e.l * 0.15) * 0.5; e.y += e.vy; e.vx *= 0.97; e.vy = e.vy * 0.98 - 0.03; }
  }

  function draw(x, dark) {
    const k = look.k, [c0, c1, c2] = look.cols, base = look.base, bz = look.bz;
    const blit = (spr, px, py, r, a) => { if (r > 0 && a > 0.004) { x.globalAlpha = Math.min(1, a); x.drawImage(spr, px - r, py - r, r * 2, r * 2); } };
    x.setTransform(RES, 0, 0, RES, 0, 0);
    // Halo suave: mais quente no claro, mais luminoso no escuro
    if (days > 0) {
      const gc = dark ? c1 : c2, r = Math.min(140 * k + 20, BX - 2), // cabe no quadro: maior que isso, a borda aparecia como um retângulo
        g = x.createRadialGradient(BX, BY - 60 * k, 0, BX, BY - 60 * k, r);
      g.addColorStop(0, `rgba(${gc},${(dark ? 0.24 : 0.16) * Math.min(1.3, k)})`); g.addColorStop(1, `rgba(${gc},0)`);
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
    const ba = days === 0 ? 0.2 : 0.42;
    for (const p of P) { const t = p.l / p.m; blit(bodySpr[Math.round(t * (TONES - 1))], p.x, p.y, p.sz * (1 - t * 0.6), ba * Math.pow(1 - t, 1.6) * (t < 0.08 ? t / 0.08 : 1)); }
    x.globalCompositeOperation = 'lighter';
    for (const p of P) { const t = p.l / p.m; if (t > 0.45 || (base && t < bz * 0.6)) continue; blit(coreSpr[Math.round(t / 0.45 * 5)], p.x, p.y, p.sz * 0.55 * (1 - t), (days === 0 ? 0.12 : 0.34) * (1 - t / 0.45)); }
    x.globalCompositeOperation = 'source-over';
    embers(x, E);
  }
  function embers(x, list) {
    const [c0, , c2] = look.cols;
    for (const e of list) { x.globalAlpha = 1 - e.l / e.m; x.fillStyle = `rgb(${c2})`; x.fillRect(e.x - 1.6, e.y - 1.6, 3.2, 3.2); x.fillStyle = `rgb(${c0})`; x.fillRect(e.x - 0.8, e.y - 0.8, 1.6, 1.6); }
    x.globalAlpha = 1;
  }

  // Grava a animação quadro a quadro (o loop chama aos pedaços de ~8 ms, então a tela não trava)
  function* bake(dark) {
    look = L.flameLook(days); tones(); P = []; E = []; T = 0;
    for (let i = 0; i < 90; i++) sim(); // aquece até a chama ficar cheia
    const F = [];
    for (let i = 0; i < FR + XF; i++) { sim(); sim(); const c = canvas(); draw(c.getContext('2d'), dark); F.push(c); yield F; }
    // Costura: os últimos quadros se misturam com os primeiros, para o loop não dar "pulo" ao recomeçar
    const out = F.slice(XF);
    for (let j = FR - XF; j < FR; j++) {
      const t = (j - (FR - XF) + 1) / (XF + 1), c = canvas(), x = c.getContext('2d');
      x.globalCompositeOperation = 'lighter'; x.globalAlpha = 1 - t; x.drawImage(F[j + XF], 0, 0); x.globalAlpha = t; x.drawImage(F[j + XF - FR], 0, 0);
      out[j] = c;
    }
    P = []; E = [];
    return out;
  }

  function loop(now) {
    raf = 0;
    if (!cv || !cv.isConnected || document.hidden) return; // trocou de tela ou o app saiu da frente
    if (baking) {
      const s = performance.now(); let r;
      do r = baking.next(); while (!r.done && performance.now() - s < 8);
      frames = r.value; if (r.done) baking = null;
    }
    const dt = last ? Math.min(100, now - last) : 0; last = now;
    acc += dt * (1 + flare * 1.5) / 33; // 30 quadros por segundo; mais rápido na labareda
    flare *= 0.94; aim *= 0.96; wind += (aim - wind) * 0.1;
    for (const e of LE) { e.l++; e.x += e.vx; e.y += e.vy; e.vx *= 0.97; e.vy = e.vy * 0.98 - 0.03; }
    LE = LE.filter((e) => e.l < e.m && e.y > -10);
    const i = baking ? frames.length - 1 : Math.floor(acc) % frames.length;
    const busy = Math.abs(wind) > 0.003 || flare > 0.01 || LE.length;
    if (i >= 0 && (i !== shown || busy)) {
      shown = i;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, FW, FH);
      // Vento inclina a chama a partir da base; a labareda aumenta um pouco o tamanho
      const s = 1 + flare * 0.12, sk = wind * 0.45, bx = BX * RES, by = BY * RES;
      ctx.setTransform(s, 0, s * sk, s, bx - s * bx - s * sk * by, by - s * by);
      ctx.drawImage(frames[i], 0, 0);
      if (LE.length) { ctx.setTransform(RES, 0, 0, RES, 0, 0); embers(ctx, LE); }
    }
    if (!reduced || baking || busy) raf = requestAnimationFrame(loop);
  }
  const start = () => { if (!raf && cv) { last = 0; shown = -1; raf = requestAnimationFrame(loop); } };
  document.addEventListener('visibilitychange', start);

  function burst(x, y, n) {
    if (days === 0) return;
    for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 3.5; LE.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, l: 0, m: 50 + Math.random() * 50 }); }
    flare = 1; start();
  }

  function mount(canvasEl, d) {
    cv = canvasEl; ctx = cv.getContext('2d'); cv.width = FW; cv.height = FH;
    const dark = document.documentElement.dataset.theme === 'dark', k = `${d}|${dark}`;
    if (k !== key) { key = k; days = d; frames = []; baking = bake(dark); }
    // Com "reduzir movimento": grava só o primeiro quadro e deixa parado
    if (reduced && baking) { let r; do r = baking.next(); while (!r.done && !r.value.length); frames = r.done ? r.value : r.value.slice(); baking = null; }
    let prev = null;
    cv.addEventListener('pointermove', (e) => { const p = local(e); aim = Math.max(-1, Math.min(1, (p.x - BX) / W * 1.2 + (prev ? (p.x - prev.x) * 0.06 : 0))); prev = p; start(); });
    cv.addEventListener('pointerleave', () => { prev = null; });
    cv.addEventListener('pointerdown', (e) => { const p = local(e); burst(p.x, p.y, 26); });
    start();
  }

  // Comemoração (check-in "não fumei"): labareda e brasas saindo da chama
  function celebrate() { burst(BX, BY - 60, 40); }

  window.Fire = { mount, celebrate };
})();
