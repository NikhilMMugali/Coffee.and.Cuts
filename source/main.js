// Scroll drives everything: each frame reads the scroll position and works out where the cup, the cuts and the words are.

const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const span = (x, a, b) => clamp((x - a) / (b - a)), smooth = t => t * t * (3 - 2 * t);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = () => innerWidth <= 760;

// ---- scrolling ----
// The page scrolls by itself (native, so it never lags behind the finger); only the cup and the pictures glide after it.
const box = {};
const top = $('#top'), say = $('.say'), proof = $('#proof'), inside = $('#inside'), work = $('#work'), how = $('#how'), faq = $('#questions'), end = $('#end');
let W = innerWidth, V = innerHeight, keys = [];

const off = el => { const r = el.getBoundingClientRect(); return { a: r.top + scrollY, h: r.height }; };
const at = (el, p) => { const b = box[el.id]; return b.a + p * (b.h - V); };          // scroll position where a pinned section is p done

// ---- the cup's journey ----
const base = { x: 0, y: 0, r: .5, tilt: 30, spin: 0, roll: 0, open: 0, explode: 0, drop1: 1, drop2: 1, drop3: 1, hole: 0, steam: 0, shadow: 0 };
// the last cup stands in the free space of the end screen: beside "Got", or on phones between the title and the text
function lastCup(m) {
  const b = $('.end h2').getBoundingClientRect(), g = $('.go').getBoundingClientRect(), foot = end.getBoundingClientRect().bottom;
  const up = r => foot - r;                                                              // distance from the bottom of the screen at the end of the page
  if (up(b.bottom) - up(g.top) > V * .3) m = true;
  const hi = m ? up(b.bottom) : up(b.top) + V * .05, lo = m ? up(g.top) : up(b.top + b.height * .52), mid = (hi + lo) / 2;
  return { x: m ? -.05 : .30, y: mid / V * 2 - 1, r: Math.min(m ? .6 : .5, (hi - lo) / Math.min(W, V) * (m ? .95 : 1.1)) };
}
function journey() {
  const m = W <= 760, t = !m && W < 1100, tall = m || W < V;
  const hero = tall ? { x: -.02, y: m ? .10 : .13, r: m ? .60 : .47 } : { x: .465, y: .22, r: .53 * Math.min(1, W / V / 1.6) };
  const side = m ? { x: -.05, y: .16, r: .42 } : { x: t ? .45 : .40, y: -.04, r: .40 };
  const step = m ? { x: -.05, y: .30, r: .54 } : { x: -.54, y: -.27, r: t ? .4 : .5 };
  const s = how.offsetTop, li = $$('.steps li').map(e => off(e)), L = (i, f = .5) => li[i].a + li[i].h * f - V * (m ? .78 : .5);
  const K = [
    [0, { ...hero, tilt: 36, spin: -22, roll: -9, hole: 1, steam: .5 }],
    [at(top, .26), { x: 0, y: 0, r: .66, tilt: 90, spin: 0, roll: 0, hole: 1 }],
    [at(top, .36), { x: 0, y: 0, r: .70, tilt: 90, spin: 0, hole: 1 }],
    [at(top, .70), { x: 0, y: 0, r: 7, tilt: 90, spin: -40, open: 1, hole: 1 }],
    [at(top, .72), { x: 0, y: 0, r: 7, tilt: 90, spin: -40, open: 1, hole: 1, gone: 1 }],
    [box.inside.a - V * .55, { ...side, y: -2.4, tilt: 12, spin: -200, roll: 14, gone: 1 }],
    [box.inside.a - V * .54, { ...side, y: -2.4, tilt: 12, spin: -200, roll: 14 }],
    [at(inside, .02), { ...side, tilt: 24, spin: -40, roll: 0 }],
    [at(inside, .12), { ...side, tilt: 21, spin: -20, explode: 1, r: side.r * (m ? .82 : 1) }],
    [at(inside, .86), { ...side, tilt: 21, spin: 40, explode: 1, r: side.r * (m ? .82 : 1) }],
    [at(inside, .95), { ...side, tilt: 40, spin: 60 }],
    [at(inside, 1) + V * .75, { ...side, y: 2.4, tilt: 60, spin: 120 }],
    [at(inside, 1) + V * .76, { ...side, y: 2.4, tilt: 60, spin: 120, gone: 1 }],
    [box.how.a - V * .36, { ...step, y: -2.5, tilt: 40, spin: -90, drop1: 0, drop2: 0, drop3: 0, shadow: .6, gone: 1 }],
    [box.how.a - V * .35, { ...step, y: -2.5, tilt: 40, spin: -90, drop1: 0, drop2: 0, drop3: 0, shadow: .6 }],
    [L(0, m ? .3 : .58), { ...step, tilt: 52, spin: -30, drop1: 0, drop2: 0, drop3: 0, shadow: .6 }],
    [L(0, m ? .8 : .98), { ...step, tilt: 54, spin: -26, drop1: 1, drop2: 0, drop3: 0, shadow: .6 }],
    [L(1, .2), { ...step, tilt: 56, spin: -22, drop1: 1, drop2: 0, drop3: 0, shadow: .6 }],
    [L(1, .66), { ...step, tilt: 58, spin: -18, drop1: 1, drop2: 1, drop3: 0, shadow: .6 }],
    [L(2, .2), { ...step, tilt: 60, spin: -14, drop1: 1, drop2: 1, drop3: 0, shadow: .6 }],
    [L(2, .66), { ...step, tilt: 66, spin: -10, shadow: .6 }],
    [L(3, .5), { ...step, r: step.r * 1.08, tilt: 90, spin: 0, shadow: .35 }],
    [box.how.a + box.how.h - V * (m ? .75 : .8), { ...step, r: step.r * 1.08, tilt: 90, spin: 0, shadow: .35 }],
    [box.how.a + box.how.h + V * .1, { ...step, y: 2.5, tilt: 90, spin: 0, shadow: .35 }],
    [box.how.a + box.how.h + V * .11, { ...step, y: 2.5, gone: 1 }],
    [box.end.a - V * .4, { x: 0, y: -2.6, r: m ? .58 : .62, tilt: 10, spin: -220, roll: 18, gone: 1 }],
    [box.end.a - V * .39, { x: 0, y: -2.6, r: m ? .58 : .62, tilt: 10, spin: -220, roll: 18 }],
    [box.end.a + box.end.h - V, { ...lastCup(m), tilt: 38, spin: -24, roll: -8, steam: .6 }],
  ];
  if (calm) K.splice(0, 5,                                                                // less motion wanted: no dive, the cup just scrolls away
    [0, { ...hero, tilt: 36, spin: -22, roll: -9, hole: 1 }], [V, { ...hero, y: hero.y + 2, tilt: 36, spin: -22, roll: -9, hole: 1 }], [V * 1.01, { ...hero, y: hero.y + 2, gone: 1 }]);
  keys = K.map(([y, k]) => [y, { ...base, gone: 0, ...k }]).sort((a, b) => a[0] - b[0]);
}
function pose(y) {
  let i = keys.findIndex(k => k[0] > y);
  if (i === 0) return { ...keys[0][1] };
  if (i < 0) return { ...keys[keys.length - 1][1] };
  const [a, p] = keys[i - 1], [b, q] = keys[i], t = (y - a) / (b - a), e = smooth(t), o = {};
  for (const k in p) o[k] = mix(p[k], q[k], e);
  if (p.open !== q.open) o.r = p.r * Math.pow(q.r / p.r, t * t * .35 + t * .65);       // the dive speeds up evenly
  o.gone = p.gone && q.gone ? 1 : 0;
  o.hole = p.hole && q.hole;
  return o;
}

// ---- pieces ----
const canvas = $('#cup'), nav = $('.nav'), reel = $('#reel'), l1 = $('.l1'), l2 = $('.l2'), intro = $('.intro'), hint = $('.hint'), made = $('.made');
let cup = null, level = 0;
function pour() {                                                // the cup is a second file, loaded once the page can be read
  pickReel();
  const s = document.createElement('script');
  s.src = $('script[data-cup]').dataset.cup;
  // built in small steps with room to breathe between them, so a tap or scroll never has to wait
  const rest = () => new Promise(r => setTimeout(r, 30));
  s.onload = async () => { try { await rest(); const c = await window.makeCup(canvas, rest); await rest(); canvas.style.visibility = 'hidden'; const quiet = cup; cup = c; fit(); cup = quiet;
      for (const f of [.45, .3, 0]) c.draw({ ...base, ...pose(at(top, f)) }, 0, -1), await rest();     // each look drawn once, unseen: no hiccup in the first scroll
      canvas.style.visibility = ''; cup = c; layout(); born = performance.now(); } catch (e) { canvas.remove(); } };
  document.head.append(s);
}

// headings slide up line by line
for (const h of $$('h2')) {
  const parts = h.querySelector('span') ? $$('span', h).map(s => s.textContent) : h.innerHTML.split(/<br\s*\/?>/i).map(s => s.trim());
  if (h.closest('.end')) { $$('span', h).forEach((s, i) => { s.innerHTML = `<span style="--i:${i}">${s.innerHTML}</span>`; s.classList.add('rise'); }); continue; }
  h.innerHTML = parts.map((s, i) => `<span class="rise" style="--i:${i}"><span>${s}</span></span>`).join(' ');
}
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { rootMargin: '0px 0px -18% 0px' });
$$('h2').forEach(h => seen.observe(h));

const words = $('.words');
words.innerHTML = words.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const word = $$('span', words);

// films start near the screen and stop outside it
const play = v => { if (v.dataset.poster) { v.poster = v.dataset.poster; delete v.dataset.poster; } if (v.dataset.src) { v.src = v.dataset.src; delete v.dataset.src; } if (!calm) v.play().catch(() => {}); };
const films = $$('.work video'), near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.target.dataset.poster) e.target.poster = e.target.dataset.poster, delete e.target.dataset.poster; }), { rootMargin: '60% 120%' });
films.forEach(v => near.observe(v));
let live = null;
function middle() {                                              // only the film nearest the middle runs: several at once is what made this part stutter
  let best = null, d = 1e9;
  if (box.work && scrollY > box.work.a - V * .6 && scrollY < box.work.a + box.work.h) for (const v of films) {
    const r = v.getBoundingClientRect(), q = Math.abs(r.left + r.width / 2 - W / 2);
    if (r.right > 0 && r.left < W && q < d) d = q, best = v;
  }
  if (best !== live) live?.pause(), live = best, best && play(best);
}
setInterval(middle, 180);
const FILM = '?v=2';                                          // raise it when reel-wide or reel-tall changes: browsers keep films for 30 days
const pickReel = () => { const n = `assets/video/reel-${innerWidth / innerHeight < 1 ? 'tall' : 'wide'}.mp4`; if (!reel.src.includes(n)) { reel.poster = n.replace('video', 'img').replace('mp4', 'webp') + FILM; reel.src = n + FILM; if (!calm) reel.play().catch(() => {}); } };

// before and after
const cmp = $('#cmp'), cc = $('#compare'), cx = cc.getContext('2d'), wipe = $('#wipe'), tagA = $('.before'), tagB = $('.after');
let hand = null, wx = .5;
wipe.addEventListener('input', () => { hand = wipe.value / 100; });
new IntersectionObserver(([e]) => { box.cmp = e.isIntersecting; e.isIntersecting ? play(cmp) : cmp.pause(); }, { rootMargin: '20%' }).observe(cc);
function compare() {
  if (!cmp.videoWidth) return;
  const w = 720, h = 1280, k = 210, x = wx * (w + 2 * k) - k;                          // k: the slant of the logo's blades
  cx.drawImage(cmp, 720, 0, w, h, 0, 0, w, h);
  cx.save(), cx.beginPath(), cx.moveTo(-9, -9), cx.lineTo(x + k, -9), cx.lineTo(x - k, h + 9), cx.lineTo(-9, h + 9), cx.closePath(), cx.clip();
  cx.drawImage(cmp, 0, 0, w, h, 0, 0, w, h), cx.restore();
  cx.strokeStyle = '#FFF4E3', cx.lineWidth = 7, cx.beginPath(), cx.moveTo(x + k, 0), cx.lineTo(x - k, h), cx.stroke();
  cx.fillStyle = '#FFF4E3', cx.beginPath(), cx.arc(x, h / 2, 40, 0, 7), cx.fill();
  cx.fillStyle = '#A8481A';
  for (const d of [-1, 1]) cx.beginPath(), cx.moveTo(x + d * 26, h / 2), cx.lineTo(x + d * 9, h / 2 - 14), cx.lineTo(x + d * 9, h / 2 + 14), cx.fill();
  tagA.style.opacity = +(x - k > 130), tagB.style.opacity = +(x - k < 520);
}

// player
const dlg = $('#player'), full = $('video', dlg);
$$('[data-full]').forEach(b => b.addEventListener('click', () => { full.src = `assets/video/${b.dataset.full}.mp4`; full.poster = `assets/img/${b.dataset.full}.webp`; dlg.showModal(); live?.pause(), reel.pause(); full.play().catch(() => {}); }));
const shut = () => dlg.close();
$('.close').addEventListener('click', shut);
dlg.addEventListener('click', e => e.target === dlg && shut());
dlg.addEventListener('close', () => { full.pause(); full.removeAttribute('src'); full.load(); live && play(live); });

// three taps write the first message; it is copied, then Instagram opens (a chat can't be filled in from outside)
const brief = $('.brief form'), msg = $('#msg'), send = $('.note .btn'), done = $('.done'), promise = done.textContent;
let own = false;
const text = () => { const v = new FormData(brief); return `Hi coffee.and.cuts! I need ${v.get('need')} for ${v.get('who')}. I have ${v.get('have')}. What would it cost, and how do we start?`; };
const tall = () => { msg.style.height = 'auto', msg.style.height = `${msg.scrollHeight}px`; };
const write = () => { if (!own) msg.value = text(); tall(); };
brief.addEventListener('submit', e => e.preventDefault());
brief.addEventListener('change', e => { if (e.target !== msg) own = false, write(), done.textContent = promise; });
msg.addEventListener('input', () => { own = true, tall(); });
let stuck = false;                                              // copying is not allowed here: the second tap just opens the chat
send.addEventListener('click', async e => {
  if (stuck) return;
  e.preventDefault();
  try { await navigator.clipboard.writeText(msg.value); } catch { stuck = true, msg.select(), done.textContent = 'Copy the marked text, then tap the button again.'; return; }
  done.textContent = 'Copied. Now paste it in the chat.';
  setTimeout(() => { location.href = send.href; }, 900);
});
write();

// ---- layout ----
const track = $('.track'), part = $$('.parts li'), tick = $$('.ticks i'), wire = $('.wire'), steps = $$('.steps li'), zones = $$('[data-nav]'), pin = $('.inside .pin'), list = $('.parts');
let navAt = [], stepAt = [], partAt = [], wide = 0;
// picture points for the cup: a fixed budget, so a big screen costs no more than a small one
const fit = () => { const h = canvas.clientHeight || V; cup?.size(W, h, Math.min(devicePixelRatio, 1.6, Math.sqrt([1.3e6, .85e6, .5e6, .5e6][level] / (W * h)))); };
function layout() {
  W = innerWidth, V = innerHeight;
  wide = track.scrollWidth - W;
  work.style.height = W > 760 ? `${wide * .7 + V * 1.3}px` : '';
  for (const e of [top, proof, inside, work, how, end]) box[e.id] = off(e);
  box.say = off(words);
  // everything measured once here, never while scrolling
  const cut = parseFloat(getComputedStyle(inside).paddingTop) || 0;
  navAt = zones.map(e => [off(e).a + (e.classList.contains('slant') ? cut * .9 : 0) - 44, e.dataset.nav === 'light']);
  stepAt = steps.map(off);
  partAt = part.map(li => { const h = $('h3', li); return { x: list.offsetLeft + li.offsetLeft + h.offsetLeft, y: list.offsetTop + li.offsetTop + h.offsetTop, w: h.offsetWidth, h: h.offsetHeight }; });
  lastY = -1;
  fit(), journey();
  if (reel.src) pickReel();
}

// ---- every frame ----
const S = { ...base }, mouse = { x: 0, y: 0, a: 0, b: 0 };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse.x = e.clientX / W - .5, mouse.y = e.clientY / V - .5; }, { passive: true });
let last = 0, born = 0, shown = true, y = scrollY, lastY = -1, dirNav = 0, drawn = 0, gaps = 0, sum = 0, limit = .024, count = 0, odd = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const t = now / 1000, to = scrollY, gap = t - last, dt = Math.min(.05, gap);
  last = t;
  y = calm || Math.abs(to - y) < .4 || Math.abs(to - y) > V * 3 ? to : y + (to - y) * (1 - Math.exp(-dt * 15));

  // first screen
  const p = clamp((y - box.top.a) / (box.top.h - V));
  if (reel.src && !calm && !dlg.open) y < box.top.a + box.top.h ? reel.paused && reel.play().catch(() => {}) : reel.paused || reel.pause();
  if (p < 1.2 && y < box.top.a + box.top.h) {
    const o = smooth(span(p, .03, .26));
    l1.style.transform = `translate3d(${-o * W * .75}px,0,0)`, l2.style.transform = `translate3d(${o * W * .75}px,0,0)`;
    intro.style.opacity = hint.style.opacity = 1 - span(p, .01, .10);
    intro.style.visibility = p > .11 ? 'hidden' : '';
    const q = span(p, .74, .82) * (1 - span(p, 1.1, 1.2));
    made.style.opacity = q, made.style.transform = `translateY(${(1 - q) * 40}px)`;
  }

  // the cup
  const g = pose(y);
  // weak phone or old laptop: fewer pixels first, then the cup only moves when you scroll
  if (cup && !g.gone && gap < 1) {
    gaps += gap > limit, sum += gap;                             // slow pictures; one hiccup alone changes nothing
    if (++count === 24) {
      // still a steady 30 a second with far fewer pixels: the phone itself caps it (Low Power Mode), so give the sharp cup back
      if (gaps > 13 && level === 2 && limit < .03 && sum / 24 > .030 && sum / 24 < .036) level = 0, limit = .040, fit();
      else if (gaps > 13 && level < 3) level++, fit();
      gaps = count = sum = 0;
    }
  }
  // nobody scrolls: every second picture is enough (weak devices: two a second), so the fan stays quiet
  const still = y === lastY && now - born > 2400 && Math.abs(mouse.x - mouse.a) + Math.abs(mouse.y - mouse.b) < .004;
  const rest = still && (level === 3 ? t - drawn < .5 : (odd ^= 1));
  if (cup && !g.gone) {
    const age = calm ? 9 : (now - born) / 1000, e = i => { const u = span(age, .35 + i * .22, 1.05 + i * .22); return 1 - Math.pow(1 - u, 4); };
    if (age < 2.2 && p < .2) g.drop1 = e(1), g.drop2 = e(2), g.drop3 = e(3), g.r *= mix(.72, 1, e(0)), g.spin -= 70 * (1 - e(0));
    mouse.a += (mouse.x - mouse.a) * .06, mouse.b += (mouse.y - mouse.b) * .06;
    const free = clamp((90 - g.tilt) / 40);
    const idle = calm ? 0 : Math.sin(t * .8) * free;
    Object.assign(S, g, { tilt: g.tilt + mouse.b * 14 * free + idle * 1.2, spin: g.spin + mouse.a * 26 * free, roll: g.roll + idle * 1.1, y: g.y + idle * .012 });
    const ip = clamp((y - box.inside.a) / (box.inside.h - V)), on = g.explode > .55 ? Math.min(4, Math.floor(span(ip, .10, .88) * 5)) : -1;
    if (!rest) cup.draw(S, t, on), drawn = t;
    shown = true;
    if (S.hole && !rest) {
      const m = cup.mouth();
      reel.style.clipPath = m && g.r < 5.2 ? `polygon(${m.map(q => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join()})` : 'none';
    }
    wire.style.opacity = on >= 0 ? 1 : 0;
    if (on >= 0) {
      const [sx, sy] = cup.spot(on), h = partAt[on], x0 = small() ? h.x + 10 : h.x + h.w + 18, y0 = small() ? h.y - 12 : h.y + h.h * .55;
      wire.firstElementChild.setAttribute('d', small() ? `M${x0} ${y0}V${Math.min(sy, y0)}L${sx} ${sy}` : `M${x0} ${y0}H${mix(x0, sx, .45)}L${sx} ${sy}`);
      wire.lastElementChild.setAttribute('cx', sx), wire.lastElementChild.setAttribute('cy', sy);
    }
  } else {
    if (shown) cup?.clear(), shown = false;
    wire.style.opacity = 0;
    if (!cup && !calm) reel.style.clipPath = p > .7 ? 'none' : `circle(${span(p, .15, .7) * 80}%)`;      // cup still on its way, or no 3D here
    else if (g.hole || p > .7) reel.style.clipPath = 'none';
  }

  if (y !== lastY) {
    const wp = span(y, box.say.a - V * .72, box.say.a + box.say.h - V * .45);
    word.forEach((s, i) => s.classList.toggle('on', i < wp * (word.length + 1)));

    const ip = clamp((y - box.inside.a) / (box.inside.h - V)), f = span(ip, .10, .88) * 5, n = Math.min(4, Math.floor(f));
    part.forEach((e, i) => { e.classList.toggle('on', i === n), e.classList.toggle('past', i < n); });
    tick.forEach((e, i) => e.style.setProperty('--f', `${clamp(f - i) * 100}%`));

    if (W > 760) track.style.transform = `translate3d(${-span(y, box.work.a + V * .15, box.work.a + box.work.h - V * 1.12) * wide}px,0,0)`;
    steps.forEach((e, i) => { const c = stepAt[i].a - to + stepAt[i].h * (small() ? .8 : .5); e.classList.toggle('on', c > V * (small() ? .62 : .12) && c < V * .94), e.classList.toggle('past', small() && c <= V * .62); });

    nav.classList.toggle('light', (navAt.filter(q => q[0] < to).pop() || navAt[0])[1]);
    nav.classList.toggle('solid', to > V * .4);
    if (Math.abs(to - dirNav) > 12) nav.classList.toggle('away', to > dirNav && to > V * .4), dirNav = to;
    lastY = y;
  }

  if (box.cmp) {
    const auto = mix(.02, .98, smooth(span(y, box.proof.a + V * .25, box.proof.a + box.proof.h - V * 1.1)));
    if (hand !== null && Math.abs(y - (box.hy ?? y)) > V * .25) hand = null, box.hy = undefined;
    if (hand !== null && box.hy === undefined) box.hy = y;
    wx += ((hand ?? 1 - auto) - wx) * Math.min(1, dt * 11);
    if (hand === null) wipe.value = wx * 100;
    compare();
  }
}

if (calm) document.documentElement.classList.add('calm');
layout();
let wait;
new ResizeObserver(() => { clearTimeout(wait), wait = setTimeout(layout, 120); }).observe(document.body);
document.fonts?.ready.then(() => { tall(), layout(); });
addEventListener('resize', tall);
frame(performance.now());
const soon = window.requestIdleCallback || (f => setTimeout(f, 200));
if (document.readyState === 'complete') soon(pour); else addEventListener('load', () => soon(pour));
if (location.protocol === 'file:') $$('a').forEach(a => { if (a.protocol === 'file:' && /\/(#.*)?$/.test(a.getAttribute('href'))) a.href = a.href.replace(/\/(#.*)?$/, '/index.html$1'); });
window.__cup = { S, pose, keys: () => keys, box, cup: () => cup, level: () => level };
