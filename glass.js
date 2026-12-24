// Refração Liquid Glass. Técnica portada do componente React "apple-tahoe-liquid-glass-button"
// para JS puro: um mapa de deslocamento desenhado em canvas curva o fundo perto da borda do vidro,
// aplicado com um filtro SVG dentro do backdrop-filter. Só o Chromium (Chrome, Edge, Android/WebView)
// aplica filtro SVG no backdrop; Safari/iPhone e Firefox ficam com o vidro fosco do style.css,
// exatamente como o componente original faz.
(() => {
  const ua = navigator.userAgent;
  const chromium = /(Chrome|Chromium|Edg|SamsungBrowser)\/\d+/.test(ua) && !/Firefox\//.test(ua);
  if (!chromium || matchMedia('(prefers-reduced-transparency: reduce)').matches) return;

  // Só nos elementos que flutuam: a refração em dezenas de cartões travava a rolagem em celular simples (os cartões seguem com desfoque)
  const SEL = '.tabs, .icon-btn, .modal .sheet, .toast';
  const NS = 'http://www.w3.org/2000/svg';
  const host = document.createElementNS(NS, 'svg');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;pointer-events:none';
  document.body.appendChild(host);
  const made = new Set();
  const sat = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);

  // Mapa: vermelho/verde = quanto puxar em x/y. 128 = sem deslocamento (miolo do vidro).
  function fieldURL(w, h, r, bezel) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'), img = ctx.createImageData(w, h), d = img.data;
    const hw = w / 2, hh = h / 2;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const px = i + 0.5 - hw, py = j + 0.5 - hh;
        const qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r);
        let dist, nx, ny;
        if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy); dist = l - r; nx = (qx / l) * Math.sign(px); ny = (qy / l) * Math.sign(py); }
        else if (qx > qy) { dist = qx - r; nx = Math.sign(px) || 1; ny = 0; }
        else { dist = qy - r; nx = 0; ny = Math.sign(py) || 1; }
        const o = (j * w + i) * 4, depth = sat(-dist / bezel);
        const edge = 1 - sat(Math.sqrt((2 - depth) * depth)); // queda circular: forte na borda, zero no miolo
        d[o] = Math.round(255 * (0.5 - nx * edge * 0.5));
        d[o + 1] = Math.round(255 * (0.5 - ny * edge * 0.5));
        d[o + 2] = 128;
        d[o + 3] = Math.round(255 * sat(0.5 - dist));
      }
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  }

  function filterId(w, h, r) {
    const bezel = Math.max(4, Math.min(24, Math.min(w, h) / 2));
    const amount = Math.min(18, Math.min(w, h) / 4); // botões pequenos curvam menos, cartões mais
    const id = `lg${w}x${h}r${r}`;
    if (!made.has(id)) {
      if (made.size > 120) return null; // evita gastar memória com tamanhos demais
      const f = document.createElementNS(NS, 'filter');
      f.id = id; f.setAttribute('color-interpolation-filters', 'sRGB');
      f.innerHTML = `<feImage href="${fieldURL(w, h, r, bezel)}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="field"/>`
        + `<feDisplacementMap in="SourceGraphic" in2="field" scale="${amount * 2}" xChannelSelector="R" yChannelSelector="G" result="bent"/>`
        + '<feComposite in="bent" in2="field" operator="in"/>';
      host.appendChild(f); made.add(id);
    }
    return id;
  }

  function apply(el) {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (w < 16 || h < 16 || w * h > 500000 || el.dataset.lg === `${w}x${h}`) return;
    const r = Math.round(Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2));
    const id = filterId(w, h, r);
    if (!id) return;
    el.dataset.lg = `${w}x${h}`;
    el.style.backdropFilter = el.style.webkitBackdropFilter = `url(#${id}) blur(5px) saturate(180%)`;
  }

  let queued = false;
  const scan = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; document.querySelectorAll(SEL).forEach(apply); }); };
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  addEventListener('resize', scan);
  scan();
})();
