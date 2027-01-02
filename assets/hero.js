// Homepage map: fields on the left, projects in the middle, places on the right, joined by lines.
// Names and links are plain HTML; this script draws the lines, lights what belongs together and shows one sentence about it.
(() => {
  const map = document.querySelector('.map'); if (!map) return;
  const svg = map.querySelector('svg'), note = map.querySelector('.map-note p'), pause = map.querySelector('.map-note button'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nodes = [...map.querySelectorAll('[data-id]')], by = Object.fromEntries(nodes.map(n => [n.dataset.id, n])), works = nodes.filter(n => n.dataset.in), fields = [...map.querySelectorAll('.m-field [data-id]')], places = [...map.querySelectorAll('.m-place [data-id]')];
  const el = (name, parent, set) => { const e = document.createElementNS('http://www.w3.org/2000/svg', name); for (const k in set) e.setAttribute(k, set[k]); parent.append(e); return e; };
  // every possible line is drawn faintly, as in a network; the real ones are stronger and can light up
  const quiet = el('path', svg, { class: 'm-all' }), links = works.flatMap(w => [...w.dataset.in.split(' ').map(f => [by[f], w]), [w, by[w.dataset.at]]]).map(([a, b]) => ({ a, b, line: el('path', svg, { class: 'm-link' }), flow: el('path', svg, { class: 'm-flow', pathLength: 100 }) }));
  const arrange = () => {
    const o = map.getBoundingClientRect(), side = (n, right) => { const r = (n.querySelector('.logo') || n).getBoundingClientRect(); return [(right ? r.right : r.left) - o.left, r.top + r.height / 2 - o.top]; };
    const curve = (a, b) => { const [x, y] = side(a, true), [u, v] = side(b, false), m = (x + u) / 2; return `M${x.toFixed(1)} ${y.toFixed(1)}C${m.toFixed(1)} ${y.toFixed(1)} ${m.toFixed(1)} ${v.toFixed(1)} ${u.toFixed(1)} ${v.toFixed(1)}`; };
    quiet.setAttribute('d', works.flatMap(w => [...fields.map(f => curve(f, w)), ...places.map(p => curve(w, p))]).join('')); links.forEach(l => { const d = curve(l.a, l.b); l.line.setAttribute('d', d); l.flow.setAttribute('d', d); });
  };
  const show = node => {
    const mine = node.dataset.in ? [node] : works.filter(w => w.dataset.at === node.dataset.id || w.dataset.in.split(' ').includes(node.dataset.id)), on = new Set([node, ...mine]);
    links.forEach(l => { const lit = l.a === node || l.b === node || (fields.includes(node) ? mine.includes(l.a) : places.includes(node) && mine.includes(l.b)); l.line.classList.toggle('on', lit); l.flow.classList.toggle('on', lit); if (lit) { on.add(l.a); on.add(l.b); } });
    nodes.forEach(n => n.classList.toggle('on', on.has(n)));
    const name = document.createElement('b'); name.textContent = node.dataset.name || node.textContent.trim(); note.replaceChildren(name, ' ' + (node.dataset.text || mine.map(w => w.textContent.trim()).join(map.dataset.comma)));
  };
  // on its own the map walks through the projects; pointing or tabbing to something takes over
  const order = map.dataset.order.split(' ').map(id => by[id]); let i = 0, timer, held = false, paused = calm, seen = true;
  const next = () => { clearTimeout(timer); if (!held && !paused && seen) timer = setTimeout(() => { i = (i + 1) % order.length; show(order[i]); next(); }, 3400); };
  nodes.forEach(n => { for (const e of ['pointerenter', 'focus', 'click']) n.addEventListener(e, () => { held = true; clearTimeout(timer); show(n); if (order.includes(n)) i = order.indexOf(n); }); });
  const free = () => { held = false; next(); }; map.addEventListener('pointerleave', free); map.addEventListener('focusout', e => { if (!map.contains(e.relatedTarget)) free(); });
  pause.hidden = calm; pause.addEventListener('click', () => { paused = !paused; map.classList.toggle('paused', paused); pause.textContent = paused ? pause.dataset.play : pause.dataset.pause; held = false; next(); });
  arrange(); show(order[0]); map.classList.add('live'); next(); document.fonts.ready.then(arrange); new ResizeObserver(arrange).observe(map); new IntersectionObserver(e => { seen = e[0].isIntersecting; next(); }).observe(map);
})();
