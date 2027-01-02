// Depth viewer on the homepage: photo and radar on the left of the line, VeroDepth's predicted distance on the right.
// assets/depth/*.bin holds the real prediction (cm, every second pixel, gzip). Without this script the page shows a fixed split.
(() => {
  const fig = document.querySelector('.viewer'); if (!fig) return;
  const $ = s => fig.querySelector(s), stage = $('.stage'), range = $('input'), read = $('.v-read'), canvas = $('canvas'), photo = $('.v-photo');
  const W = 1280, H = 300, depth = {}; let radar = {}, scene = fig.dataset.scene, want = scene, at = null, ran = false, before = 50;
  const tag = $('.v-tag'), mark = $('.scale b'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  fig.classList.add('on'); tag.textContent = tag.dataset.full;
  for (const e of [range, $('.how'), $('.scenes')]) e.hidden = false;
  const fit = () => { const w = stage.clientWidth, h = stage.clientHeight, k = Math.max(w / W, h / H); return { w, h, k, x: (w - W * k) / 2, y: (h - H * k) / 2 }; };
  const split = v => { range.value = v; range.setAttribute('aria-valuetext', `${Math.round(v)}% ${range.dataset.unit}`); fig.style.setProperty('--x', v + '%'); };
  const dots = () => {
    const f = fit(), d = Math.min(devicePixelRatio || 1, 2), c = canvas.getContext('2d');
    canvas.width = f.w * d; canvas.height = f.h * d; c.scale(d, d); c.fillStyle = '#ffd45e'; c.strokeStyle = '#1c2024';
    for (const [u, v] of radar[scene] || []) { c.beginPath(); c.arc(f.x + u * f.k, f.y + v * f.k, Math.max(1.8, 1.7 * f.k), 0, 7); c.fill(); c.stroke(); }
  };
  const load = async s => {
    if (depth[s]) return; depth[s] = 'loading';
    try {
      const r = await fetch(`assets/depth/${s}.bin`); if (!r.ok) throw 0;
      let b = new Uint8Array(await r.arrayBuffer());
      if (b[0] === 31 && b[1] === 139) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
      const w = W / 2, h = H / 2, n = w * h, out = new Uint16Array(n);
      for (let y = 0, i = 0; y < h; y++) for (let x = 0, v = 0; x < w; x++, i++) out[i] = v = (v + b[i] + (b[n + i] << 8)) & 65535;
      depth[s] = out; show();
    } catch { depth[s] = 'failed'; $('.how span').hidden = true; }   // ask once; without distances there is nothing to read
  };
  const show = () => {
    const d = depth[scene]; read.hidden = mark.hidden = true; if (!at || !d || typeof d === 'string') return;
    const f = fit(), u = (at.x - f.x) / f.k >> 1, v = (at.y - f.y) / f.k >> 1;
    if (u < 0 || v < 0 || u >= W / 2 || v >= H / 2) return;
    const m = d[v * W / 2 + u] / 100; read.hidden = mark.hidden = false; read.textContent = m.toFixed(1) + ' m';
    mark.style.left = Math.max(0, Math.min(1, Math.log(m / 3) / Math.log(100 / 3))) * 100 + '%';   // the colours are logarithmic, 3 to 100 m
    read.style.left = at.x + 'px'; read.style.top = at.y + 'px';
    read.classList.toggle('flip', at.x > f.w - 90); read.classList.toggle('low', at.y < 44);
  };
  const point = e => { const r = stage.getBoundingClientRect(); at = { x: e.clientX - r.left, y: e.clientY - r.top }; load(scene); show(); };
  range.addEventListener('input', () => { ran = true; split(range.value); });
  range.addEventListener('pointermove', point); range.addEventListener('pointerdown', e => { ran = true; before = range.value; point(e); });
  range.addEventListener('pointercancel', () => { split(before); at = null; show(); });   // the finger was scrolling the page
  range.addEventListener('pointerleave', () => { at = null; show(); });
  // Swap photo and prediction together, so a photo never sits beside another scene's distances
  fig.querySelectorAll('button').forEach(b => b.addEventListener('click', async () => {
    const s = want = b.dataset.scene, src = k => `assets/depth/${s}-${k}.webp`, deep = $('.v-depth');
    fig.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b));
    await Promise.all(['photo', 'depth'].map(k => { const i = new Image(); i.src = src(k); return i.decode().catch(() => {}); }));
    if (want !== s) return;
    scene = s; at = null; show(); photo.src = src('photo'); photo.alt = b.dataset.photoAlt; deep.src = src('depth'); deep.alt = b.dataset.depthAlt; dots();
  }));
  new ResizeObserver(dots).observe(stage);
  fetch('assets/depth/radar.json').then(r => r.json()).then(j => { radar = j; dots(); }).catch(() => {});
  // One sweep when the viewer first comes into view, unless the visitor prefers less motion or has already taken over.
  if (!calm) split(100);
  if (!calm) new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return; o.disconnect(); const t0 = performance.now();
    requestAnimationFrame(function step(t) { if (ran) return; const p = Math.max(0, Math.min(1, (t - t0) / 1800)), e = 1 - (1 - p) ** 3; split(100 - 58 * e); if (p < 1) requestAnimationFrame(step); });
  }, { threshold: .5 }).observe(stage);
})();
