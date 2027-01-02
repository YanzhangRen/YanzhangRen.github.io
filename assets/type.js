// Large names set in a variable font. Each letter has its own weight and width, heavy near the pointer and light far from it,
// while the whole line keeps the same length. Without this script, or with reduced motion, the line is simply bold.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const clamp = x => Math.max(0, Math.min(1, x)), set = (s, t) => { s.style.fontVariationSettings = `"wght" ${(200 + 700 * t).toFixed(0)},"wdth" ${(75 + 50 * t).toFixed(1)}`; };
  const start = el => {
    const text = el.textContent, n = text.length, line = document.createElement('span'), sr = document.createElement('span'), zone = el.closest('.hero') || el;
    sr.className = 'sr'; sr.textContent = text; line.className = 'letters'; line.ariaHidden = 'true';
    const letters = [...text].map(c => { const s = document.createElement('span'); s.textContent = c === ' ' ? '\u00a0' : c; line.append(s); return s; });
    el.replaceChildren(sr, line);
    const rest = letters.map(() => .68), now = letters.map((_, i) => .05 + .5 * i / n);
    let table, width, size, busy = false, last = 0, at = null, on = false;
    const wide = (i, t) => { const x = t * 10, k = Math.min(9, x | 0); return table[k][i] + (table[k + 1][i] - table[k][i]) * (x - k); }, sum = t => t.reduce((a, x, i) => a + wide(i, x), 0);
    const measure = () => {   // letter widths at eleven points of the range, in em, because they do not grow evenly
      el.style.fontSize = ''; line.style.fontSize = '400px';
      table = Array.from({ length: 11 }, (_, i) => i / 10).map(t => { letters.forEach(s => set(s, t)); return letters.map(s => s.getBoundingClientRect().width / 400); });
      line.style.fontSize = ''; const half = sum(rest), room = el.clientWidth, cap = parseFloat(getComputedStyle(el).fontSize);
      size = Math.min(room / half, cap); width = half; el.style.fontSize = size + 'px'; letters.forEach((s, i) => set(s, rest[i])); const real = letters.reduce((a, s) => a + s.getBoundingClientRect().width, 0); if (size < cap) { size *= room / real; el.style.fontSize = size + 'px'; } fit(now).forEach((t, i) => set(letters[i], now[i] = t));
    };
    const fit = t => {   // shift all letters together until the line has its fixed length again
      for (let k = 0; k < 7; k++) { const miss = width - sum(t); if (Math.abs(miss) < .002) break; const up = t.map(x => clamp(x + Math.sign(miss) * .05)), gain = Math.abs(sum(up) - sum(t)) / .05; if (!gain) break; t = t.map(x => clamp(x + miss / gain)); }
      return t;
    };
    const tick = time => {
      const dt = Math.min(50, time - last) / 1000; last = time; let move = 0, goal = rest;
      if (at) { const r = line.getBoundingClientRect(), near = Math.exp(-(((at.y - r.top - r.height / 2) / (r.height * 1.1)) ** 2)); let x = r.left; goal = letters.map((s, i) => { const w = wide(i, now[i]) * size, d = (at.x - x - w / 2) / (r.width * .17); x += w; return rest[i] + (1.25 * Math.exp(-d * d) - .1 - rest[i]) * near; }); }
      goal = fit(goal.map(clamp)); const k = 1 - Math.exp(-dt * (at ? 9 : 3.2));
      goal.forEach((g, i) => { const d = g - now[i]; now[i] += d * k; move = Math.max(move, Math.abs(d)); }); fit(now).forEach((t, i) => set(letters[i], now[i] = t));
      busy = on && move > .004; if (busy) requestAnimationFrame(tick);
    };
    const wake = () => { if (!busy && on) { busy = true; last = performance.now(); requestAnimationFrame(tick); } };
    measure(); el.classList.add('live');
    zone.addEventListener('pointermove', e => { at = { x: e.clientX, y: e.clientY }; wake(); }); zone.addEventListener('pointerleave', () => { at = null; wake(); });
    zone.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { at = null; wake(); } }); zone.addEventListener('pointercancel', () => { at = null; wake(); });
    new IntersectionObserver(e => { on = e[0].isIntersecting; wake(); }).observe(el);
    let was = innerWidth; addEventListener('resize', () => { if (innerWidth !== was) { was = innerWidth; measure(); wake(); } });
  };
  document.fonts.load('700 20px "Mona Sans"').then(f => { if (f.length) document.querySelectorAll('[data-type]').forEach(start); });
})();
