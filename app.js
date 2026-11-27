(() => {
  const U = (id, w = 900, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=70&w=${w}${h ? `&h=${h}` : ''}`;
  const IMG = {
    forest: '1441974231531-c6227db76b6e', lake: '1439066615861-d1af74d74000', terrace: '1445019980597-93fa8acb246c',
    bridge: '1447752875215-b2761acb3c5d', mist: '1470071459604-3b5ec3a7fe05', coffee: '1495474472287-4d71bcdd2085',
    yoga: '1506126613408-eca07ce68773', oil: '1515377905703-c4788e51af15', white: '1519710164239-da123dc03ef4',
    pool: '1520250497591-112f2f40a3f4', spaSet: '1540555700478-4be289fbecef', massage: '1544161515-4ab6ce6db874',
    terraceDine: '1559339352-11d035aa65de', woodPool: '1566073771259-6a8506099945', stone: '1578683010236-d716f9a3f461',
    teak: '1582719478250-c89cae4dc85b', infinity: '1584132967334-10e028bd69f7', cliff: '1596394516093-501ba68a0ba6',
    stones: '1600334089648-b0d9d3028eb2', house: '1600585154340-be6161a56a0c', ocean: '1602002418082-a4443e081dd1',
    villa: '1611892440504-42a792e24d32', dining: '1414235077428-338989a2e8c0', plate: '1504674900247-0877df9cc836',
    salad: '1540189549336-e6e99c3679fe', lakeMtn: '1501785888041-af3ef285b470'
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('has-js');

  /* ---------- Smooth scroll (Lenis) ---------- */
  const lenis = (window.Lenis && !reduced) ? new Lenis({ duration: 1.35, easing: t => 1 - Math.pow(1 - t, 4), smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.4 }) : null;
  let scrollVel = 0, lastY = scrollY;
  const lerp = (a, b, t) => a + (b - a) * t;
  const tickers = [];
  const onFrame = fn => tickers.push(fn);
  (function frame(time) {
    lenis && lenis.raf(time);
    const y = scrollY; scrollVel = lerp(scrollVel, y - lastY, .12); lastY = y;
    for (const fn of tickers) fn(time);
    requestAnimationFrame(frame);
  })(performance.now());
  const scrollToEl = target => {
    if (!target) return;
    lenis ? lenis.scrollTo(target, { offset: target.id === 'home' ? 0 : -40, duration: 1.8 }) : target.scrollIntoView({ behavior: 'smooth' });
  };
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    if (a.hasAttribute('data-open-booking')) return;
    const t = document.querySelector(a.getAttribute('href'));
    if (t) { e.preventDefault(); scrollToEl(t); }
  }));
  const paused = () => document.body.classList.contains('motion-paused');

  /* ---------- Loader (eased count, curtain exit) ---------- */
  const loader = document.getElementById('page-loader');
  const pct = document.getElementById('loader-percent');
  const hero = document.querySelector('.hero');
  document.documentElement.classList.add('loading');
  lenis && lenis.stop();
  const LOAD_MS = reduced ? 50 : 1900, t0Load = performance.now();
  (function count(now) {
    const k = Math.min(1, (now - t0Load) / LOAD_MS);
    const e = 1 - Math.pow(1 - k, 3);
    pct.textContent = Math.round(e * 100) + '%';
    loader.style.setProperty('--progress', e);
    if (k < 1) return requestAnimationFrame(count);
    setTimeout(() => {
      loader.classList.add('done');
      document.documentElement.classList.remove('loading');
      lenis && lenis.start();
      setTimeout(() => hero.classList.add('intro'), 250);
    }, 300);
  })(performance.now());

  /* ---------- Hero infinite draggable canvas ---------- */
  const world = document.getElementById('canvas-world');
  const canvas = document.getElementById('hero-canvas');
  // One pattern cell; repeated 3x3 and wrapped for an endless field.
  const CW = 1800, CH = 1300;
  const tiles = [
    { k: 'forest', x: 150, y: 170, s: 270, d: 1.3 },
    { k: 'teak', x: 500, y: 110, s: 230, d: .8 },
    { k: 'yoga', x: 860, y: 200, s: 200, d: 1.6, r: 1 },
    { k: 'cliff', x: 1230, y: 130, s: 280, d: .9 },
    { k: 'coffee', x: 1620, y: 230, s: 210, d: 1.4 },
    { k: 'lake', x: 330, y: 520, s: 240, d: .7 },
    { k: 'pool', x: 690, y: 470, s: 210, d: 1.1 },
    { k: 'spaSet', x: 1100, y: 450, s: 190, d: 1.5, r: 1 },
    { k: 'stones', x: 1480, y: 560, s: 260, d: 1.2 },
    { k: 'villa', x: 110, y: 880, s: 260, d: 1.1 },
    { k: 'oil', x: 500, y: 860, s: 190, d: 1.7, r: 1 },
    { k: 'ocean', x: 880, y: 860, s: 280, d: .8 },
    { k: 'terraceDine', x: 1290, y: 920, s: 230, d: 1.3 },
    { k: 'mist', x: 1680, y: 900, s: 220, d: .9 },
    { k: 'woodPool', x: 560, y: 1210, s: 190, d: 1.5 },
    { k: 'house', x: 1110, y: 1220, s: 200, d: 1 },
    { k: 'salad', x: 1560, y: 1230, s: 170, d: 1.4, r: 1 },
    { k: 'white', x: 170, y: 1240, s: 170, d: .9 },
  ];
  const tileEls = [];
  for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++) {
    tiles.forEach((t, i) => {
      const el = document.createElement('div');
      el.className = 'canvas-tile' + (t.r ? ' round' : '');
      el.style.cssText = `left:${t.x + gx * CW}px;top:${t.y + gy * CH}px;width:${t.s}px;height:${t.s}px;--depth:${t.d}`;
      const center = gx === 0 && gy === 0;
      el.innerHTML = `<div class="canvas-parallax"><div class="canvas-art" style="--d:${center ? (i * 0.06).toFixed(2) : '0.4'}s"><img src="${U(IMG[t.k], 520, 520)}" alt="" draggable="false" loading="${center ? 'eager' : 'lazy'}"></div></div>`;
      world.appendChild(el);
      tileEls.push(el);
    });
  }
  // target (t*) is moved by input, current (c*) eases toward it every frame
  let tx = 0, ty = 0, cx = 0, cy = 0, dragging = false, lx = 0, ly = 0, vx = 0, vy = 0, lastMove = 0;
  let ptx = 0, pty = 0, pcx = 0, pcy = 0;
  const wrap = (v, m) => ((v % m) + m) % m - m / 2;
  function render() {
    const bx = innerWidth / 2 - CW / 2, by = innerHeight / 2 - CH / 2;
    world.style.transform = `translate3d(${(bx + wrap(cx + CW / 2, CW)).toFixed(2)}px,${(by + wrap(cy + CH / 2, CH)).toFixed(2)}px,0)`;
    hero.style.setProperty('--px', pcx.toFixed(2) + 'px');
    hero.style.setProperty('--py', pcy.toFixed(2) + 'px');
  }
  onFrame(() => {
    if (scrollY > hero.offsetHeight) return; // offscreen: skip work
    if (!dragging && !paused() && !reduced && performance.now() - lastMove > 1200) tx -= .22; // idle drift
    const k = dragging ? .22 : .075;
    cx = lerp(cx, tx, k); cy = lerp(cy, ty, k);
    pcx = lerp(pcx, ptx, .06); pcy = lerp(pcy, pty, .06);
    render();
  });
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return; // let mobile scroll naturally
    dragging = true; lx = e.clientX; ly = e.clientY; vx = vy = 0;
    canvas.classList.add('dragging'); canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    const r = canvas.getBoundingClientRect();
    ptx = (e.clientX - r.width / 2) / r.width * -36;
    pty = (e.clientY - r.height / 2) / r.height * -36;
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    vx = lerp(vx, dx, .4); vy = lerp(vy, dy, .4);
    tx += dx; ty += dy; lx = e.clientX; ly = e.clientY; lastMove = performance.now();
  });
  const end = () => {
    if (!dragging) return;
    dragging = false; canvas.classList.remove('dragging');
    tx += vx * 14; ty += vy * 14; // glide on release
    lastMove = performance.now();
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  const pan = dir => {
    lastMove = performance.now();
    if (dir === 'reset') { tx = Math.round(cx / CW) * CW; ty = Math.round(cy / CH) * CH; return; }
    const m = { left: [260, 0], right: [-260, 0], up: [0, 260], down: [0, -260] }[dir];
    tx += m[0]; ty += m[1];
  };
  document.querySelectorAll('[data-pan]').forEach(b => b.addEventListener('click', () => pan(b.dataset.pan)));
  canvas.addEventListener('keydown', e => {
    const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Home: 'reset' }[e.key];
    if (k) { e.preventDefault(); pan(k); }
  });
  render();

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
  }), { threshold: .2 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ---------- Story: word focus + cursors ---------- */
  const about = document.getElementById('story');
  const copy = document.getElementById('about-copy');
  copy.innerHTML = copy.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" style="--i:${i}"><span>${w}</span></span>`).join(' ');
  io.observe(copy);
  copy.addEventListener('mouseover', e => {
    const w = e.target.closest('.w'); if (!w) return;
    copy.querySelectorAll('.w.focus').forEach(x => x.classList.remove('focus'));
    w.classList.add('focus'); copy.classList.add('has-focus');
  });
  copy.addEventListener('mouseleave', () => { copy.classList.remove('has-focus'); copy.querySelectorAll('.w.focus').forEach(x => x.classList.remove('focus')); });
  const vc = document.getElementById('visitor-cursor');
  let vtx = 0, vty = 0, vcx = 0, vcy = 0, vOn = false;
  about.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = about.getBoundingClientRect();
    vtx = e.clientX - r.left; vty = e.clientY - r.top;
    if (!vOn) { vcx = vtx; vcy = vty; vOn = true; vc.classList.add('on'); }
  });
  about.addEventListener('pointerleave', () => { vOn = false; vc.classList.remove('on'); });
  onFrame(() => {
    if (!vOn) return;
    const dx = vtx - vcx; vcx = lerp(vcx, vtx, .16); vcy = lerp(vcy, vty, .16);
    vc.style.transform = `translate3d(${vcx.toFixed(1)}px,${vcy.toFixed(1)}px,0) rotate(${Math.max(-12, Math.min(12, dx * .15)).toFixed(2)}deg)`;
  });
  const gc = document.getElementById('ghost-cursor');
  function ghostMove() {
    const words = copy.querySelectorAll('.w');
    const w = words[Math.floor(Math.random() * words.length)];
    const r = about.getBoundingClientRect(), wr = w.getBoundingClientRect();
    gc.style.transform = `translate(${wr.left - r.left + wr.width * .6}px,${wr.top - r.top + wr.height * .7}px)`;
  }
  ghostMove(); setInterval(() => { if (!paused()) ghostMove(); }, 3400);

  /* ---------- Smooth content swap: fade/blur out, change, fade back in ---------- */
  const swapTimers = new WeakMap();
  function swap(els, apply) {
    els.forEach(el => { el.style.transitionDelay = '0ms'; el.classList.remove('swap-in'); el.classList.add('swap-out'); });
    clearTimeout(swapTimers.get(els[0]));
    swapTimers.set(els[0], setTimeout(() => {
      apply();
      els.forEach((el, i) => {
        el.classList.remove('swap-out');
        el.style.transitionDelay = i * 60 + 'ms';
        el.classList.add('swap-in');
      });
    }, 380));
  }

  /* ---------- Philosophy ---------- */
  const principles = [
    ['Time is the true luxury', 'There are no schedules here unless you ask for one. Breakfast is served whenever you wake, and checkout is a conversation, not a deadline.', 'mist'],
    ['Nature sets the pace', 'Our days follow the light over the valley. Residences open to the forest, and evenings are lit by lanterns rather than screens.', 'forest'],
    ['Fewer rooms, deeper care', 'Twelve residences, one host for each guest. We learn your rhythms quietly, from the way you take your coffee to the pillow you prefer.', 'teak'],
    ['Craft over excess', 'Local teak, hand-loomed linens and volcanic stone, made by artisans from the surrounding villages. Nothing is decorative for its own sake.', 'stone'],
    ['From the garden, to the table', 'Our kitchen cooks from the morning harvest, the village market and the farms we know by name. The menu changes as often as the weather.', 'plate'],
    ['Silence is a service', 'No piped music, no televisions in the residences, and staff who know when not to knock. Quiet is something we look after carefully.', 'lake'],
    ['Leave lighter than you came', 'Rainwater, solar warmth and zero single-use plastic. We hope you take home a slower pulse and leave the valley a little better.', 'bridge'],
  ];
  const list = document.getElementById('principle-list');
  list.innerHTML = principles.map((p, i) => `<li><button class="principle pre" data-i="${i}" style="transition-delay:${i * 80}ms"><span class="principle-number">0${i + 1}</span><span>${p[0]}</span></button></li>`).join('');
  const pio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.querySelectorAll('.principle').forEach(b => b.classList.remove('pre')); pio.disconnect(); }
  }), { threshold: .15 });
  pio.observe(list);
  setTimeout(() => list.querySelectorAll('.principle').forEach(b => b.style.transitionDelay = '0ms'), 2500);
  const pf = document.getElementById('principle-float');
  // one stacked image per principle so hovering crossfades instead of swapping
  pf.innerHTML = principles.map(p => `<img src="${U(IMG[p[2]], 600, 760)}" alt="" loading="lazy">`).join('');
  const pfImgs = [...pf.children];
  let fx = innerWidth / 2, fy = innerHeight / 2, fcx = fx, fcy = fy, fOn = false;
  list.addEventListener('mouseover', e => {
    const b = e.target.closest('.principle'); if (!b) return;
    list.classList.add('has-hover');
    pfImgs.forEach((im, i) => im.classList.toggle('show', i === +b.dataset.i));
    if (!fOn) { fcx = fx; fcy = fy; }
    fOn = true; pf.classList.add('on');
  });
  list.addEventListener('mouseleave', () => { list.classList.remove('has-hover'); pf.classList.remove('on'); fOn = false; });
  addEventListener('mousemove', e => { fx = e.clientX; fy = e.clientY; });
  onFrame(() => {
    const dx = fx - fcx;
    fcx = lerp(fcx, fx, .1); fcy = lerp(fcy, fy, .1);
    pf.style.setProperty('--fx', fcx.toFixed(1) + 'px');
    pf.style.setProperty('--fy', fcy.toFixed(1) + 'px');
    pf.style.setProperty('--fr', (-4 + Math.max(-14, Math.min(14, dx * .06))).toFixed(2) + 'deg');
  });
  const pd = document.getElementById('principle-dialog');
  let pi = 0;
  const pmEls = ['pm-num', 'pm-title', 'pm-text', 'pm-img'].map(id => document.getElementById(id));
  const showP = (i, animate) => {
    pi = (i + principles.length) % principles.length;
    const [t, x, k] = principles[pi];
    const apply = () => {
      pmEls[0].textContent = String(pi + 1).padStart(2, '0');
      pmEls[1].textContent = t; pmEls[2].textContent = x;
      pmEls[3].src = U(IMG[k], 900, 1100);
    };
    animate ? swap(pmEls, apply) : apply();
  };
  list.addEventListener('click', e => { const b = e.target.closest('.principle'); if (!b) return; showP(+b.dataset.i); pf.classList.remove('on'); fOn = false; openDialog(pd); });
  pd.querySelectorAll('[data-p-nav]').forEach(b => b.addEventListener('click', () => showP(pi + +b.dataset.pNav, true)));

  /* ---------- Rooms ---------- */
  const rooms = [
    { n: 'Forest Villa', k: 'villa', d: 'A teak pavilion tucked beneath the canopy, with an open-air bath, a reading daybed and mornings that begin with birdsong.', m: [['Size', '95 m²'], ['View', 'Rainforest canopy'], ['Guests', 'Up to 2'], ['From', 'IDR 6.800.000 / night']] },
    { n: 'Teak Suite', k: 'teak', d: 'Hand-carved timber, linen in earth tones and a private terrace that catches the last of the afternoon light.', m: [['Size', '70 m²'], ['View', 'Garden courtyard'], ['Guests', 'Up to 2'], ['From', 'IDR 4.900.000 / night']] },
    { n: 'Cliff Pavilion', k: 'cliff', d: 'Our highest residence. A bed that rolls out onto the deck, so you can fall asleep to the stars over the lake.', m: [['Size', '110 m²'], ['View', 'Lake & ridge'], ['Guests', 'Up to 2'], ['From', 'IDR 9.400.000 / night']] },
    { n: 'Water House', k: 'ocean', d: 'A round room of glass and alang-alang thatch that opens on three sides to the water, with a plunge pool at the door.', m: [['Size', '120 m²'], ['View', 'Water & horizon'], ['Guests', 'Up to 3'], ['From', 'IDR 11.200.000 / night']] },
    { n: 'Stone Residence', k: 'stone', d: 'A two-bedroom home of volcanic stone and glass for families and old friends, with its own kitchen and a host on call.', m: [['Size', '180 m²'], ['View', 'Valley terraces'], ['Guests', 'Up to 4'], ['From', 'IDR 14.500.000 / night']] },
  ];
  const stack = document.getElementById('card-stack');
  stack.innerHTML = rooms.map((r, i) => `<div class="portrait-card" data-i="${i}"><img src="${U(IMG[r.k], 900, 1200)}" alt="${r.n}" loading="lazy"><span>${r.n}</span></div>`).join('');
  const cards = [...stack.children];
  let ri = 0;
  function showRoom(i, animate = true) {
    ri = (i + rooms.length) % rooms.length;
    const r = rooms[ri];
    cards.forEach((c, j) => {
      const o = (j - ri + rooms.length) % rooms.length;
      c.style.zIndex = rooms.length - o;
      const last = o === rooms.length - 1;
      c.style.transform = o === 0 ? 'translate3d(0,0,0)' : last ? 'translate3d(-70px,40px,0) rotate(-9deg) scale(.9)' : `translate3d(${o * 26}px,${o * -14}px,0) rotate(${o * 3.5}deg) scale(${1 - o * .05})`;
      c.style.transitionDelay = (last ? 0 : o * 50) + 'ms';
      c.style.filter = o === 0 ? 'none' : `brightness(${1 - o * .15})`;
      c.style.opacity = o > 3 ? 0 : 1;
    });
    const els = ['room-counter', 'room-name', 'room-desc', 'room-meta'].map(id => document.getElementById(id));
    const apply = () => {
      els[0].textContent = `Residence ${ri + 1} of ${rooms.length}`;
      els[1].textContent = r.n; els[2].textContent = r.d;
      els[3].innerHTML = r.m.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    };
    animate ? swap(els, apply) : apply();
  }
  showRoom(0, false);
  document.getElementById('room-prev').onclick = () => showRoom(ri - 1);
  document.getElementById('room-next').onclick = () => showRoom(ri + 1);
  stack.addEventListener('click', () => showRoom(ri + 1));

  /* ---------- Experiences bento ---------- */
  const exps = [
    { c: 'Dining', t: 'Tanah, the valley kitchen', k: 'dining', s: 's3 wide', x: 'An open kitchen under a tall timber roof. Our chefs cook over wood fire with what the garden and the village give us that morning.', l: ['Seasonal tasting menu, nightly', 'Breakfast served whenever you wake', 'Private dinners in the rice terraces'] },
    { c: 'Dining', t: 'Terrace by the water', k: 'terraceDine', s: 's2', x: 'Long lunches and sunset aperitifs on a shaded deck above the lake, with small plates made for sharing slowly.', l: ['Botanical cocktails from our garden', 'Natural wines and house-fermented tonics', 'Open from noon until the stars come out'] },
    { type: 'rhythm', s: 's2' },
    { c: 'Wellness', t: 'Banyu spa rituals', k: 'massage', s: 's3', x: 'Treatments drawn from Balinese healing traditions, using oils pressed from our own herbs, in pavilions open to the sound of the river.', l: ['90-minute Banyu signature ritual', 'Volcanic hot stone therapy', 'Flower baths for two'] },
    { c: 'Wellness', t: 'Sunrise yoga pavilion', k: 'yoga', s: 's2', x: 'Gentle movement, breathwork and meditation at first light, guided by resident teachers on a deck facing the eastern ridge.', l: ['Daily sunrise flow at 06:30', 'Private sessions on request', 'Sound bathing every full moon'] },
    { type: 'orb', s: 's1' },
    { c: 'Experiences', t: 'Forest bathing walks', k: 'bridge', s: 's2', x: 'Slow, guided walks through the cloud forest to waterfalls, coffee farms and hidden temples, at whatever pace feels right.', l: ['Morning walks with a local guide', 'Coffee and clove farm visits', 'Waterfall picnics'] },
    { c: 'Experiences', t: 'Infinity pool & river deck', k: 'infinity', s: 's3 wide', x: 'A spring-fed pool that seems to spill into the treetops. Loungers, cold towels and fresh coconuts appear before you think to ask.', l: ['Heated, spring-fed infinity pool', 'Riverside daybeds', 'Lantern-lit evening swims'] },
  ];
  const grid = document.getElementById('bento-grid');
  grid.innerHTML = exps.map((e, i) => {
    if (e.type === 'rhythm') return `<div class="bento rhythm ${e.s} reveal"><span class="small-label" style="color:#33503c">A day at Arunika</span><p>Days that follow the sun</p><ul id="rhythm">${[['06:00', 'Sunrise tea on your terrace'], ['06:30', 'Yoga on the eastern deck'], ['09:00', 'Breakfast, whenever you wake'], ['13:00', 'Long lunch by the water'], ['16:00', 'Banyu spa ritual'], ['19:30', 'Wood-fire dinner at Tanah']].map(([a, b]) => `<li data-h="${a}"><span>${a}</span><span>${b}</span></li>`).join('')}</ul></div>`;
    if (e.type === 'orb') return `<div class="bento orb ${e.s} reveal"><div class="orb-copy"><span class="small-label">Pause</span><p>Breathe with the valley</p></div><div class="sun-orb"></div><span class="orb-step" id="orb-step">Breathe in</span></div>`;
    return `<button class="bento ${e.s} reveal" data-i="${i}"><img src="${U(IMG[e.k], 1200, 900)}" alt="" loading="lazy"><div class="bento-label"><div><span class="small-label" style="color:#dfe8d6">${e.c}</span><b>${e.t}</b></div><span class="arrow">→</span></div></button>`;
  }).join('');
  grid.querySelectorAll('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 90 + 'ms'; io.observe(el); });
  // highlight the current moment of the day
  const nowH = new Date().getHours() * 60 + new Date().getMinutes();
  const lis = [...document.querySelectorAll('#rhythm li')];
  let cur = lis[0]; lis.forEach(li => { const [h, m] = li.dataset.h.split(':'); if (h * 60 + +m <= nowH) cur = li; });
  cur.classList.add('now');
  const step = document.getElementById('orb-step'); let inhale = true;
  setInterval(() => { if (!document.body.classList.contains('motion-paused')) { inhale = !inhale; step.textContent = inhale ? 'Breathe in' : 'Breathe out'; } }, 4000);
  const ed = document.getElementById('exp-dialog');
  grid.addEventListener('click', ev => {
    const b = ev.target.closest('button.bento'); if (!b) return;
    const e = exps[b.dataset.i];
    document.getElementById('ex-cat').textContent = e.c;
    document.getElementById('ex-title').textContent = e.t;
    document.getElementById('ex-text').textContent = e.x;
    document.getElementById('ex-list').innerHTML = e.l.map(x => `<li>${x}</li>`).join('');
    document.getElementById('ex-img').src = U(IMG[e.k], 1000, 1200);
    openDialog(ed);
  });

  /* ---------- Guest words ---------- */
  const quotes = [
    ['“For the first time in years I forgot to check the time. Arunika doesn’t feel like a hotel. It feels like being looked after by people who truly care.”', 'Clara M.', 'Stayed in the Forest Villa'],
    ['“We came for three nights and stayed for nine. The breakfasts, the silence, the walks in the mist. We still talk about it every week.”', 'Daniel & Aiko', 'Stayed in the Cliff Pavilion'],
    ['“Every detail is considered, yet nothing feels staged. It is the most relaxed kind of luxury I have ever known.”', 'Sofia R.', 'Stayed in the Water House'],
    ['“Our host Wayan remembered that my daughter loved mangoes. A bowl was waiting for her every afternoon. That’s Arunika.”', 'Priya N.', 'Stayed in the Stone Residence'],
  ];
  let qi = 0;
  const qt = document.getElementById('quote-text'), qn = document.getElementById('quote-name'), qr = document.getElementById('quote-role'), qc = document.getElementById('quote-counter');
  function showQ(i, animate = true) {
    qi = (i + quotes.length) % quotes.length;
    const apply = () => { [qt.textContent, qn.textContent, qr.textContent] = quotes[qi]; qc.textContent = `${qi + 1} / ${quotes.length}`; };
    animate ? swap([qt, qn, qr], apply) : apply();
  }
  showQ(0, false);
  document.getElementById('quote-prev').onclick = () => showQ(qi - 1);
  document.getElementById('quote-next').onclick = () => showQ(qi + 1);

  /* ---------- Orbit ---------- */
  const orbit = document.getElementById('orbit');
  const oKeys = ['forest', 'coffee', 'yoga', 'pool', 'oil', 'lakeMtn', 'salad', 'spaSet', 'white', 'woodPool', 'terrace', 'stones'];
  const oItems = oKeys.map((k, i) => {
    const el = document.createElement('div');
    el.className = 'orbit-item';
    const size = 80 + (i % 3) * 30;
    el.style.width = el.style.height = size + 'px';
    el.innerHTML = `<img src="${U(IMG[k], 260, 260)}" alt="" loading="lazy">`;
    orbit.appendChild(el);
    return { el, a: (i / oKeys.length) * Math.PI * 2, r: i % 2 ? 1 : .78, size };
  });
  let t0 = 0, spd = .0012, ocx = 0, ocy = 0, otx = 0, oty = 0;
  const joinSec = document.getElementById('stay');
  joinSec.addEventListener('pointermove', e => { const r = joinSec.getBoundingClientRect(); otx = (e.clientX - r.width / 2) * .05; oty = (e.clientY - r.top - r.height / 2) * .05; });
  joinSec.addEventListener('pointerleave', () => { otx = oty = 0; });
  onFrame(() => {
    spd = lerp(spd, paused() || reduced ? 0 : .0012 + Math.min(.01, Math.abs(scrollVel) * .0004), .05);
    t0 += spd; ocx = lerp(ocx, otx, .05); ocy = lerp(ocy, oty, .05);
    const R = Math.min(innerWidth * .42, 520);
    oItems.forEach(o => {
      const a = o.a + t0 * (o.r === 1 ? 1 : -1.3);
      const x = Math.cos(a) * R * o.r + ocx * o.r, y = Math.sin(a) * R * o.r * .72 + ocy * o.r;
      o.el.style.transform = `translate3d(${(x - o.size / 2).toFixed(1)}px,${(y - o.size / 2).toFixed(1)}px,0)`;
    });
  });

  /* ---------- Booking ---------- */
  const bd = document.getElementById('booking-dialog');
  const bf = document.getElementById('booking-form'), done = document.getElementById('booking-done');
  document.getElementById('booking-room').innerHTML = rooms.map(r => `<option>${r.n}</option>`).join('');
  const iso = d => d.toISOString().slice(0, 10);
  const today = new Date(); const tmr = new Date(Date.now() + 864e5 * 3);
  bf.in.min = iso(today); bf.out.min = iso(today); bf.in.value = iso(new Date(Date.now() + 864e5)); bf.out.value = iso(tmr);
  bf.in.addEventListener('change', () => { bf.out.min = bf.in.value; if (bf.out.value <= bf.in.value) bf.out.value = iso(new Date(new Date(bf.in.value).getTime() + 864e5)); });
  document.querySelectorAll('[data-open-booking]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    if (b.closest('.room-copy')) bf.room.value = rooms[ri].n;
    bf.hidden = false; done.hidden = true; done.classList.remove('swap-in'); openDialog(bd);
  }));
  bf.addEventListener('submit', e => {
    e.preventDefault();
    bf.classList.add('swap-out');
    setTimeout(() => { bf.hidden = true; bf.classList.remove('swap-out'); done.hidden = false; requestAnimationFrame(() => done.classList.add('swap-in')); }, 380);
  });

  /* ---------- Dialogs: animated open & close ---------- */
  function openDialog(d) { d.classList.remove('closing'); d.showModal(); lenis && lenis.stop(); }
  function closeDialog(d) {
    if (!d.open || d.classList.contains('closing')) return;
    d.classList.add('closing');
    setTimeout(() => { d.close(); d.classList.remove('closing'); }, 420);
  }
  document.querySelectorAll('dialog').forEach(d => {
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) closeDialog(d); });
    d.addEventListener('cancel', e => { e.preventDefault(); closeDialog(d); });
    d.addEventListener('close', () => { if (!document.querySelector('dialog[open]')) lenis && lenis.start(); });
  });

  /* ---------- Nav: sliding pill indicator ---------- */
  const nav = document.querySelector('.glass-nav');
  const links = [...nav.querySelectorAll('a')];
  const pill = document.createElement('span'); pill.className = 'nav-pill'; pill.setAttribute('aria-hidden', 'true'); nav.prepend(pill);
  const secs = links.map(a => document.querySelector(a.getAttribute('href')));
  let activeIdx = -1;
  const movePill = i => { const a = links[i]; if (!a.offsetWidth) return; pill.style.transform = `translateX(${a.offsetLeft}px)`; pill.style.width = a.offsetWidth + 'px'; };
  function updateNav() {
    const y = scrollY + innerHeight * .35;
    let idx = 0; secs.forEach((s, i) => { if (s.offsetTop <= y) idx = i; });
    if (idx === activeIdx) return;
    activeIdx = idx;
    links.forEach((a, i) => a.classList.toggle('active', i === idx));
    movePill(idx);
  }
  addEventListener('scroll', updateNav, { passive: true });
  addEventListener('resize', () => movePill(Math.max(0, activeIdx)));
  document.fonts && document.fonts.ready.then(() => movePill(Math.max(0, activeIdx)));
  updateNav();

  /* ---------- Scroll-linked motion: parallax images + marquee ---------- */
  const parallaxEls = [...document.querySelectorAll('.bento img, .portrait-card img')];
  const track = document.querySelector('.marquee-track');
  const mq = document.querySelector('.marquee');
  let mx = 0, mSpeed = .6, mHover = false;
  mq.addEventListener('mouseenter', () => mHover = true);
  mq.addEventListener('mouseleave', () => mHover = false);
  onFrame(() => {
    const vh = innerHeight;
    for (const img of parallaxEls) {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) continue;
      const prog = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.setProperty('--par', (prog * -40).toFixed(1) + 'px');
    }
    // marquee drifts, slows on hover, and speeds up gently with scroll velocity
    const target = paused() || reduced ? 0 : (mHover ? .12 : .6) + Math.min(6, Math.abs(scrollVel) * .35);
    mSpeed = lerp(mSpeed, target, .05);
    mx -= mSpeed;
    const half = track.scrollWidth / 2;
    if (half && -mx >= half) mx += half;
    track.style.transform = `translate3d(${mx.toFixed(2)}px,0,0)`;
  });

  /* ---------- Motion toggle ---------- */
  const mt = document.getElementById('motion-toggle');
  mt.addEventListener('click', () => {
    const on = document.body.classList.toggle('motion-paused');
    mt.textContent = on ? 'Play motion' : 'Pause motion';
  });
})();
