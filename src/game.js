// ---------- Level data and text (edit these to change the game) ----------
const LEVELS = /*LEVELS*/[];
const DAILY = /*DAILY*/[];
const CHAPTERS = [ // levels 1-20 are chapters of 5, the rest are chapters of 10
  { name: 'Morning', hero: ['ambulance'], fx: 'cloud', grass: '#5fa044', pave: '#c9c2b0', tar: '#565b63' },
  { name: 'Rainy day', hero: ['bus'], fx: 'rain', grass: '#4b8a52', pave: '#a3a9ab', tar: '#464d57', tint: '#a9bdd6' },
  { name: 'Sunset', hero: ['fire engine'], fx: 'leaf', grass: '#7f9a3c', pave: '#d1b48f', tar: '#5b555c', tint: '#ffbf8c' },
  { name: 'Night', hero: ['ambulance'], fx: 'night', grass: '#4d8a4a', pave: '#b0aeb4', tar: '#565b66', tint: '#7f8bc6', night: 1 },
  { name: 'Roadworks', hero: ['fire engine', 'ambulance'], fx: 'cloud', grass: '#79a83f', pave: '#d6c7a4', tar: '#62646a' },
  { name: 'Level crossing', hero: ['ambulance', 'bus'], fx: 'petal', grass: '#69b04c', pave: '#cfc6bd', tar: '#5a5f68' },
  { name: 'Double trouble', hero: ['ambulance', 'fire engine'], fx: 'cloud', grass: '#5c9c54', pave: '#cdbfc4', tar: '#5a5868', tint: '#ffdcd2' },
  { name: 'Snow day', hero: ['bus', 'ambulance'], fx: 'snow', grass: '#cfdde4', pave: '#ccd6dc', tar: '#6b7480', tint: '#dfeaf8' },
  { name: 'Misty morning', hero: ['fire engine', 'bus'], fx: 'fog', grass: '#6f9a6a', pave: '#bcc2c0', tar: '#5d646b', tint: '#dbe6e6' },
  { name: 'Storm', hero: ['ambulance', 'fire engine'], fx: 'rain', grass: '#3f7a50', pave: '#98a0a8', tar: '#434a56', tint: '#8f9fcb', night: 1 },
  { name: 'Heatwave', hero: ['bus', 'fire engine'], fx: 'cloud', grass: '#b3a548', pave: '#e2cb97', tar: '#6b6464', tint: '#ffe9b8' },
  { name: 'Blackout', hero: ['fire engine', 'ambulance'], fx: 'night', grass: '#4a8050', pave: '#a5a4b0', tar: '#525764', tint: '#717db8', night: 1 },
];
const chapterOf = i => i < 20 ? i / 5 | 0 : 4 + ((i - 20) / 10 | 0), firstOf = c => c < 4 ? c * 5 : 20 + (c - 4) * 10, sizeOf = c => c < 4 ? 5 : 10;
const TIPS = {
  1: 'Drag vehicles forwards or back to clear a path, then press Drive out.',
  2: 'Each slide is one move. Watch the move limit at the top.',
  3: 'Stuck? Hint shows a good next move, and Undo takes one back.',
  4: 'Busy road. Wait for a red light, or use one of your two Stop traffic presses. Let the last car clear first.',
  5: 'Get out without pressing Stop traffic and you earn bonus coins.',
  8: 'New: a crossing. When it is red, nothing can drive onto it. It switches after every move.',
  9: 'Two lanes of traffic now. Check both ways.',
  13: 'Traffic is quicker here, and the lights stay red for less time.',
  16: 'Night shift. The jams are tighter, so plan a few moves ahead.',
  21: 'New: roadworks. Nothing can drive through a dug-up square.',
  31: 'New: a railway. A train comes every third move and shuts the line. The sign counts down.',
  41: 'New: two to rescue. Get both of them out, in any order.',
  51: 'Snow day. Roadworks and crossings together.',
  61: 'Trains and crossings, in the mist.',
  71: 'Two to rescue, with roadworks in the way.',
  81: 'Trains and roadworks. Watch the countdown sign.',
  91: 'The last ten. Two rescues, crossings, no street lights to spare.',
};
// Progression. Everything is earned by playing: nothing here can be bought with real money.
const PAY = { star: 10, noPress: 5, chapter: 50, medal: 25, daily: 20, streak: 5 }, TOW = 40;
const VEHICLES = [['auto', 'Suits the level', 0], ['ambulance', 'Ambulance', 0], ['fire engine', 'Fire engine', 0], ['bus', 'Bus', 0], ['police', 'Police car', 100], ['icecream', 'Ice cream van', 150], ['gritter', 'Gritter', 200], ['coastguard', 'Coastguard', 260], ['vintage', 'Vintage engine', 'Crew leader'], ['gold', 'Golden ambulance', 'Town legend']];
const PAINTS = [['std', 'Standard', '', 0], ['mint', 'Mint', '#46c79a', 60], ['orange', 'Tangerine', '#ff8a2a', 60], ['rose', 'Rose', '#f0608f', 80], ['violet', 'Violet', '#8f5fe0', 80], ['midnight', 'Midnight', '#33498c', 100], ['chrome', 'Chrome', '#c3d0da', 'Controller'], ['sun', 'Sunburst', '#ffc21a', 'Chief']];
const RANKS = [ // stars needed, name, reward
  [0, 'Trainee', {}], [10, 'Driver', { co: 30, tow: 1 }], [25, 'Senior driver', { co: 50, tow: 1 }], [45, 'Crew leader', { own: 'vintage' }], [75, 'Dispatcher', { co: 100, tow: 2 }],
  [110, 'Controller', { own: 'chrome' }], [150, 'Station officer', { co: 150, tow: 3 }], [200, 'Area commander', { co: 200, tow: 4 }], [250, 'Chief', { own: 'sun' }], [300, 'Town legend', { own: 'gold' }],
];
const nameOf = id => (VEHICLES.find(v => v[0] === id) || PAINTS.find(v => v[0] === id))[1];
const prize = r => [r.own && nameOf(r.own) + (PAINTS.some(p => p[0] === r.own) ? ' paint' : ''), r.co && r.co + ' coins', r.tow && r.tow + (r.tow > 1 ? ' tow trucks' : ' tow truck')].filter(Boolean).join(' and ');
const budget = (L, o) => ({ ...o, limit: L.par + Math.max(4, Math.ceil(L.par * .6)), two: L.par + 1 + Math.ceil(L.par * .25), presses: o.lanes ? L.h ? 3 : 2 : 0 });
const rules = i => { // how busy the road is on level i (0-based)
  const n = i + 1;
  return budget(LEVELS[i], { lanes: n < 4 ? 0 : n < 9 ? 1 : 2, speed: n < 9 ? 62 : n < 13 ? 72 : n < 17 ? 88 : n < 21 ? 98 : 78 + (n - 20) * .3, red: n < 9 ? 6 : n < 13 ? 5 : n < 21 ? 4.2 : 4.8 });
};
// ---------- Helpers ----------
const $ = id => document.getElementById(id), T = 32, W = 224, H = 312, BX = 16, BY = 104;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const LANES = [{ y: 24, d: 1 }, { y: 56, d: -1 }]; // drive on the left
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const mix = (c, f) => { const n = parseInt(c.slice(1), 16); return '#' + [16, 8, 0].map(s => { const v = n >> s & 255; return Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)).toString(16).padStart(2, '0'); }).join(''); };
const make = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; };
const box = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const slab = (g, c, x, y, w, h, ins = [3, 1, 1]) => { g.fillStyle = c; for (let i = 0; i < h; i++) { const k = ins[Math.min(i, h - 1 - i)] || 0; g.fillRect(x + k, y + i, w - 2 * k, 1); } };
// ---------- Saves (this device only) ----------
const KEY = 'jamtown.v1', FREE = ['auto', 'ambulance', 'fire engine', 'bus', 'std'];
// Achievements: id, name, how to earn it, progress so far, target. Counters live in save.c.
const threes = () => Object.values(save.l).filter(r => r.s === 3).length, calmly = () => Object.values(save.l).filter(r => r.b).length;
const chapterBest = f => Math.max(...CHAPTERS.map((_, c) => Array.from({ length: sizeOf(c) }, (_, j) => save.l[firstOf(c) + j]).filter(f).length / sizeOf(c)));
const ACH_GROUPS = [
  ['Rescues', [
    ['first', 'First rescue', 'Get a vehicle out of the jam', () => done() + save.d.all, 1], ['ten', 'Warmed up', 'Finish 10 levels', () => done(), 10], ['all', 'Night shift over', 'Finish 20 levels', () => done(), 20], ['fifty', 'Half the town', 'Finish 50 levels', () => done(), 50], ['hundred', 'Town cleared', 'Finish all 100 levels', () => done(), 100],
    ['res', 'Busy crew', 'Rescue 100 vehicles, replays included', () => save.c.res, 100], ['chapter', 'Chapter closed', 'Finish every level in a chapter', () => chapterBest(r => r) >= 1 ? 1 : 0, 1], ['tour', 'All weathers', 'Finish a level in all 12 chapters', () => CHAPTERS.filter((_, c) => Array.from({ length: sizeOf(c) }, (_, j) => save.l[firstOf(c) + j]).some(Boolean)).length, 12],
    ['zebra', 'Look both ways', 'Finish a level with a crossing', () => save.c.zebra, 1], ['cone', 'Mind the hole', 'Finish a level with roadworks', () => save.c.cone, 1], ['train', 'Right on track', 'Finish a level with a railway', () => save.c.train, 1], ['both', 'Two for one', 'Finish a level with two rescues', () => save.c.two, 1], ['both10', 'Double act', 'Finish 10 levels with two rescues', () => save.c.two, 10],
  ]],
  ['Stars', [
    ['three', 'Clean driving', 'Earn three stars on any level', threes, 1], ['three10', 'Top marks', 'Earn three stars on 10 levels', threes, 10], ['three25', 'Smooth operator', 'Earn three stars on 25 levels', threes, 25], ['three50', 'Master planner', 'Earn three stars on 50 levels', threes, 50],
    ['fifteen', 'Star collector', 'Earn 30 stars', () => stars(), 30], ['perfect', 'Shining bright', 'Earn 60 stars', () => stars(), 60], ['s150', 'Constellation', 'Earn 150 stars', () => stars(), 150], ['s300', 'Every last star', 'Earn all 300 stars', () => stars(), 300],
    ['flawless', 'Flawless', 'Earn three stars on every level in a chapter', () => chapterBest(r => r?.s === 3) >= 1 ? 1 : 0, 1], ['better', 'Second thoughts', 'Go back and improve your stars on a level', () => save.c.better, 1],
  ]],
  ['Driving skill', [
    ['gap', 'Mind the gap', 'Cross a busy road while the lights are green', () => save.c.green, 1], ['gap10', 'Nerves of steel', 'Do that on 10 levels', () => save.c.green, 10], ['calm10', 'Patient driver', 'Finish 10 busy levels without Stop traffic', calmly, 10], ['calm50', 'Zen driver', 'Finish 50 busy levels without Stop traffic', calmly, 50],
    ['solo', 'Own steam', 'Finish level 10 or later without help', () => save.c.solo, 1], ['run10', 'On a roll', 'Finish 10 in a row without a hint or tow truck', () => save.c.best, 10], ['wire', 'Down to the wire', 'Finish a level using every move allowed', () => save.c.wire, 1], ['bump', 'Bumper car', 'Bump into traffic 10 times', () => save.c.bump, 10],
  ]],
  ['Daily puzzle', [
    ['day1', 'Fresh start', 'Finish a daily puzzle', () => save.d.all, 1], ['day25', 'Regular', 'Finish 25 daily puzzles', () => save.d.all, 25], ['week', 'Every day counts', 'Reach a 7-day streak', () => save.d.best, 7], ['month', 'Part of the furniture', 'Reach a 30-day streak', () => save.d.best, 30],
  ]],
  ['Garage', [
    ['shop', 'New wheels', 'Unlock a vehicle or paint', () => save.own.length, 1], ['own6', 'Collector', 'Unlock 6 vehicles or paints', () => save.own.length, 6], ['ownall', 'Full garage', 'Unlock every vehicle and paint', () => save.own.length, VEHICLES.length + PAINTS.length - FREE.length],
    ['tow1', 'Lift off', 'Finish a level using a tow truck', () => save.c.tow, 1], ['boss', 'In charge', 'Reach the rank of Controller', () => save.rk, 5],
  ]],
];
const ACH = ACH_GROUPS.flatMap(g => g[1]);
const award = () => { // hand out anything newly earned, with its coins
  const got = ACH.filter(([id, , , val, goal]) => !save.a[id] && val() >= goal); for (const x of got) save.a[x[0]] = 1; save.co += got.length * PAY.medal; return got;
};
const COUNTS = ['res', 'zebra', 'cone', 'train', 'two', 'better', 'green', 'solo', 'run', 'best', 'wire', 'bump', 'tow']; // see ACH_GROUPS
const fresh = () => ({ v: 1, l: {}, a: {}, m: .45, s: .8, co: 0, tow: 1, own: [], veh: 'auto', paint: 'std', rk: 0, cu: 0, sk: {}, c: Object.fromEntries(COUNTS.map(k => [k, 0])), d: { last: 0, n: 0, best: 0, all: 0 } });
let save = fresh(), saveOK = true;
const count = (x, d = 0) => Number.isFinite(x) && x >= 0 && x < 1e6 ? x | 0 : d;
const clean = d => { // accept only what we expect from storage or a pasted code
  if (!d || d.v !== 1 || !d.l || typeof d.l !== 'object') return null;
  const o = fresh();
  for (let i = 0; i < LEVELS.length; i++) { const r = d.l[i]; if (r && r.s >= 1 && r.s <= 3 && r.m >= 0 && r.m < 999) { o.l[i] = { s: r.s | 0, m: Math.max(LEVELS[i].par, r.m | 0) }; if (r.b) o.l[i].b = 1; } }
  for (const [k] of ACH) if (d.a?.[k]) o.a[k] = 1;
  for (const k of ['m', 's']) if (d[k] >= 0 && d[k] <= 1) o[k] = +d[k];
  const st = Object.values(o.l).reduce((a, r) => a + r.s, 0);
  o.co = d.co === undefined ? st * PAY.star + Object.keys(o.a).length * PAY.medal : count(d.co); // saves from before coins get them now
  o.tow = count(d.tow, 1); o.rk = Math.min(RANKS.length - 1, count(d.rk)); if (RANKS[o.rk][0] > st) o.rk = 0;
  const all = [...VEHICLES.map(v => v[0]), ...PAINTS.map(p => p[0])]; if (Array.isArray(d.own)) o.own = [...new Set(d.own.filter(x => all.includes(x)))];
  const has = x => FREE.includes(x) || o.own.includes(x); if (VEHICLES.some(v => v[0] === d.veh) && has(d.veh)) o.veh = d.veh; if (PAINTS.some(p => p[0] === d.paint) && has(d.paint)) o.paint = d.paint;
  for (const k of COUNTS) o.c[k] = count(d.c?.[k]); for (const [a, k] of [['gap', 'green'], ['both', 'two'], ['solo', 'solo']]) if (o.a[a]) o.c[k] = Math.max(1, o.c[k]);
  o.cu = Math.min(LEVELS.length - 1, count(d.cu)); for (let i = 1; i < LEVELS.length; i++) if (d.sk?.[i]) o.sk[i] = 1; // cu = last level played, sk = levels opened by skipping
  if (d.d) for (const k of ['last', 'n', 'best', 'all']) o.d[k] = count(d.d[k]);
  return o;
};
try {
  const raw = localStorage.getItem(KEY); let good = null; try { good = clean(JSON.parse(raw)); } catch (e) { console.warn('Save could not be read', e); }
  if (good) save = good; else if (raw) localStorage.setItem(KEY + '.unreadable', raw); // never throw away a save we could not read
} catch { }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); saveOK = true; } catch { saveOK = false; } };
const done = () => Object.keys(save.l).length, stars = () => Object.values(save.l).reduce((a, r) => a + r.s, 0);
const open = i => i === 0 || !!save.l[i - 1] || !!save.l[i] || !!save.sk[i], owns = x => FREE.includes(x) || save.own.includes(x);
function promote() { // give every rank reward the player's stars have reached
  const got = []; while (save.rk < RANKS.length - 1 && stars() >= RANKS[save.rk + 1][0]) { const [, n, r] = RANKS[++save.rk]; save.co += r.co || 0; save.tow += r.tow || 0; if (r.own && !save.own.includes(r.own)) save.own.push(r.own); got.push(`<b>New rank: ${n}.</b> You get ${prize(r)}.`); } return got;
}
let gifts = promote(); const late = award(); if (gifts.length || late.length) store(); // late = new achievements an existing save has already earned
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const ahead = n => save.d.last > n + 1; // the clock was once set to a future date, so ignore it
const didDaily = () => save.d.last >= today() && !ahead(today()), streak = () => today() - save.d.last <= 1 && !ahead(today()) ? save.d.n : 0;
// ---------- Sound: all generated here, no audio files ----------
let ac, mGain, sGain, step = 0, nextT = 0, noiseBuf;
function audio() {
  if (ac) { if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => { }); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    mGain = ac.createGain(); sGain = ac.createGain(); mGain.connect(ac.destination); sGain.connect(ac.destination); vol();
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    setInterval(music, 90);
  } catch { ac = null; }
}
const vol = () => { if (ac) { mGain.gain.value = save.m * .32; sGain.gain.value = save.s * .6; } };
function tone(f, t, len, type = 'square', v = .2, to = f, out = sGain) {
  if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; t = ac.currentTime + t;
  o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(to, t + len); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len);
}
function hiss(t, len, v, f = 900, out = sGain) {
  if (!ac) return; const o = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); o.buffer = noiseBuf; q.type = 'bandpass'; q.frequency.value = f; t = ac.currentTime + t;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(q).connect(g).connect(out); o.start(t); o.stop(t + len);
}
const sfx = {
  slide() { hiss(0, .16, .35, 500); tone(90, 0, .12, 'triangle', .3, 70); }, bump() { tone(110, 0, .1, 'square', .16, 70); },
  tick() { tone(660, 0, .05, 'square', .1); }, light() { tone(880, 0, .07, 'square', .14); tone(587, .09, .12, 'square', .14); },
  clear() { [523, 659, 784].forEach((f, i) => tone(f, i * .08, .16, 'square', .14)); },
  siren() { for (let i = 0; i < 4; i++) tone(i % 2 ? 587 : 784, i * .32, .31, 'triangle', .22); },
  horn() { tone(330, 0, .4, 'square', .12); tone(415, 0, .4, 'square', .12); },
  crash() { hiss(0, .5, .9, 300); tone(160, 0, .35, 'sawtooth', .22, 40); },
  train() { for (const f of [311, 392, 466]) { tone(f, 0, .35, 'square', .06); tone(f, .45, .6, 'square', .06); } for (let i = 0; i < 6; i++) hiss(.2 + i * .16, .09, .4, 260); },
  tow() { tone(180, 0, .7, 'sawtooth', .1, 420); hiss(0, .5, .2, 700); }, boom() { hiss(0, .5, .35, 500); tone(120, 0, .25, 'triangle', .2, 50); },
  medal() { [784, 988, 1175, 1568].forEach((f, i) => { tone(f, i * .09, .3, 'triangle', .3); tone(f * 2, i * .09, .16, 'square', .05); }); },
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * .11, .24, 'square', .15)); },
};
const CH = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]], MEL = [76, 0, 74, 72, 0, 72, 74, 0, 72, 0, 69, 67, 0, 69, 72, 0, 69, 0, 72, 74, 0, 72, 69, 0, 71, 0, 74, 79, 0, 74, 71, 0];
const hz = n => 440 * 2 ** ((n - 69) / 12);
function music() {
  if (!ac || ac.state !== 'running' || !save.m || document.hidden) { nextT = 0; return; }
  if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
  const slow = theme().night ? .19 : .155;
  while (nextT < ac.currentTime + .25) {
    const t = nextT - ac.currentTime, c = CH[(step >> 3) % 4], n = MEL[step % 32];
    if (step % 4 === 0) tone(hz(c[0]), t, slow * 3, 'triangle', .5, hz(c[0]), mGain);
    tone(hz(c[step % 4] + 12), t, slow * .8, 'square', .07, hz(c[step % 4] + 12), mGain);
    if (n && step % 64 >= 32) tone(hz(n), t, slow * 1.6, 'square', .13, hz(n), mGain);
    if (step % 4 === 2) hiss(t, .05, .25, 6000, mGain); if (step % 8 === 4) hiss(t, .1, .35, 1400, mGain);
    step++; nextT += slow;
  }
}
// ---------- Pixel art: drawn in code at two pixels per unit, facing up, lit from the top left ----------
const px2 = (w, h, f) => make(w * 2, h * 2, g => { g.scale(2, 2); f(g); });
const half = n => Math.round(n * 2) / 2;
function round(g, c, x, y, w, h, r = 4, b = r) { // rounded block: r = front corners, b = back corners
  g.fillStyle = c; for (let i = 0; i < h; i += .5) { const q = i < r ? r : h - i - .5 < b ? b : 0, d = i < r ? i : h - i - .5, k = q ? half(q - Math.sqrt(Math.max(0, q * q - (q - d - .25) ** 2))) : 0; g.fillRect(x + k, y + i, w - 2 * k, .5); }
}
function trap(g, c, y, h, a, b) { g.fillStyle = c; for (let i = 0; i < h; i += .5) { const w = half(a + (b - a) * i / h); g.fillRect(16 - w, y + i, w * 2, .5); } }
function wheels(g, x, w, ys) { for (const y of ys) { round(g, '#14171b', x - 1, y, 3, 8, 1); round(g, '#14171b', x + w - 2, y, 3, 8, 1); box(g, '#3a4047', x - 1, y + 2, .5, 4); } }
function shell(g, c, y, h, x = 5, w = 22, r = 5, b = 4) { // body with a soft roll of light across it
  round(g, mix(c, .32), x, y, w, h, r, b); round(g, mix(c, .8), x + .5, y + .5, w - 1, h - 1, r, b); round(g, c, x + .5, y + .5, w - 3, h - 2, r, b);
  round(g, mix(c, 1.22), x + 1, y + 1, 3.5, h - 3, 3, 2); box(g, mix(c, 1.6), x + 1.5, y + 6, .5, h - 13); box(g, mix(c, .62), x + w - 2, y + 5, 1, h - 10); box(g, mix(c, 1.35), x + 5, y + 1, w - 11, .5); box(g, mix(c, .6), x + 4, y + h - 1.5, w - 8, .5);
}
function screen(g, y, h, a, b) { trap(g, '#0d1c26', y, h, a + .5, b + .5); trap(g, '#1f3e50', y + .5, h - 1, a, b); g.save(); g.beginPath(); g.rect(16 - Math.min(a, b), y + .5, Math.min(a, b) * 2, h - 1); g.clip(); g.fillStyle = '#5b9ab8'; for (let i = 0; i < h; i += .5) g.fillRect(12 - i, y + i, 3, .5); g.fillStyle = '#a5d3e6'; for (let i = 0; i < h; i += .5) g.fillRect(16.5 - i, y + i, 1, .5); g.restore(); }
function ends(g, y, h, x = 5, w = 22) { const e = y + h; for (const s of [0, 1]) { const a = s ? x + w - 6.5 : x + 1.5; box(g, '#7d7a68', a, y + 1, 5, 2.5); box(g, '#fff8d2', a + .5, y + 1, 4, 2); box(g, '#fff', a + (s ? 2.5 : 1), y + 1, 1.5, 1); box(g, '#5d0d0b', a, e - 3, 5, 2); box(g, '#e02c22', a + .5, e - 3, 4, 1.5); box(g, '#ff9a5c', a + (s ? 3.5 : .5), e - 3, 1, 1.5); } box(g, '#1b1f24', 12, y + .5, 8, 1.5); box(g, '#f4f4ee', 13.5, y + .5, 5, 1); box(g, '#1b1f24', 12, e - 2, 8, 1.5); box(g, '#ffd21f', 13.5, e - 2, 5, 1); }
const mirrors = (g, c, y, x = 5, w = 22) => { for (const a of [x - 2, x + w]) { box(g, mix(c, .35), a, y, 2, 3.5); box(g, mix(c, 1.1), a, y + .5, 1.5, 2); } };
const roof = (g, c, x, y, w, h, r = 2) => { round(g, mix(c, .7), x, y, w, h, r); round(g, mix(c, 1.12), x, y, w - 1, h - 1, r); round(g, mix(c, 1.3), x + 1, y + 1, w * .38, h - 3, r); box(g, mix(c, 1.7), x + 2, y + 2, 1, h - 7); };
const ribs = (g, c, x, y, w, h, s) => { for (let a = y; a < y + h; a += s) { box(g, mix(c, .8), x, a, w, .5); box(g, mix(c, 1.35), x, a + .5, w, .5); } };
const ART = {
  car(g, c, h) { wheels(g, 5, 22, [9, h - 19]); shell(g, c, 3, h - 6); box(g, mix(c, .72), 9.5, 6, .5, 9); box(g, mix(c, 1.35), 10, 6, .5, 9); box(g, mix(c, .72), 22, 6, .5, 9); trap(g, mix(c, .55), 15.5, 1, 9.5, 9.5); screen(g, 16.5, 7, 9.5, 7.5); box(g, '#132733', 6.5, 24, 1.5, 7.5); box(g, '#132733', 6.5, 32.5, 1.5, 7); box(g, '#132733', 24, 24, 1.5, 7.5); box(g, '#132733', 24, 32.5, 1.5, 7); roof(g, c, 8, 23.5, 16, 17); screen(g, 41, 5, 7.5, 9); box(g, mix(c, .7), 8, 49, 16, .5); box(g, mix(c, 1.3), 8, 49.5, 15, .5); mirrors(g, c, 18.5); ends(g, 3, h - 6); },
  hatch(g, c, h) { wheels(g, 5, 22, [10, h - 20]); shell(g, c, 5, h - 10, 5, 22, 6, 5); box(g, mix(c, .72), 10, 8, .5, 7); box(g, mix(c, .72), 21.5, 8, .5, 7); screen(g, 16, 7.5, 10, 8); box(g, '#132733', 6.5, 24, 1.5, 19); box(g, mix(c, .8), 6.5, 33, 1.5, 1); box(g, '#132733', 24, 24, 1.5, 19); box(g, mix(c, .8), 24, 33, 1.5, 1); roof(g, c, 8, 23, 16, 23); round(g, '#17242d', 11, 26, 10, 9, 1.5); round(g, '#2f5265', 11.5, 26.5, 9, 8, 1.5); box(g, '#7fb4cb', 12.5, 27.5, 1.5, 5); screen(g, 47, 5.5, 8, 9.5); mirrors(g, c, 18); ends(g, 5, h - 10); },
  taxi(g, c, h) { ART.car(g, '#30353d', h); round(g, '#7a4300', 10.5, 24, 11, 5, 1); round(g, '#ff9d1e', 11, 24.5, 10, 4, 1); box(g, '#ffe6b0', 13, 25.5, 6, 2); },
  van(g, c, h) { wheels(g, 4, 24, [8, h - 18]); shell(g, c, 3, h - 6, 4, 24, 5, 2); trap(g, mix(c, .55), 7.5, 1, 10, 10); screen(g, 8.5, 7.5, 10.5, 9); box(g, '#132733', 5, 17, 1.5, 6); box(g, '#132733', 25.5, 17, 1.5, 6); roof(g, c, 6.5, 17, 19, h - 25, 2); ribs(g, c, 9, 24, 14, h - 35, 5); box(g, mix(c, .55), 15.5, h - 7, 1, 3); mirrors(g, c, 11, 4, 24); ends(g, 3, h - 6, 4, 24); },
  pickup(g, c, h) { wheels(g, 5, 22, [9, h - 19]); shell(g, c, 3, h - 6, 5, 22, 5, 2); box(g, mix(c, .72), 10, 6, .5, 7); box(g, mix(c, .72), 21.5, 6, .5, 7); screen(g, 13.5, 6.5, 9.5, 8); roof(g, c, 8, 19.5, 16, 10); screen(g, 29.5, 2.5, 7.5, 8); round(g, '#1f1d1c', 7.5, 33.5, 17, 24, 1); box(g, '#3a3633', 8, 34, 16, 23); ribs(g, '#4a4541', 8, 36, 16, 20, 3); const crate = (x, y, w, q, k) => { box(g, 'rgba(0,0,0,.4)', x + 1, y + 1, w, q); box(g, mix(k, .6), x, y, w, q); box(g, k, x + .5, y + .5, w - 1, q - 1); box(g, mix(k, 1.4), x + .5, y + .5, w - 1, .5); box(g, mix(k, .7), x + .5, y + q / 2, w - 1, .5); box(g, mix(k, .7), x + w / 2, y + .5, .5, q - 1); }; crate(9, 35.5, 7, 9, '#c4945a'); crate(17, 36.5, 6, 7, '#d8ab6c'); crate(10, 46, 12, 9, '#a9783f'); mirrors(g, c, 15); ends(g, 3, h - 6); },
  lorry(g, c, h) { wheels(g, 4, 24, [8, h - 32, h - 21]); shell(g, c, 3, 25, 4, 24, 4, 2); screen(g, 6.5, 6.5, 10.5, 9.5); roof(g, c, 7, 14, 18, 11); box(g, mix(c, .5), 10, 16, 12, 2); box(g, '#1d2126', 8, 27.5, 16, 4); box(g, '#59636c', 10, 28, 2, 3); round(g, '#5d666f', 3, 30.5, 26, h - 33.5, 1); round(g, '#dfe4e7', 3.5, 31, 24.5, h - 35, 1); box(g, '#f7f9fa', 4, 31.5, 8, h - 36.5); box(g, '#b9c2c8', 27, 32, 1.5, h - 36); ribs(g, '#ccd3d7', 4, 36, 24, h - 43, 5); round(g, mix(c, .6), 9, 42, 14, 34, 1.5); round(g, c, 9.5, 42.5, 13, 33, 1.5); box(g, mix(c, 1.35), 10.5, 44, 2, 30); box(g, '#fff', 13.5, 48, 6, 2); box(g, '#fff', 13.5, 52, 6, 16); box(g, c, 15, 54, 3, 12); mirrors(g, c, 9, 4, 24); for (const x of [6, 21]) { box(g, '#fff8d2', x, 4, 5, 2); box(g, '#e02c22', x, h - 5, 5, 1.5); } box(g, '#ffd21f', 13.5, h - 5, 5, 1); },
  decker(g, c, h) { const r = '#cf2420'; wheels(g, 4, 24, [11, h - 22]); shell(g, r, 3, h - 6, 4, 24, 4, 3); screen(g, 4.5, 5, 10, 10); round(g, '#8f8a7d', 6.5, 12, 19, h - 20, 3); round(g, '#ece8dd', 6.5, 12, 18, h - 21, 3); round(g, '#fbf9f2', 7.5, 13, 7, h - 24, 3); ribs(g, '#ddd8ca', 8, 28, 16, h - 44, 15); round(g, '#6c767d', 11, 37, 10, 13, 1); round(g, '#a7b1b7', 11.5, 37.5, 8.5, 11.5, 1); ribs(g, '#8d989f', 12.5, 40, 7, 8, 2); round(g, '#7c868c', 12, 66, 8, 8, 1); round(g, '#c3cbd0', 12.5, 66.5, 6.5, 6.5, 1); mirrors(g, r, 8, 4, 24); ends(g, 3, h - 6, 4, 24); },
  logs(g, c, h) { wheels(g, 4, 24, [8, h - 31, h - 20]); shell(g, c, 3, 23, 4, 24, 4, 2); screen(g, 6.5, 6, 10.5, 9.5); roof(g, c, 7, 13.5, 18, 10); box(g, '#22262b', 5, 26, 22, h - 30); for (let i = 0; i < 4; i++) { const k = ['#8f5e35', '#a87242', '#83552f', '#9b683b'][i], x = 5.5 + i * 5.3, q = 28 + (i % 2) * 2; round(g, mix(k, .5), x, q, 5, h - 35, 1); round(g, k, x, q, 4.5, h - 36, 1); box(g, mix(k, 1.35), x + 1, q + 1, 1, h - 39); for (let y = q + 6; y < h - 12; y += 11 + i) box(g, mix(k, .65), x + 2, y, .5, 5); box(g, '#dcb484', x + .5, h - 9, 3.5, 1.5); } for (const y of [44, 72]) { box(g, '#4a4f55', 4.5, y, 23, 2.5); box(g, '#e8ecee', 4.5, y, 23, 1); } mirrors(g, c, 9, 4, 24); ends(g, 3, h - 6, 4, 24); },
  ambulance(g, c, h) { const y = c || '#ffd91c'; wheels(g, 4, 24, [8, h - 18]); shell(g, y, 2, h - 4, 4, 24, 5, 2); trap(g, mix(y, .6), 6.5, 1, 10, 10); screen(g, 7.5, 7, 10.5, 9); for (let q = 17; q < h - 8; q += 5) { box(g, '#0c6b34', 4.5, q, 2.5, 2.5); box(g, '#14994c', 4.5, q, 2.5, 1); box(g, '#0c6b34', 25, q + 2.5, 2.5, 2.5); } roof(g, c ? mix(c, 1.35) : '#fbe878', 7.5, 16.5, 17, h - 25, 2); round(g, '#fffbe6', 10.5, 27, 11, 17, 1.5); box(g, '#0c6b34', 14, 29, 4, 13); box(g, '#0c6b34', 11.5, 33.5, 9, 4); box(g, '#1fae5b', 14, 29, 1, 13); box(g, '#1fae5b', 11.5, 33.5, 9, 1); round(g, '#c9b95e', 12, 47, 8, 5, 1); ribs(g, '#e6d66e', 12.5, 48, 7, 3, 1.5); mirrors(g, y, 10.5, 4, 24); ends(g, 2, h - 4, 4, 24); },
  bus(g, c, h) { c = c || '#1c8ee0'; wheels(g, 4, 24, [9, h - 19]); shell(g, c, 2, h - 4, 4, 24, 4, 3); screen(g, 3.5, 6.5, 10, 10.5); round(g, '#c7d2d9', 7, 12, 18, h - 20, 2); round(g, '#fff', 7, 12, 17, h - 21, 2); box(g, '#ff7a1a', 7, 15, 17.5, 2.5); box(g, '#ffa45e', 7, 15, 17.5, .5); box(g, '#ff7a1a', 7, h - 14, 17.5, 2.5); for (const q of [21, 37]) { round(g, '#7d8e99', 11, q, 10, 11, 1.5); round(g, '#b7c6cf', 11.5, q + .5, 8.5, 9.5, 1.5); ribs(g, '#98a9b3', 12.5, q + 2.5, 6.5, 6, 2); } mirrors(g, c, 7, 4, 24); ends(g, 2, h - 4, 4, 24); },
  'fire engine'(g, c, h) { const r = c || '#dc211b'; wheels(g, 4, 24, [8, h - 18]); shell(g, r, 2, h - 4, 4, 24, 4, 2); screen(g, 5, 6.5, 10.5, 9.5); roof(g, r, 7, 12.5, 18, 6); for (let q = 20; q < h - 7; q += 5) { box(g, '#ffe135', 4.5, q, 2.5, 2.5); box(g, '#ffe135', 25, q, 2.5, 2.5); } round(g, '#59636b', 7.5, 19.5, 17, h - 27, 1); round(g, '#87929a', 8, 20, 15.5, h - 28.5, 1); box(g, 'rgba(0,0,0,.35)', 11.5, 21, 11.5, h - 30); for (let q = 22; q < h - 10; q += 3.5) { box(g, '#aeb8be', 11, q, 10, 1.5); box(g, '#f3f6f7', 11, q, 10, .5); } for (const x of [10.5, 19.5]) { box(g, '#c5ced3', x, 20.5, 2, h - 30); box(g, '#fff', x, 20.5, .5, h - 30); } round(g, '#8e1512', 21.5, 42, 3, 9, 1); mirrors(g, r, 8.5, 4, 24); ends(g, 2, h - 4, 4, 24); },
  police(g, c, h) { ART.car(g, c || '#eef1f4', h); for (let q = 17; q < h - 14; q += 5) { box(g, '#1b4fb5', 5.5, q, 2.5, 2.5); box(g, '#ffe135', 5.5, q + 2.5, 2.5, 2.5); box(g, '#ffe135', 24, q, 2.5, 2.5); box(g, '#1b4fb5', 24, q + 2.5, 2.5, 2.5); } box(g, '#1b4fb5', 11, 50, 10, 4); },
  coastguard(g, c, h) { ART.pickup(g, c || '#1f4fa3', h); for (let q = 14; q < h - 8; q += 5) { box(g, '#ffe135', 5.5, q, 1.5, 3); box(g, '#ffe135', 25, q, 1.5, 3); } round(g, '#1f1d1c', 8, 34, 16, 23, 1); round(g, '#ff7a1a', 9.5, 36, 13, 13, 6.5); for (const [x, y] of [[15, 36], [15, 46.5], [9.5, 41.500], [20, 41.500]]) box(g, '#fff', x, y, 2.5, 2.5); round(g, '#1f1d1c', 13, 39.500, 6, 6, 3); box(g, '#d8c59a', 9, 51, 14, 4); },
  gritter(g, c, h) { const r = c || '#f08a1c'; wheels(g, 4, 24, [8, h - 18]); shell(g, r, 2, h - 4, 4, 24, 4, 2); screen(g, 6, 6.5, 10.5, 9.5); roof(g, r, 7, 13.5, 18, 6); round(g, mix(r, .45), 6, 21, 20, 33, 1); round(g, '#4c5157', 7.5, 22.5, 17, 30, 1); for (let i = 0; i < 260; i++) box(g, ['#c9a77c', '#b08a5e', '#dcc09a', '#9a7650'][i % 4], 8 + i * 7 % 32 / 2, 23 + i * 13 % 57 / 2, 1, 1); for (let x = 5; x < 27; x += 4) { box(g, '#ffe135', x, h - 9, 2, 4); box(g, '#c8201c', x + 2, h - 9, 2, 4); } mirrors(g, r, 8.5, 4, 24); ends(g, 2, h - 4, 4, 24); },
  icecream(g, c, h) { const r = c || '#ff9cc4'; ART.van(g, r, h); round(g, '#d8d2c4', 7.5, 18, 17, 36, 2); round(g, '#fffaf0', 7.5, 18, 16, 35, 2); for (let y = 19; y < 52; y += 6) box(g, mix(r, 1.3), 7.5, y, 2.5, 3); for (let i = 0; i < 26; i++) { const w = 6 - i / 26 * 5.5; box(g, i % 4 < 2 ? '#d99a4e' : '#b87a34', 16 - w, 36 + i / 2, w * 2, .5); } round(g, mix(r, .85), 9.5, 26, 13, 11, 5.5); round(g, r, 9.5, 26, 12, 10, 5); round(g, '#fff', 12, 22, 8.5, 8, 4); round(g, '#e2504a', 14.5, 20, 4, 4, 2); },
  vintage(g, c, h) { const r = c || '#8e1a22'; ART['fire engine'](g, r, h); for (const x of [10.5, 19.5]) { box(g, '#b98a2a', x, 20.5, 2, h - 30); box(g, '#ffe08a', x, 20.5, .5, h - 30); } for (let q = 22; q < h - 10; q += 3.5) box(g, '#e0b04a', 12.5, q, 7, 1.5); box(g, '#ffd76a', 6, 3, 20, 1.5); round(g, '#ffd76a', 6, 3, 5, 4, 2); round(g, '#ffd76a', 21, 3, 5, 4, 2); },
  gold(g, c, h) { ART.ambulance(g, c || '#e7ab1d', h); for (const [x, y] of [[8, 20], [22, 26], [9, 45], [21, 50], [14, 23]]) { box(g, '#fff', x, y, .5, 2.5); box(g, '#fff', x - 1, y + 1, 2.5, .5); } },
};
const COLS = ['#e2504a', '#2f7fd0', '#e9e7de', '#33a197', '#8b93a0', '#ea8a24', '#7d57c2', '#d9c594', '#33568c'], cache = {};
function sprite(kind, col, len) {
  const id = kind + col + len; if (cache[id]) return cache[id];
  const h = len * T, art = px2(T, h, g => ART[kind](g, col, h));
  return cache[id] = { art, h, flipArt: px2(T, h, g => { g.translate(T, 0); g.scale(-1, 1); ART[kind](g, col, h); }), // lit from the other side
    sh: px2(T, h, g => { g.drawImage(art, 0, 0, T, h); g.globalCompositeOperation = 'source-in'; box(g, '#0a1020', 0, 0, T, h); }) };
}
const COG = '#d9dee3';
const LOCO = px2(74, 26, g => { round(g, '#0e1a14', 0, 1, 72, 24, 3, 3); round(g, '#1f7a4a', 1, 2, 70, 22, 3, 3); box(g, '#48b27a', 2, 3, 66, 1.5); box(g, '#134d2f', 2, 21, 68, 2); round(g, '#ffd21f', 62, 2.5, 9, 21, 3); round(g, '#17303f', 55, 5, 7, 16, 1); for (let i = 0; i < 5; i += .5) box(g, '#6fb0cc', 56 + i, 8 + i, .5, 3); round(g, '#17603a', 8, 6, 42, 14, 2); for (let x = 12; x < 48; x += 6) { round(g, '#0f4227', x, 8, 4, 10, 1); box(g, '#58c78c', x, 8, .5, 10); } box(g, '#fff6c9', 70, 5, 2, 4); box(g, '#fff6c9', 70, 17, 2, 4); });
const WAGON = [['#a9543a', '#2b2320'], ['#3f6fa8', '#cfa24f'], ['#8b93a0', '#7a5230']].map(([c, load]) => px2(60, 26, g => { box(g, '#1c2024', 0, 11, 60, 4); round(g, mix(c, .4), 3, 1, 54, 24, 1); round(g, c, 4, 2, 52, 21, 1); round(g, mix(load, .5), 7, 5, 46, 16, 1); for (let i = 0; i < 420; i++) box(g, mix(load, .7 + i % 7 * .12), 7.500 + i * 17 % 88 / 2, 5.500 + i * 29 % 29 / 2, 1.5, 1); box(g, mix(c, 1.5), 4, 2, 52, 1); }));
const TRAIN = 74 + 3 * 60;
const pick = (len, i) => len === 3 ? sprite(['lorry', 'decker', 'logs'][i % 3], COLS[(i * 5 + 1) % COLS.length], 3) : sprite(['car', 'hatch', 'van', 'pickup', 'car', 'taxi', 'hatch'][i % 7], COLS[(i * 2 + 1) % COLS.length], 2);
const glow = (r, c) => make(r * 2, r * 2, g => { const q = g.createRadialGradient(r, r, 1, r, r, r); q.addColorStop(0, c); q.addColorStop(1, 'transparent'); box(g, q, 0, 0, r * 2, r * 2); });
const LAMP = glow(50, 'rgba(255,205,120,.6)'), BLUE = glow(26, 'rgba(60,130,255,.85)'), REDG = glow(9, 'rgba(255,50,30,.9)'), GRNG = glow(9, 'rgba(60,255,150,.8)'), AMBG = glow(9, 'rgba(255,170,30,.9)'), CLOUD = glow(70, 'rgba(10,25,45,.2)'), MIST = glow(80, 'rgba(236,242,244,.3)');
const BEAM = make(44, 52, g => { const q = g.createLinearGradient(0, 52, 0, 0); q.addColorStop(0, 'rgba(255,240,190,.55)'); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.beginPath(); g.moveTo(14, 52); g.lineTo(30, 52); g.lineTo(44, 0); g.lineTo(0, 0); g.fill(); });
function leafy(r, c) { // a tree crown built from many small leaves
  return px2(r * 2 + 4, r * 2 + 4, g => { const m = r + 2; for (const [n, q, f, o] of [[90, 1, .5, 0], [90, .88, .75, .6], [80, .72, 1, 1.4], [46, .5, 1.25, 2.4], [16, .3, 1.55, 3.2]]) for (let i = 0; i < n * r / 11; i++) { const a = rnd() * 6.3, d = Math.sqrt(rnd()) * r * q, s = 1.5 + rnd() * 1.5; round(g, mix(c, f * (.93 + rnd() * .14)), half(m - o + Math.cos(a) * d - s / 2), half(m - o + Math.sin(a) * d - s / 2), half(s), half(s), .5); } });
}
let ground, trees = [];
function paint() { // the fixed background for this level
  const C = theme(), XS = exits(), wet = C.fx === 'rain'; seed = 99 + (day ? day.n % 200 + 300 : cur) * 7; trees = [];
  const seg = (a, b, pad, f) => { let x = a; for (const e of [...XS].sort((p, q) => p - q)) { if (e - pad > x) f(x, e - pad - x); x = Math.max(x, e + T + pad); } if (b > x) f(x, b - x); }; // everything along an edge except the openings
  ground = px2(W, H, g => {
    const kerb = mix(C.pave, 1.45), kd = mix(C.pave, .5), tar = (x, y, w, h) => { box(g, C.tar, x, y, w, h); for (let i = 0; i < w * h / 7; i++) box(g, mix(C.tar, .84 + rnd() * .36), x + half(rnd() * (w - 1)), y + half(rnd() * (h - .5)), rnd() < .3 ? 1 : .5, .5); };
    const crack = (x, y, n) => { let a = rnd() * 6; for (let i = 0; i < n; i++) { a += rnd() * 1.4 - .7; x += Math.cos(a) * 1.2; y += Math.sin(a) * 1.2; box(g, mix(C.tar, .66), half(x), half(y), 1, .5); box(g, mix(C.tar, 1.2), half(x), half(y) + .5, .5, .5); } };
    for (let y = 88, r = 0; y < H; y += 8, r++) for (let x = r % 2 ? -7 : 0; x < W; x += 14) { const c = mix(C.pave, .92 + rnd() * .14); box(g, mix(C.pave, .74), x, y, 14, 8); box(g, c, x + .5, y + .5, 13.5, 7.5); box(g, mix(c, 1.35), x + .5, y + .5, 13, .5); for (let i = 0; i < 4; i++) box(g, mix(c, .9), x + 1 + half(rnd() * 11), y + 1 + half(rnd() * 5), 1, .5); }
    box(g, C.grass, 0, 0, W, 20); for (let i = 0; i < 1500; i++) box(g, mix(C.grass, .75 + rnd() * .55), half(rnd() * W), half(rnd() * 19), .5, 1 + rnd() | 0 || .5); for (let i = 0; i < 26; i++) { const x = half(rnd() * W), y = 2 + half(rnd() * 16), c = ['#fff', '#ffd94a', '#ff9ec2'][i % 3]; box(g, c, x, y, 1.5, .5); box(g, c, x + .5, y - .5, .5, 1.5); }
    box(g, mix(C.pave, .95), 0, 20, W, 4); box(g, kerb, 0, 21.5, W, 1); box(g, kd, 0, 23.5, W, .5); for (let x = 0; x < W; x += 12) box(g, mix(C.pave, .7), x, 20, .5, 3);
    tar(0, 24, W, 64); for (const hx of XS) { tar(hx - 2, 0, T + 4, 24); tar(hx - 2, 88, T + 4, 16); } tar(BX, BY, 192, 192);
    for (const y of [30, 45, 62, 77]) { g.globalAlpha = .1; box(g, '#000', 0, y, W, 5); g.globalAlpha = 1; }
    for (let i = 0; i < 6; i++) crack(BX + 10 + rnd() * 170, BY + 10 + rnd() * 170, 14); crack(rnd() * 200, 40, 12);
    for (let i = 0; i < 6; i++) { g.globalAlpha = .13; const x = BX + 12 + rnd() * 160, y = BY + 12 + rnd() * 165; round(g, '#05070a', half(x), half(y), 9, 7, 3); round(g, '#05070a', half(x + 5), half(y + 4), 6, 5, 2.5); g.globalAlpha = 1; }
    const lid = (x, y) => { round(g, mix(C.tar, .55), x, y, 10, 10, 5); round(g, mix(C.tar, 1.12), x + .5, y + .5, 9, 9, 4.5); for (let i = 2; i < 9; i += 1.5) box(g, mix(C.tar, .7), x + 2, y + i, 6, .5); }; lid(BX + 91, BY + 91); lid((XS[0] + 96) % 190, 66);
    seg(0, W, 3, (x, w) => { box(g, kerb, x, 88, w, 1.5); box(g, kd, x, 89.5, w, .5); }); for (const hx of XS) for (const x of [hx - 3.5, hx + T + 2]) { box(g, kerb, x, 88, 1.5, 16); box(g, kerb, x, 0, 1.5, 23); }
    seg(BX - 2.5, BX + 193, 2, (x, w) => { box(g, kerb, x, BY - 2.5, w, 1.5); box(g, kd, x, BY - 1, w, 1); }); box(g, kerb, BX - 2.5, BY - 2, 1.5, 196); box(g, kd, BX - 1, BY - 1, 1, 194); box(g, kerb, BX + 192, BY - 2, 2, 196); box(g, kerb, BX - 1, BY + 192, 195, 2); for (let y = BY; y < BY + 192; y += 16) { box(g, kd, BX - 2.5, y, 1.5, .5); box(g, mix(C.pave, .8), BX + 192, y, 2, .5); } for (let x = BX; x < BX + 192; x += 16) box(g, mix(C.pave, .8), x, BY + 192, .5, 2);
    for (let i = 0; i < 5; i++) { g.globalAlpha = .13 - i * .024; seg(BX, BX + 192, 2, (x, w) => box(g, '#000', x, BY + i, w, 1)); box(g, '#000', BX + i, BY, 1, 192); } g.globalAlpha = 1;
    g.globalAlpha = .42; for (let x = 1; x < 6; x++) for (let y = 1; y < 6; y++) { box(g, '#fff', BX + x * T - 3, BY + y * T - .5, 6, 1); box(g, '#fff', BX + x * T - .5, BY + y * T - 3, 1, 6); } g.globalAlpha = 1;
    const worn = (c, x, y, w, h) => { box(g, c, x, y, w, h); for (let i = 0; i < w * h / 7; i++) box(g, mix(C.tar, 1.1), x + half(rnd() * (w - .5)), y + half(rnd() * (h - .5)), .5, .5); };
    for (let x = 4; x < W; x += 20) if (XS.every(hx => x + 10 < hx - 3 || x > hx + T + 3)) worn('#eef0ea', x, 55, 10, 2);
    for (const hx of XS) { g.save(); g.beginPath(); g.rect(hx, 25, T, 62); g.clip(); g.strokeStyle = '#eec21a'; g.lineWidth = 1.3; for (let i = -70; i < 110; i += 10.6) { g.beginPath(); g.moveTo(hx + i, 24); g.lineTo(hx + i + 64, 88); g.moveTo(hx + i, 88); g.lineTo(hx + i + 64, 24); g.stroke(); } g.lineWidth = 1.5; g.strokeRect(hx + 1, 26, T - 2, 60); g.restore(); for (let i = 0; i < 260; i++) box(g, mix(C.tar, 1.05), hx + half(rnd() * 31), 25 + half(rnd() * 61), 1, .5); worn('#fff', hx + 2, 92, 28, 2); worn('#fff', hx + 2, 96, 28, 2); }
    worn('#fff', X0() - 5.5, 26, 3, 28); worn('#fff', X1() + T + 2.5, 58, 3, 28);
    if (L.r) { const y = BY + L.r[0] * T; box(g, '#5f564c', 0, y + 2, W, 28); for (let i = 0; i < 2600; i++) box(g, ['#7d7265', '#4b443c', '#988c7c', '#6a6055'][i % 4], half(rnd() * W), y + 2 + half(rnd() * 27), 1, .5 + (i % 3 ? 0 : .5)); for (let x = 1; x < W; x += 8) { box(g, 'rgba(0,0,0,.35)', x + .5, y + 6, 4, 21); box(g, '#6b4d34', x, y + 5, 4, 21); box(g, '#8a6849', x, y + 5, 4, .5); } for (const q of [9, 21]) { box(g, 'rgba(0,0,0,.4)', 0, y + q + 1.5, W, 1); box(g, '#8f999f', 0, y + q, W, 1.5); box(g, '#eef3f5', 0, y + q, W, .5); } }
    for (const [cx, cy] of L.c || []) { const x = BX + cx * T, y = BY + cy * T; round(g, '#2a211a', x + 3, y + 4, 26, 24, 5); round(g, '#4a3827', x + 4, y + 6, 24, 21, 5); for (let i = 0; i < 90; i++) box(g, ['#6b5138', '#392a1d', '#7f6245'][i % 3], x + 5 + half(rnd() * 21), y + 7 + half(rnd() * 18), 1, 1); box(g, '#3f8fd0', x + 7, y + 16, 18, 2.5); box(g, '#8cc6ee', x + 7, y + 16, 18, .5); for (const q of [y + 1.5, y + 25]) { box(g, 'rgba(0,0,0,.4)', x + 3, q + 3, 28, 3); box(g, '#7a1210', x + 2, q, 28, 4.5); box(g, '#f4f4ee', x + 2, q, 28, 3.500); for (let i = 0; i < 28; i += 7) box(g, '#e23a2c', x + 2 + i, q, 3.5, 3.500); } for (const [a, b] of [[2, 8], [23, 8], [2, 17], [23, 17]]) { round(g, 'rgba(0,0,0,.4)', x + a + 1, y + b + 1, 7, 7, 1); round(g, '#d95a12', x + a, y + b, 7, 7, 1); round(g, '#ff8a3a', x + a + 1, y + b + 1, 5, 5, 2.5); round(g, '#fff', x + a + 1.5, y + b + 1.5, 4, 4, 2); round(g, '#ff7a1a', x + a + 2.5, y + b + 2.5, 2, 2, 1); } }
    for (const z of L.z) { const x = BX + z[0] * T, y = BY + z[1] * T; for (let i = 0; i < 4; i++) worn('#f3f4ee', x + 2 + i * 8, y + 2, 4, 28); }
    for (const [x, y, cx, cy] of [[BX + 2, BY + 176, 0, 5], [BX + 178, BY + 4, 5, 0]]) { if ([...(L.c || []), ...L.z].some(q => q[0] === cx && q[1] === cy)) continue; round(g, '#15191d', x, y, 12, 6, 1); for (let i = 1; i < 11; i += 2) box(g, '#59626b', x + i, y + 1, 1, 4); }
    if (wet) for (const [x, y, w, h] of PUD) { round(g, 'rgba(150,188,220,.3)', x, y, w, h, h / 2); round(g, 'rgba(190,216,238,.28)', x + 2, y + 1, w - 5, h - 3, (h - 3) / 2); box(g, 'rgba(255,255,255,.4)', x + w * .25, y + 2, w * .25, .5); }
    const S = SHADE[C.fx], plant = (x, y, r) => { g.globalAlpha = .32; round(g, '#0a1020', half(x - r + S[0]), half(y - r + S[1]), r * 2, r * 2, r); g.globalAlpha = 1; trees.push({ x, y, r: r + 2, im: leafy(r, C.fx === 'petal' && rnd() < .6 ? '#e79ab8' : C.fx === 'snow' ? (rnd() < .5 ? '#e4edf3' : '#7fa08c') : mix(C.grass, .85 + rnd() * .3)), p: rnd() * 6 }); };
    for (let x = 8; x < W; x += 25) if (XS.every(hx => Math.abs(x - hx - 16) > 30)) plant(half(x + rnd() * 6), 7 + half(rnd() * 4), 11);
    for (const [x, y] of [[6.5, 132], [217.5, 158], [6.5, 232], [217.5, 262]]) { if (L.r && Math.abs(BY + L.r[0] * T + 16 - y) < 24) continue; round(g, '#4a3826', x - 6, y - 6, 12, 12, 1); round(g, '#7a5c3c', x - 5, y - 5, 10, 10, 1); plant(x, y, 6.5); }
    for (const [x, y] of LAMPS) { if (L.r && Math.abs(BY + L.r[0] * T + 16 - y) < 20) continue; g.globalAlpha = .3; box(g, '#000', x + 1, y + 1, 8, 1.5); g.globalAlpha = 1; round(g, '#1f252c', x - 3, y - 3, 6, 6, 2); round(g, '#ffe9a8', x - 1.5, y - 1.5, 3, 3, 1); }
    g.globalAlpha = .32; round(g, '#000', 215.5, 117.5, 9, 9, 3); g.globalAlpha = 1; round(g, '#7d0f0d', 213, 115, 9, 9, 4); round(g, '#d4261f', 213, 115, 8, 8, 4); round(g, '#f2675f', 214.5, 116, 4, 4, 2);
    for (const [x, y] of [[1.5, 268], [1.5, 276]]) { round(g, '#1b3d27', x, y, 7.5, 7, 1); round(g, '#2f7044', x, y, 7, 6, 1); box(g, '#66a87c', x + 1, y + 1, 4, .5); }
  });
}
const PUD = [[36, 78, 28, 8], [150, 34, 36, 10], [58, 168, 32, 11], [168, 260, 28, 9], [108, 234, 24, 8]], LAMPS = [[6.5, 182], [217.5, 208]], SHADE = { cloud: [3, 4], rain: [1.5, 2.5], leaf: [6, 3.5], night: [2.5, 3], petal: [3, 4], snow: [2.5, 3], fog: [1, 2] };
// ---------- Game state ----------
const cv = $('c'), g = cv.getContext('2d'), OUT = 5; // OUT marks a vehicle that has left the board
let cur = 0, day = null, L = LEVELS[0], R = rules(0), pos = [], disp = [], arts = [], moves = 0, hist = [], state = 'title', drag = null, sel = -1, hint = null, hinted = false, towed = 0, towing = false, lift = null, gi = 0, usedLight = false, pressed = 0;
let cars = [], gaps = [0, 0], light = { s: 'green', t: 0 }, hy = 0, hv = 0, bits = [], shake = 0, now = 0, paused = true, k = 2, sc = null;
const ch = () => day ? day.n % CHAPTERS.length : chapterOf(cur), theme = () => CHAPTERS[ch()], NH = () => L.h || 1;
const exits = () => L.v.slice(0, NH()).map(v => BX + v[0] * T), X0 = () => Math.min(...exits()), X1 = () => Math.max(...exits());
const red = (z, m = moves) => (m + z[2]) % 2 === 1, train = (m = moves) => L.r ? (m + L.r[1]) % 3 : -1; // train() is 2 when the line is shut
const shut = (c, m) => { const x = c % 6, y = c / 6 | 0; for (const z of L.z) if (z[0] === x && z[1] === y && red(z, m)) return true; if (L.c) for (const q of L.c) if (q[0] === x && q[1] === y) return true; return !!L.r && L.r[0] === y && train(m) === 2; };
const grid = (p = pos) => { const a = new Int8Array(36).fill(-1); L.v.forEach((v, i) => { if (p[i] !== OUT) for (let j = 0; j < v[2]; j++) a[v[3] === 'h' ? v[1] * 6 + p[i] + j : (p[i] + j) * 6 + v[0]] = i; }); return a; };
function range(i, p = pos, m = moves, a = grid(p)) {
  if (p[i] === OUT) return [OUT, OUT]; const v = L.v[i], cell = q => v[3] === 'h' ? v[1] * 6 + q : q * 6 + v[0], ok = q => a[cell(q)] < 0 && !shut(cell(q), m);
  let lo = p[i], hi = p[i]; while (lo > 0 && ok(lo - 1)) lo--; while (hi + v[2] < 6 && ok(hi + v[2])) hi++; return [lo, hi];
}
const isClear = (h = 0, p = pos, m = moves, a) => p[h] !== OUT && range(h, p, m, a)[0] === 0;
const ready = (p = pos, m = moves) => { const a = grid(p); for (let h = 0; h < NH(); h++) if (isClear(h, p, m, a)) return h; return -1; };
const allOut = (p = pos) => { for (let h = 0; h < NH(); h++) if (p[h] !== OUT) return false; return true; };
function solve() { // breadth-first search from here; returns the first move of a shortest solution
  const n = L.v.length, P = (L.z.length ? 2 : 1) * (L.r ? 3 : 1), id = (p, m) => { let k = m % P; for (const a of p) k = k * 6 + a; return k; }, leave = (p, m) => { let h; while ((h = ready(p, m)) >= 0) p[h] = OUT; return p; };
  const p0 = leave(pos.slice(), moves), seen = new Set([id(p0, moves)]); let f = [{ p: p0, one: null }], m = moves;
  while (f.length) { const nx = []; for (const s of f) { if (allOut(s.p)) return s.one; const a = grid(s.p); for (let i = 0; i < n; i++) { if (s.p[i] === OUT) continue; const [lo, hi] = range(i, s.p, m, a); for (let q = lo; q <= hi; q++) if (q !== s.p[i]) { const p = s.p.slice(); p[i] = q; leave(p, m + 1); const e = id(p, m + 1); if (!seen.has(e)) { seen.add(e); nx.push({ p, one: s.one || { i, q } }); } } } } f = nx; m++; if (seen.size > 90000) break; }
  return undefined;
}
let run = 0; // later() drops a pop-up if the level was restarted or undone meanwhile
let due = null; // the pop-up this level is waiting to show
const later = (st, ms, v, d) => { const id = run; due = { id, st, v, d }; setTimeout(popup, ms); };
function popup() { if (due && due.id === run && due.st === state && $('over').hidden) { const { v, d } = due; due = null; show(v, d); } }
const lead = () => save.veh !== 'auto' ? save.veh : theme().hero[0];
const heroKind = h => h === 0 ? lead() : [theme().hero[1], 'fire engine', 'ambulance'].find(x => x && x !== lead()), paintCol = () => PAINTS.find(p => p[0] === save.paint)[2];
const called = h => ({ police: 'police car', icecream: 'ice cream van', vintage: 'vintage engine', gold: 'golden ambulance' })[heroKind(h)] || heroKind(h);
const dress = () => { for (let h = 0; h < NH(); h++) arts[h] = { ...sprite(heroKind(h), h ? '' : paintCol(), 2), flip: 0 }; };
function begin(title, tip) {
  run++; pos = L.v.map(v => v[3] === 'h' ? v[0] : v[1]); disp = pos.slice(); moves = 0; hist = []; drag = hint = lift = sc = null; hinted = usedLight = towing = false; towed = pressed = 0; sel = -1; gi = 0; hy = pos[0]; hv = 0; bits = []; shake = 0; vel = []; marks = []; hit = null; zf = []; intro = 0; flash = 0; tx = -400; rf = +(train() === 2);
  const s = day ? day.n % 97 : cur; arts = L.v.map((v, j) => ({ ...pick(v[2], j + s * 3), flip: (j * 7 + s) % 2 })); dress();
  cars = []; gaps = [10, 40]; light = { s: 'green', t: 0 }; for (let n = 0; n < 420; n++) traffic(1 / 60); light.t = GREEN;
  paint(); $('name').textContent = title; $('sub').textContent = theme().name; $('light').hidden = !R.lanes; $('pad').classList.toggle('quiet', !R.lanes); say(tip); state = 'play'; btn = ''; hud(); sidebar();
}
const task = () => NH() > 1 ? `Get the ${called(0)} and the ${called(1)} out of the jam.` : `Get the ${called(0)} out of the jam.`;
function load(i) { day = null; cur = i; L = LEVELS[i]; R = rules(i); begin('Level ' + (i + 1), TIPS[i + 1] || task()); }
function loadDaily(n = today()) { // the same puzzle for everyone on the same date, picked from a built-in set
  const q = DAILY[n % DAILY.length], flip = (n / DAILY.length | 0) % 2; day = { n };
  L = flip ? { ...q, v: q.v.map(v => [v[3] === 'h' ? 6 - v[0] - v[2] : 5 - v[0], v[1], v[2], v[3]]), z: q.z.map(z => [5 - z[0], z[1], z[2]]), c: q.c?.map(c => [5 - c[0], c[1]]) } : q;
  R = budget(L, { lanes: 2, speed: 84, red: 4.8 }); begin('Daily puzzle', task());
}
const tows = () => Math.max(0, save.tow - towed);
const say = t => { $('tip').textContent = t; };
function goals() { // moves allowed for each star, crossed out once they are out of reach
  const help = hinted || towed > 0; $('goals').innerHTML = [[3, L.par, help], [2, R.two], [1, R.limit]].map(([n, m, off]) => { const gone = off || moves > m; return `<div${gone ? ' class="gone"' : ''}><span aria-hidden="true">${'★'.repeat(n)}</span><b class="sr">${n} ${n === 1 ? 'star' : 'stars'}: </b>${m} moves${gone ? '<b class="sr"> (missed)</b>' : ''}</div>`; }).join('');
}
function hud() {
  goals();
  $('moves').innerHTML = `${moves} / ${R.limit}<small>moves</small>`; const c = state === 'play' && ready() >= 0; $('go').classList.toggle('ready', c);
  $('go').setAttribute('aria-disabled', !c); $('undo').setAttribute('aria-disabled', !hist.length); $('tow').setAttribute('aria-pressed', towing); $('towN').textContent = `Tow ${tows()}`; $('tow').setAttribute('aria-label', `Tow truck, ${tows()} left`);
}
function settle() { // after any change to the board
  hud(); const h = ready();
  if (h >= 0) { sfx.clear(); say((NH() > 1 ? `The ${called(h)} can go. ` : 'Path clear. ') + (R.lanes ? 'Wait for red or stop the traffic, then drive out.' : 'Press Drive out.')); }
  else if (moves >= R.limit) { state = 'over'; hud(); later('over', 500, 'moves'); }
  else if (R.limit - moves <= 2) say(`${R.limit - moves} ${R.limit - moves === 1 ? 'move' : 'moves'} left.`);
}
function commit(i, q) { if (moves >= R.limit) { sfx.bump(); return say('That was your last move. The path is clear, so drive out.'); } hist.push({ p: pos.slice(), m: moves }); pos[i] = q; moves++; hint = null; sfx.slide(); if (train() === 2 && !railBusy()) sfx.train(); settle(); }
const railBusy = () => { const a = grid(); for (let x = 0; x < 6; x++) if (a[L.r[0] * 6 + x] >= 0) return true; return false; };
function undo() {
  if (!hist.length || (state !== 'play' && state !== 'over')) { sfx.bump(); if (state === 'play') say('Nothing to undo yet.'); return; }
  run++; hit = null; const h = hist.pop(); pos.forEach((p, i) => { if (p === OUT) disp[i] = h.p[i]; }); pos = h.p; moves = h.m; if (h.tow) towed--; hv = 0; hint = drag = lift = null; towing = false; state = 'play'; say('Took back one move.'); sfx.tick(); hud();
}
function askHint() {
  if (state !== 'play') return; towing = false; hud();
  if (ready() >= 0) return say(`The ${called(ready())} has a clear path. ${R.lanes ? 'Wait for a red light, then drive out.' : 'Press Drive out.'}`);
  const s = solve(); if (!s) { say('No way out from here. Undo a move or restart.'); return; }
  hint = s; hinted = true; goals(); sfx.tick(); say('Slide the outlined vehicle to the marked spot. Hints cap this level at two stars.');
}
function tow() { // a tow truck lifts one ordinary vehicle away
  if (state !== 'play') return; if (towing) { towing = false; say('Tow cancelled.'); return hud(); }
  if (!tows()) { sfx.bump(); return say(`No tow trucks left. The Garage has them for ${TOW} coins.`); }
  towing = true; hint = null; sfx.tick(); say('Tap a vehicle to tow it away. This caps the level at two stars. Press Tow again to cancel.'); hud();
}
function towAway(i) {
  if (i < NH()) { sfx.bump(); return say('That one has to drive out by itself. Pick another vehicle.'); }
  hist.push({ p: pos.slice(), m: moves, tow: 1 }); lift = { i, t: 0 }; pos[i] = OUT; towed++; towing = false; sel = -1; sfx.tow(); say('Towed away.'); settle();
}
function press() { // traffic light button
  if (state !== 'play' && state !== 'go' || !R.lanes) return;
  if (light.s !== 'green') { sfx.bump(); return; }
  if (pressed >= R.presses) { sfx.bump(); return say('No presses left. The lights will turn red by themselves soon.'); }
  usedLight = true; pressed++; light = { s: 'amber', t: .5 }; sfx.light();
}
function go(h = ready()) {
  if (state !== 'play') return;
  if (h < 0 || !isClear(h)) { sfx.bump(); say('Something is still in the way.'); return; }
  if (light.s === 'red' || light.s === 'amber') usedLight = true; state = 'go'; towing = false; drag = hint = null; gi = h; hy = disp[h]; hv = 0; hit = null; marks = [{ x: BX + L.v[h][0] * T + 16, y: BY + hy * T + 56, h: 26 }]; sfx.siren(); hud();
}
function away() { // the vehicle has crossed the road
  hist.push({ p: pos.slice(), m: moves }); pos[gi] = OUT; if (allOut()) return win(); state = 'play'; say(`One out. Now the ${called(1 - gi)}.`); hud(); if (ready() >= 0 || moves >= R.limit) settle();
}
function win() {
  const help = hinted || towed > 0; save.tow = tows(); let s = moves <= L.par ? 3 : moves <= R.two ? 2 : 1; if (help) s = Math.min(2, s);
  const pay = []; let coins = 0, best = moves, improved = false; const earn = (n, t) => { if (n) { coins += n; pay.push(`${t} ${n}`); } };
  let finished = false;
  if (day) { const n = day.n, d = save.d; if (n > d.last || ahead(n)) { d.n = n - d.last === 1 ? d.n + 1 : 1; d.last = n; d.best = Math.max(d.best, d.n); d.all++; earn(PAY.daily, 'daily puzzle'); earn(PAY.streak * Math.min(7, d.n), `${d.n}-day streak`); } }
  else {
    const old = save.l[cur], rec = { s: Math.max(s, old?.s || 0), m: Math.min(Math.max(moves, L.par), old?.m || 999) }; if (old?.b || R.lanes && !pressed) rec.b = 1; improved = !!old && rec.s > old.s; save.l[cur] = rec; best = rec.m;
    earn((rec.s - (old?.s || 0)) * PAY.star, 'new stars'); if (rec.b && !old?.b) earn(PAY.noPress, 'no Stop traffic');
    const c = chapterOf(cur); finished = !old && Array.from({ length: sizeOf(c) }, (_, i) => save.l[firstOf(c) + i]).every(Boolean); if (finished) earn(PAY.chapter, `${CHAPTERS[c].name} finished`);
  }
  const c = save.c, hit1 = (k, t) => { if (t) c[k]++; };
  c.res += NH(); hit1('zebra', L.z.length); hit1('cone', L.c); hit1('train', L.r); hit1('two', NH() > 1); hit1('better', improved); hit1('green', R.lanes && !usedLight); hit1('solo', !day && cur >= 9 && !help); hit1('wire', moves >= R.limit); hit1('tow', towed); c.run = help ? 0 : c.run + 1; c.best = Math.max(c.best, c.run);
  save.co += coins; const up = promote(), got = award(); if (got.length) { coins += got.length * PAY.medal; pay.push(`${got.length > 1 ? 'achievements' : 'achievement'} ${got.length * PAY.medal}`); } store(); sidebar(); announce(got);
  const kinds = Array.from({ length: NH() }, (_, h) => h).map(heroKind); sc = { t: 0, kind: DEST[kinds[0]], n: kinds.length, big: finished, pop: false, end: calm.matches ? .9 : finished ? 4.2 : 3, res: { s, best, got, pay, coins, up, help, finished } }; bits = []; state = 'scene'; say(ARRIVE[sc.kind]);
}
function crash(x, y) {
  state = 'over'; sfx.crash(); save.c.bump++; const got = award(); store(); if (got.length) setTimeout(() => announce(got), 700); if (!calm.matches) shake = .35; for (let i = 0; i < 26; i++) bits.push({ x, y, a: Math.random() * 120 - 60, b: Math.random() * 120 - 60, t: .8, c: ['#e8e8e8', '#b9bec4', '#ffd21f'][i % 3] });
  later('over', 900, 'crash');
}
// ---------- Traffic ----------
const GREEN = 7; // seconds of green before the lights change by themselves; the button changes them sooner
function traffic(dt) {
  if (light.t > 0 && (light.t -= dt) <= 0) light = light.s === 'green' ? { s: 'amber', t: .7 } : light.s === 'amber' ? { s: 'red', t: R.red } : light.s === 'red' ? { s: 'wait', t: 2 } : { s: 'green', t: GREEN };
  const xa = X0(), xb = X1(), held = light.s === 'red' || light.s === 'amber';
  for (let l = 2 - R.lanes; l < 2; l++) {
    const d = LANES[l].d, line = d > 0 ? xa - 8 : W - (xb + T + 8), row = cars.filter(c => c.l === l).sort((a, b) => b.s - a.s); let lead = null;
    for (const c of row) {
      let room = 999; if (lead) room = lead.s - lead.h - 6 - c.s; if (held && c.s <= line + 1) { const r = line - c.s; if (r > c.v * c.v / 520 - 2) room = Math.min(room, r); }
      const vmax = Math.min(R.speed, Math.sqrt(2 * 240 * Math.max(0, room))); c.v = vmax < c.v ? vmax : Math.min(vmax, c.v + 130 * dt); c.s += c.v * dt; lead = c;
    }
    if (!lead || lead.s - lead.h > gaps[l]) { const len = Math.random() < .2 ? 3 : 2; cars.push({ l, s: 0, v: lead ? Math.min(R.speed, lead.v + 10) : R.speed, h: len * T, spr: pick(len, Math.random() * 21 | 0) }); gaps[l] = Math.random() < .16 ? 84 : 12 + Math.random() * 34; }
  }
  cars = cars.filter(c => c.s - c.h < W + 12);
}
const carBox = c => { const x = LANES[c.l].d > 0 ? c.s - c.h : W - c.s; return [x + 4, LANES[c.l].y + 6, c.h - 8, 20]; };
let vel = [], intro = 9, hit = null, marks = [], zf = [], dust = 0, flash = 0, lit = 0;
const puff = (x, y, a, b, r, t, c = '#c9ccd0') => { if (!calm.matches && bits.length < 220) bits.push({ x, y, a, b, r, t, T: t, c, puff: 1 }); };
let tx = -400, rf = 0; // the train's nose, and how far the barriers are down
function tick(dt) {
  if (state === 'scene') sceneTick(dt); if (lift) lift.t += dt;
  if (L.r) { const d = train() === 2, b = d && railBusy(); rf += (d - rf) * Math.min(1, dt * 7); if (d) { if (b && tx < 6) tx = Math.min(5, tx + 170 * dt); else tx += 170 * dt; if (tx > W + TRAIN + 90) tx = -20; if (tx < -40) tx = -40; } else if (tx > -20 && tx < W + TRAIN) tx += 620 * dt; else tx = -400; }
  now += dt; intro += dt; if (state !== 'over') traffic(dt); else if (hit) hit.t += dt; if (flash > 0) flash -= dt; lit += ((state === 'go' ? 1 : 0) - lit) * Math.min(1, dt * 6);
  L.z.forEach((z, i) => { zf[i] = (zf[i] ?? +red(z)) + (red(z) - (zf[i] ?? 0)) * Math.min(1, dt * 7); });
  for (let n = 0; n < 4; n++) disp.forEach((d, i) => { if (pos[i] === OUT) return; // springs: vehicles settle on their suspension
    const e = dt / 4, held = drag?.i === i, t = held ? drag.at : pos[i]; if (calm.matches) { disp[i] = t; vel[i] = 0; return; }
    vel[i] = (vel[i] || 0) + ((t - d) * (held ? 1500 : 380) - (vel[i] || 0) * (held ? 70 : 29)) * e; disp[i] = d + vel[i] * e; if (Math.abs(t - disp[i]) < .002 && Math.abs(vel[i]) < .02) { disp[i] = t; vel[i] = 0; }
  });
  if ((dust += dt) > .05) { dust = 0;
    disp.forEach((d, i) => { if (pos[i] !== OUT && Math.abs(vel[i] || 0) > 3.5) { const [x, y] = where(i), h = L.v[i][3] === 'h', s = -Math.sign(vel[i]), e = arts[i].h / 2 - 4; for (const o of [-9, 9]) puff(x + (h ? s * e : o), y + (h ? o : s * e), (h ? s * 14 : 0), (h ? 0 : s * 14), 2, .35); } });
    if (state === 'go') { const [x, y] = where(gi); puff(x - 8, y + 30, -6, 16, 3, .5); puff(x + 8, y + 30, 6, 16, 3, .5); }
    if (state === 'over' && hit) puff(hit.x + Math.random() * 10 - 5, hit.y, Math.random() * 12 - 6, -22, 4, 1, '#8c9197');
    if ((theme().fx === 'leaf' || theme().fx === 'petal') && state !== 'scene' && Math.random() < .12 && !calm.matches) bits.push({ x: Math.random() * W, y: -4, a: 8 + Math.random() * 10, b: 14, t: 9, T: 9, c: (theme().fx === 'petal' ? ['#ffc4d8', '#f59bbd', '#fff'] : ['#e0762a', '#c9472a', '#e8b13a'])[Math.random() * 3 | 0], leaf: Math.random() * 6 }); }
  if (state === 'go') {
    hv = Math.min(190, hv + 330 * dt); hy -= hv * dt / T; const x = BX + L.v[gi][0] * T, y = BY + hy * T;
    for (const c of cars) { const b = carBox(c); if (b[0] < x + 25 && b[0] + b[2] > x + 7 && b[1] < y + 60 && b[1] + b[3] > y + 4) { hit = { c, d: LANES[c.l].d, x: x + 16, y: b[1] + 10, t: 0 }; flash = calm.matches ? 0 : .16; return crash(x + 16, b[1] + 10); } }
    if (y < -50) away();
  }
  if (shake > 0) shake -= dt; bits = bits.filter(b => (b.t -= dt) > 0 && b.y < H + 10); for (const b of bits) { b.x += b.a * dt; b.y += b.b * dt; if (b.puff) { b.a *= 1 - 2 * dt; b.b *= 1 - 2 * dt; } else if (b.leaf === undefined) { b.b += 90 * dt; b.a *= 1 - .6 * dt; } else b.x += Math.sin(now * 2 + b.leaf) * 14 * dt; }
}
// ---------- Drawing ----------
function put(s, x, y, rot, o = {}) { // o: sh shadow, up height, st stretch, br brake lights, al opacity
  const q = Math.sin(rot) < -.5 || Math.cos(rot) < -.5, up = o.up || 0, S = SHADE[theme().fx]; g.save();
  if (o.sh) { g.globalAlpha = .36 * (o.al ?? 1); g.translate(x + S[0] + up * .7, y + S[1] + up); } else { g.globalAlpha = o.al ?? 1; g.translate(x, y - up * .4); }
  g.rotate(rot); const z = 1 + up * .006, st = o.st || 0; g.scale(z * (1 - st * .6), z * (1 + st)); g.drawImage(o.sh ? s.sh : q ? s.flipArt : s.art, -16, -s.h / 2, 32, s.h);
  if (o.br && !o.sh) { box(g, '#ff4a35', -9.5, s.h / 2 - 6, 5, 2); box(g, '#ff4a35', 4.5, s.h / 2 - 6, 5, 2); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .75 * (o.al ?? 1); g.drawImage(REDG, -16, s.h / 2 - 13); g.drawImage(REDG, -2, s.h / 2 - 13); }
  g.restore();
}
function where(i) { const v = L.v[i], h = v[2] * T / 2, d = i === gi && (state === 'go' || state === 'over' && hv) ? hy : disp[i]; return v[3] === 'h' ? [BX + d * T + h, BY + v[1] * T + 16, arts[i].flip ? Math.PI / 2 : -Math.PI / 2] : [BX + v[0] * T + 16, BY + d * T + h, arts[i].flip ? Math.PI : 0]; }
function frame(x, y, w, h, c, dash) { g.save(); g.strokeStyle = c; g.lineWidth = 1.5; if (dash) { g.setLineDash([5, 4]); g.lineDashOffset = calm.matches ? 0 : -now * 14; } g.strokeRect(x + 1, y + 1, w - 2, h - 2); g.restore(); }
function corners(x, y, w, h, c) { for (const [k2, o] of [['rgba(0,0,0,.55)', 1], [c, 0]]) for (const a of [0, 1]) for (const b of [0, 1]) { const X = x + a * w + o, Y = y + b * h + o; box(g, k2, a ? X - 8 : X, b ? Y - 2 : Y, 8, 2); box(g, k2, a ? X - 2 : X, b ? Y - 8 : Y, 2, 8); } }
const cellBox = (i, q) => { const v = L.v[i]; return v[3] === 'h' ? [BX + q * T, BY + v[1] * T, v[2] * T, T] : [BX + v[0] * T, BY + q * T, T, v[2] * T]; };
function person(x, y, coat, hair, p, al) { // seen from above, walking left and right
  const s = calm.matches ? 6 : now * 11 + p, t = ((now * (calm.matches ? 0 : 12) + p * 9) % 48 + 48) % 48, d = t < 24 ? 1 : -1, X = x + (t < 24 ? t : 48 - t), w = Math.sin(s) * 2; g.save(); g.globalAlpha = al; box(g, 'rgba(0,0,0,.3)', X, y + 2, 7, 6);
  box(g, '#20262e', X + 2.5 + w * d, y - .5, 2.5, 2); box(g, '#20262e', X + 2.5 - w * d, y + 4.5, 2.5, 2); round(g, mix(coat, .6), X + 1, y - 1, 5, 8, 2); round(g, coat, X + 1, y - 1, 4.5, 7, 2); box(g, mix(coat, 1.4), X + 1.5, y, 1, 4); box(g, mix(coat, .75), X + 3 - w * d, y - 2, 2, 2); box(g, mix(coat, .75), X + 3 + w * d, y + 6, 2, 2); round(g, hair, X + 1.5, y + 1, 4, 4, 2); box(g, '#e9b48f', X + (d > 0 ? 5 : 1.5), y + 2, .5, 2); g.restore();
}
const BLINK = { ambulance: 1, gold: 1, 'fire engine': 1, vintage: 1, police: 1, coastguard: 1, gritter: 2 }, BARY = { police: -4, coastguard: -8.5 };
function lamps(h, x, y, rot, on) { // roof lights and their glow
  const kind = heroKind(h), q = BLINK[kind]; if (!q) return; const f = now * 6 % 2 < 1 || calm.matches, b = BARY[kind] ?? -16, [hi, lo] = q === 2 ? ['#ffb52e', '#7a4a08'] : ['#6fb6ff', '#1a4fa8'];
  g.save(); g.translate(x, y); g.rotate(rot); round(g, '#0c1830', -9, b - .5, 18, 4, 1); round(g, f ? hi : lo, -8.5, b, 8, 3, 1); round(g, f ? lo : hi, .5, b, 8, 3, 1); box(g, '#fff', f ? -6 : 3, b + .5, 3, 1);
  if (on > .05) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = on * .85; if (q === 2) g.drawImage(AMBG, (f ? -5 : 5) - 20, b - 18, 40, 40); else g.drawImage(BLUE, (f ? -5 : 5) - 26, b + 2 - 26); } g.restore();
}
const drawBits = () => { for (const b of bits) if (!b.puff) { g.save(); g.translate(b.x, b.y); const w = Math.cos(now * 9 + b.a); g.rotate(now * 2 + b.a); g.globalAlpha = Math.min(1, b.t * 3); box(g, w > 0 ? b.c : mix(b.c, .7), -2 * Math.abs(w) - .3, -1.5, 4 * Math.abs(w) + .6, b.leaf === undefined ? 3 : 2.5); g.restore(); } else { const q = b.t / b.T, r = half(b.r * (2.2 - q * 1.2)); g.globalAlpha = q * .5; round(g, b.c, half(b.x - r), half(b.y - r), r * 2, r * 2, r); } g.globalAlpha = 1; };
const ease = t => t >= 1 ? 1 : 1 - (1 - t) ** 3;
function draw() {
  const C = theme(), fx = C.fx, still = calm.matches; g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingEnabled = false;
  if ((state === 'scene' || state === 'won') && sc) return drawScene();
  if (shake > 0) g.translate(Math.sin(now * 90) * shake * 8, Math.cos(now * 77) * shake * 6);
  g.drawImage(ground, 0, 0, W, H); const occ = grid();
  if (fx === 'rain' && !still) for (let i = 0; i < 9; i++) { const p = PUD[i % 5], t = (now * 1.3 + i * .37) % 1, n = Math.floor(now * 1.3 + i * .37) * 7 + i; g.strokeStyle = `rgba(225,240,255,${.55 * (1 - t)})`; g.lineWidth = .7; g.beginPath(); g.ellipse(p[0] + 6 + n * 13 % (p[2] - 11), p[1] + 3 + n * 5 % (p[3] - 5), t * 5 + .5, t * 2.6 + .3, 0, 0, 7); g.stroke(); }
  for (const m of marks) { g.globalAlpha = .4; box(g, '#0c0e11', m.x - 9.5, m.y - m.h, 3, m.h); box(g, '#0c0e11', m.x + 6.5, m.y - m.h, 3, m.h); g.globalAlpha = 1; }
  L.z.forEach((z, i) => { // crossings: red with a bar = closed, green with a plus = open
    const x = BX + z[0] * T, y = BY + z[1] * T, r = red(z), f = zf[i] ?? +r; if (occ[z[1] * 6 + z[0]] >= 0) return; g.globalAlpha = .13; box(g, r ? '#ff3b2f' : '#4dff9a', x, y, T, T); g.globalAlpha = 1; frame(x, y, T, T, r ? '#ff5246' : '#4dff9a'); if (f > .03) { person(x + .5, y + 6, '#f07f2a', '#4a2f1f', 0, f); person(x + .5, y + 20, '#3f8fe0', '#d9b25a', 3, f); }
  });
  if (hint) { const b = cellBox(hint.i, hint.q), v = L.v[hint.i], h = v[3] === 'h'; g.globalAlpha = .28 + (still ? 0 : Math.sin(now * 4) * .08); box(g, '#ffd21f', ...b); g.globalAlpha = 1; put(arts[hint.i], b[0] + b[2] / 2, b[1] + b[3] / 2, where(hint.i)[2], { al: .5 }); frame(...b, '#ffd21f', 1); }
  if (state === 'play') for (let h = 0; h < NH(); h++) if (isClear(h)) for (let i = 0; i < 5; i++) { const hx = BX + L.v[h][0] * T; const o = (i * 16 + (still ? 0 : now * 30)) % 80, y = BY + pos[h] * T - 10 - o; if (y > 90) { g.globalAlpha = Math.min(1, o / 14, (y - 88) / 12); for (const [c, d] of [['rgba(0,0,0,.4)', 1.5], ['#ffd21f', 0]]) for (let j = 0; j < 7; j += .5) { box(g, c, hx + 15 - j * 1.5, y + j + d, 2, 2.5); box(g, c, hx + 15 + j * 1.5, y + j + d, 2, 2.5); } g.globalAlpha = 1; } }
  const shove = hit && state === 'over' ? ease(hit.t / .4) : 0;
  const tr = cars.map(c => { const d = LANES[c.l].d, acc = c.v - (c.pv ?? c.v); c.br = acc < -.25 || c.v < 4 ? Math.min(1, (c.br || 0) + .25) : Math.max(0, (c.br || 0) - .1); c.ln = (c.ln || 0) * .85 + Math.max(-.03, Math.min(.03, acc * .006)); c.pv = c.v; const m = hit?.c === c ? shove : 0; return [c.spr, d > 0 ? c.s - c.h / 2 : W - c.s + c.h / 2, LANES[c.l].y + 16 - m * 3, d * Math.PI / 2 + m * d * .16, { br: c.br > .4, st: still ? 0 : c.ln }]; });
  const me = arts.map((a, i) => { const up = lift?.i === i ? lift.t : 0; if (pos[i] === OUT) { if (!up || up > .8) return null; const [x, y, r] = where(i); return [a, x + (still ? 0 : Math.sin(up * 14) * 2), y, r, { up: up * 44, al: 1 - up / .8 }]; } const [x, y, r] = where(i), n = still ? 1 : Math.min(1, Math.max(0, (intro - i * .035) / .32)), fwd = r === 0 || r < 0 ? -1 : 1, v = vel[i] || 0, o = { up: (1 - ease(n)) * 26 + (drag?.i === i ? 2.5 : 0), al: Math.min(1, n * 2), st: still ? 0 : Math.max(-.03, Math.min(.03, Math.abs(v) * .0035)), br: Math.abs(v) > .6 && !drag }; if (i === gi && state === 'go') { o.st = Math.min(.05, hv * .0004); return [a, x + (still ? 0 : Math.sin(now * 38) * .35), y, r, o]; } if (i === gi && shove) return [a, x + hit.d * shove * 7, y + shove * 4, r + hit.d * shove * .3, o]; return [a, x, y, r, o]; });
  for (const t of tr) put(t[0], t[1], t[2], t[3], { ...t[4], sh: 1 }); for (const t of me) if (t) put(t[0], t[1], t[2], t[3], { ...t[4], sh: 1 }); for (const t of tr) put(...t); for (let i = me.length - 1; i >= 0; i--) if (i !== drag?.i && me[i]) put(...me[i]); if (drag && me[drag.i]) put(...me[drag.i]);
  if (L.r) { // the railway: train, barriers and a sign that counts down
    const y = BY + L.r[0] * T, d = train(), on = now * 3 % 2 < 1 || still; if (tx > -30 && tx < W + TRAIN) { let x = tx - 74; g.globalAlpha = .35; box(g, '#0a1020', tx - TRAIN + 3, y + 7, TRAIN, 26); g.globalAlpha = 1; for (let i = 2; i >= 0; i--) g.drawImage(WAGON[i], x - 60 * (i + 1), y + 3, 60, 26); g.drawImage(LOCO, x, y + 3, 74, 26); }
    if (rf > .03) for (const q of [y - 1.5, y + 30]) for (const a of [0, 1]) for (let i = 0; i < 96 * rf; i += 8) { const x = a ? BX + 192 - i - 8 : BX + i; box(g, 'rgba(0,0,0,.35)', x, q + 2, 8, 2); box(g, i / 8 % 2 ? '#fff' : '#e8281c', x, q, 8, 2.5); }
    for (const [x, q] of [[2, y - 13], [W - 13, y - 13]]) { round(g, 'rgba(0,0,0,.4)', x + 1, q + 2, 12, 14, 2); round(g, d === 2 ? '#b3150f' : '#10161c', x, q, 12, 14, 2); if (d === 2) { round(g, on ? '#ffd9d2' : '#5e0c08', x + 1.5, q + 5, 4, 4, 2); round(g, on ? '#5e0c08' : '#ffd9d2', x + 6.5, q + 5, 4, 4, 2); } else { g.fillStyle = d === 1 ? '#ffd21f' : '#fff'; g.font = '700 11px "Atkinson Hyperlegible",sans-serif'; g.textAlign = 'center'; g.fillText(d === 1 ? '1' : '2', x + 6, q + 11); } }
  }
  if (state === 'play' && intro > .5) for (let h = 0; h < NH(); h++) if (me[h]) { const q = still ? 1 : 1 + Math.sin(now * 4) * 1.2; corners(me[h][1] - 16 - q / 2, me[h][2] - 33 - q / 2, 32 + q, 66 + q, '#fff'); }
  if (towing) me.forEach((m, i) => { if (m && i >= NH()) frame(...cellBox(i, pos[i]), '#ffd21f', 1); });
  for (let h = 0; h < NH(); h++) if (me[h]) lamps(h, me[h][1], me[h][2], me[h][3], 0);
  for (const z of L.z) { if (occ[z[1] * 6 + z[0]] >= 0) continue; const x = BX + z[0] * T + T - 11, y = BY + z[1] * T + 1, r = red(z); round(g, '#0d1217', x, y, 10, 10, 1.5); if (r) round(g, '#ff5a4d', x + 2, y + 4, 6, 2, .5); else { box(g, '#4dff9a', x + 4, y + 2, 2, 6); box(g, '#4dff9a', x + 2, y + 4, 6, 2); } }
  for (const t of trees) g.drawImage(t.im, t.x - t.r + (still ? 0 : Math.sin(now * 1.3 + t.p) * .7), t.y - t.r + (still ? 0 : Math.cos(now * 1.1 + t.p) * .4), t.r * 2, t.r * 2);
  if (R.lanes) for (const [x, y] of R.lanes > 1 ? [[X0() - 15, 2], [X1() + T + 6, 83]] : [[X1() + T + 6, 83]]) {
    g.globalAlpha = .35; round(g, '#000', x + 2, y + 3, 9, 19, 2); g.globalAlpha = 1; round(g, '#070a0d', x, y, 9, 19, 2); round(g, '#262e37', x + .5, y + .5, 7.5, 17.5, 2); const s = light.s, on = s === 'red' ? 0 : s === 'amber' ? 1 : 2;
    ['#ff4537', '#ffb526', '#3dff92'].forEach((c, i) => { round(g, '#070a0d', x + 1.5, y + 1 + i * 6, 6, 5.5, 2.5); round(g, i === on ? c : mix(c, .25), x + 2, y + 1.5 + i * 6, 5, 4.5, 2); if (i === on) box(g, '#fff', x + 3, y + 2 + i * 6, 1.5, 1); }); g.globalCompositeOperation = 'lighter'; g.drawImage([REDG, AMBG, GRNG][on], x - 4.5, y - 5 + on * 6); g.globalCompositeOperation = 'source-over';
  }
  if (sel >= 0 && document.activeElement === cv) frame(...cellBox(sel, drag?.i === sel ? drag.at : pos[sel]), drag ? '#ffd21f' : '#7fe0ff', 1);
  if (hint) corners(...cellBox(hint.i, pos[hint.i]), '#ffd21f');
  if (fx === 'cloud' && !still) for (const [a, b, s] of [[0, 60, 7], [170, 230, 5]]) g.drawImage(CLOUD, (a + now * s) % (W + 180) - 160, b - 70, 160, 120);

  if (C.tint) { g.globalCompositeOperation = 'multiply'; box(g, C.tint, -8, -8, W + 16, H + 16); g.globalCompositeOperation = 'source-over'; }
  if (C.night) { g.globalCompositeOperation = 'lighter'; for (const [x, y] of [...LAMPS, [40, 14], [190, 14]]) g.drawImage(LAMP, x - 50, y - 50); for (const t of [...tr, ...me.slice(0, NH()).filter(Boolean)]) { g.save(); g.translate(t[1], t[2]); g.rotate(t[3]); g.drawImage(BEAM, -22, -t[0].h / 2 - 48); g.restore(); } g.globalCompositeOperation = 'source-over'; }
  if (C.night || lit > .05) for (let h = 0; h < NH(); h++) if (me[h]) lamps(h, me[h][1], me[h][2], me[h][3], C.night ? 1 : h === gi ? lit : 0);
  if (fx === 'fog') for (let i = 0; i < 5; i++) { const x = still ? i * 60 - 60 : (i * 97 + now * (6 + i * 2)) % (W + 200) - 200; g.drawImage(MIST, x, 20 + i * 62 % 260, 200, 110); }
  if (fx === 'snow' && !still) for (let i = 0; i < 70; i++) { const s = i % 3 ? 1.5 : 2.5, x = (i * 53 + Math.sin(now + i) * 9 + W) % W, y = (i * 97 + now * (26 + i % 5 * 9)) % (H + 10) - 5; g.globalAlpha = .9; box(g, '#fff', half(x), half(y), s, s); } g.globalAlpha = 1;
  if (fx === 'rain' && !still) { for (const [n, len, al, sp] of [[34, 6, .28, 230], [30, 11, .5, 330]]) { g.strokeStyle = `rgba(215,232,250,${al})`; g.lineWidth = .8; g.beginPath(); for (let i = 0; i < n; i++) { const x = (i * 53 + n * 7 - now * 30 % (W + 20) + W * 2) % (W + 20), y = (i * 97 + now * (sp + i % 5 * 22)) % (H + 20) - 10; g.moveTo(x, y); g.lineTo(x - 1.5, y + len); } g.stroke(); } }
  drawBits();
  if (flash > 0) { g.globalAlpha = flash * 4; box(g, '#fff', -8, -8, W + 16, H + 16); g.globalAlpha = 1; }
}
// ---------- Arrival scenes ----------
const DEST = { ambulance: 'hospital', gold: 'hospital', 'fire engine': 'fire', vintage: 'fire', bus: 'stop' }, ARRIVE = { hospital: 'Safely at the hospital. Well driven!', fire: 'Straight to the fire. Well driven!', stop: 'Right on time. All aboard!', park: 'The whole town came out to cheer!' };
for (const v of ['police', 'icecream', 'gritter', 'coastguard']) DEST[v] = 'park';
const places = {};
function place(kind) { // the painted background for each destination
  const id = kind + ch(); if (places[id]) return places[id]; const C = theme(); seed = 4242;
  return places[id] = px2(W, H, g => {
    const noise = (c, x, y, w, h, n) => { for (let i = 0; i < n; i++) box(g, mix(c, .85 + rnd() * .35), x + half(rnd() * (w - 1)), y + half(rnd() * (h - .5)), 1, .5); }, shade = (x, y, w, h, r = 0) => { g.globalAlpha = .35; round(g, '#0a1020', x + 4, y + 5, w, h, r); g.globalAlpha = 1; };
    box(g, C.grass, 0, 0, W, H); noise(C.grass, 0, 0, W, H, 5000); box(g, mix(C.pave, 1.3), 66, 180, 92, H); box(g, mix(C.pave, 1.3), 6, 116, 212, 76); box(g, C.tar, 70, 180, 84, H); box(g, C.tar, 10, 120, 204, 68); noise(C.tar, 10, 120, 204, 68, 2200); noise(C.tar, 70, 180, 84, 132, 1700); box(g, C.tar, 70, 180, 84, 10);
    for (let y = 200; y < H; y += 20) box(g, '#eef0ea', 111, y, 2, 10); for (const x of [28, 52, 170, 194]) box(g, '#eef0ea', x, 158, 1.5, 28);
    const roofBox = (c, x, y, w, h) => { shade(x, y, w, h, 2); round(g, mix(c, .5), x, y, w, h, 2); round(g, c, x + 1, y + 1, w - 2, h - 5, 2); noise(c, x + 3, y + 3, w - 6, h - 10, w * h / 14); box(g, mix(c, 1.4), x + 2, y + 1, w - 4, 1); round(g, mix(c, .85), x + 5, y + 5, w - 10, h - 14, 1); box(g, mix(c, .6), x + 5, y + 5, w - 10, 1); }, vent = (x, y) => { shade(x, y, 14, 10, 1); round(g, '#7e8b94', x, y, 14, 10, 1); round(g, '#b6c1c8', x, y, 13, 9, 1); for (let i = 2; i < 8; i += 2) box(g, '#8896a0', x + 2, y + i, 9, .5); };
    const tree = (x, y, r) => { g.globalAlpha = .3; round(g, '#0a1020', x - r + 3, y - r + 4, r * 2, r * 2, r); g.globalAlpha = 1; g.drawImage(leafy(r, C.fx === 'petal' ? '#e79ab8' : mix(C.grass, .95)), x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4); };
    if (kind === 'hospital') { roofBox('#cfd8dd', 14, 10, 196, 102); vent(28, 22); vent(28, 38); vent(182, 24); round(g, '#e9eef0', 78, 22, 68, 68, 34); round(g, '#2d6f9c', 80, 24, 64, 64, 32); round(g, '#3d86b6', 83, 27, 58, 58, 29); box(g, '#fff', 99, 40, 6, 32); box(g, '#fff', 119, 40, 6, 32); box(g, '#fff', 99, 53, 26, 6); for (const x of [30, 176]) { round(g, '#fff', x, 60, 24, 24, 2); box(g, '#12944a', x + 9, 63, 6, 18); box(g, '#12944a', x + 3, 69, 18, 6); } shade(84, 102, 56, 20, 2); round(g, '#f7f9fa', 84, 102, 56, 20, 2); box(g, '#12944a', 84, 117, 56, 3); }
    else if (kind === 'fire') { shade(34, 12, 156, 98, 2); for (const [y, h, f] of [[12, 49, 1.12], [61, 49, .82]]) { box(g, mix('#a9543a', f), 34, y, 156, h); for (let r = 0; r < h; r += 4) { box(g, mix('#a9543a', f * .8), 34, y + r, 156, .5); for (let x = (r / 4 % 2) * 4; x < 156; x += 8) box(g, mix('#a9543a', f * .85), 34 + x, y + r, .5, 4); } } box(g, '#6e3425', 34, 60, 156, 2); shade(58, 26, 14, 14); box(g, '#7c4534', 58, 26, 14, 14); box(g, '#1d1512', 61, 29, 8, 8); round(g, '#2a1a15', 92, 30, 62, 50, 16); round(g, '#120c0a', 98, 36, 50, 38, 14); noise('#3a241c', 90, 28, 66, 54, 260); }
    else if (kind === 'stop') { roofBox('#b8785a', 8, 8, 62, 88); roofBox('#7d93a5', 76, 14, 66, 82); roofBox('#c9b071', 148, 6, 68, 90); vent(20, 22); vent(96, 30); vent(170, 24); for (const [x, c] of [[12, '#d8433b'], [80, '#2f7fd0'], [152, '#2f9e6a']]) for (let i = 0; i < 54; i += 9) { box(g, c, x + i, 98, 4.5, 11); box(g, '#fff', x + i + 4.5, 98, 4.5, 11); box(g, 'rgba(0,0,0,.25)', x + i, 107, 9, 2); } shade(164, 124, 44, 15, 1); round(g, '#24465c', 164, 124, 44, 15, 1); round(g, '#7fb4cb', 165.5, 125.500, 41, 11, 1); for (let x = 176; x < 206; x += 10) box(g, '#24465c', x, 125, 1, 12); round(g, '#d4261f', 154, 126, 7, 7, 3.5); box(g, '#fff', 154, 129, 7, 1.5); }
    else { box(g, mix(C.pave, 1.1), 92, 20, 40, 100); box(g, mix(C.pave, 1.1), 20, 50, 184, 24); noise(C.pave, 92, 20, 40, 100, 300); noise(C.pave, 20, 50, 184, 24, 300); shade(80, 30, 64, 64, 32); round(g, '#8f9aa2', 80, 30, 64, 64, 32); round(g, '#d9e0e4', 80, 30, 62, 62, 31); round(g, '#2f8fc4', 85, 35, 54, 54, 27); round(g, '#55b1de', 88, 38, 44, 40, 20); round(g, '#8f9aa2', 104, 54, 16, 16, 8); round(g, '#e6ecef', 105, 54, 13, 13, 6.5); for (let i = 0; i < 40; i++) round(g, ['#ffd94a', '#ff7fa8', '#fff', '#ff8a3a'][i % 4], half(24 + rnd() * 170), i % 2 ? 40 + half(rnd() * 6) : 78 + half(rnd() * 6), 2.5, 2.5, 1); }
    for (const [x, y, r] of [[20, 214, 13], [46, 236, 11], [16, 262, 12], [44, 290, 13], [186, 216, 12], [208, 244, 13], [180, 268, 11], [206, 296, 12]]) tree(x, y, r); if (kind === 'park') for (const [x, y] of [[26, 24], [56, 14], [170, 14], [200, 26], [24, 98], [200, 98]]) tree(x, y, 12);
  });
}
function fig(x, y, coat, hair, up = 0) { g.globalAlpha = .3; round(g, '#0a1020', x - 2 + up * .4, y - 1 + up * .7, 8, 8, 3); g.globalAlpha = 1; y -= up; box(g, mix(coat, .75), x - 3, y - (up > 1 ? 3 : 0), 2, 4); box(g, mix(coat, .75), x + 5, y - (up > 1 ? 3 : 0), 2, 4); round(g, mix(coat, .6), x - 2, y, 8, 5.5, 2); round(g, coat, x - 2, y, 7.5, 4.5, 2); round(g, hair, x, y, 4, 4.500, 2); }
const COATS = ['#e2504a', '#2f7fd0', '#f0b62c', '#33a197', '#7d57c2', '#ea8a24', '#f0efe8', '#d9608f'], HAIR = ['#3a2a20', '#d9b25a', '#1f1a18', '#8a4a2a', '#c9c4bc'];
function drawScene() {
  const C = theme(), t = sc.t, still = calm.matches, in1 = still ? 1 : ease(t / 1.25), joy = t > 1.2 || still, vy = 366 - in1 * 196, xs = sc.n > 1 ? [92, 132] : [112]; g.drawImage(place(sc.kind), 0, 0, W, H);
  if (sc.kind === 'park') for (let i = 0; i < 26; i++) { const u = still ? .5 : (now * .9 + i * .137) % 1, a = i * 2.4; box(g, '#e6f6ff', 111 + Math.cos(a) * u * 20, 60 + Math.sin(a) * u * 18 - Math.sin(u * 3.1) * 12, 1.5, 1.5); }
  for (let i = 0; i < 12; i++) { const l = i < 6, x = l ? 16 + i % 3 * 17 : 170 + i % 3 * 17, y = 132 + (i % 6 / 3 | 0) * 22 + i % 2 * 5; if (sc.kind === 'stop' && !l) continue; fig(x, y, COATS[i % 8], HAIR[i % 5], joy && !still ? Math.abs(Math.sin(now * 7 + i * 1.7)) * 5 : 0); }
  if (sc.kind === 'stop') for (let i = 0; i < 6; i++) { const u = Math.max(0, Math.min(1, (t - 1.25 - i * .22) / .6)); if (u < 1 && !still) fig(168 + i * 7 - u * (40 + i * 7), 144 + u * 22, COATS[(i + 3) % 8], HAIR[(i + 1) % 5], u > 0 ? Math.abs(Math.sin(now * 12 + i)) * 1.5 : 0); }
  xs.forEach((x, h) => { const a = arts[h], o = { br: in1 > .55 && in1 < .995 && !still, st: still ? 0 : (1 - in1) * .04 }; put(a, x, vy + h * 6, 0, { ...o, sh: 1 }); put(a, x, vy + h * 6, 0, o); lamps(h, x, vy + h * 6, 0, 1); });
  if (sc.kind === 'hospital' && !still) { const u = Math.max(0, Math.min(1, (t - 1.1) / .5)) - Math.max(0, Math.min(1, (t - 1.9) / .6)), y = 116 + u * 14; if (u > 0) for (const x of xs) { fig(x - 10, y, '#12944a', '#3a2a20'); fig(x + 6, y, '#12944a', '#d9b25a'); if (t > 1.8) { round(g, '#fff', x - 4, y - 3, 8, 12, 1); round(g, '#7fb4e0', x - 3, y + 2, 6, 6, 1); } } }
  if (sc.kind === 'fire') { const f = still ? 0 : 1 - Math.max(0, Math.min(1, (t - 1.35) / 1.2));
    for (let i = 0; i < 16; i++) { const x = 104 + i * 37 % 40, y = 42 + i * 23 % 30, s = f * (8 + i % 4 * 3) * (.75 + Math.sin(now * 13 + i * 2) * .25); if (s < .6) continue; for (const [c, q, o] of [['#d8371a', 1, 0], ['#ff8a1f', .7, 2], ['#ffe066', .38, 3.5]]) round(g, c, half(x - s * q), half(y - s * q * 1.5 + o), half(s * q * 2) || .5, half(s * q * 2.4) || .5, s * q); }
    if (Math.random() < .4 && !still) puff(105 + Math.random() * 38, 44, Math.random() * 8, -16, 5, 1.2, f > .2 ? '#4a4644' : '#d9dee2');
    if (t > 1.2 && t < 2.7 && !still) for (const x of xs) for (let j = 0; j < 30; j++) { const u = (j / 30 + now * 1.7) % 1; box(g, j % 3 ? '#9fd6f5' : '#fff', x + (124 + Math.sin(j * 5) * 12 - x) * u, vy - 26 + (56 - vy + 26) * u - Math.sin(u * 3.14) * 24, 2, 2); }
    if (f > .1) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = f * .5; g.drawImage(LAMP, 74, 6, 100, 100); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } }
  if (C.tint) { g.globalCompositeOperation = 'multiply'; box(g, C.night ? '#a3acd8' : C.tint, 0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  drawBits();
}
function sceneTick(dt) {
  sc.t += dt; const burst = (x, y, n, v) => { if (!calm.matches) for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (.3 + Math.random() * .7); bits.push({ x, y, a: Math.cos(a) * s, b: Math.sin(a) * s - 20, t: 1.6 + Math.random(), c: ['#ffd21f', '#fff', '#2f9bf0', '#ff6a3d', '#ff7fb0', '#4dd08a'][Math.random() * 6 | 0] }); } };
  if (!sc.pop && sc.t > 1.2 * +!calm.matches) { sc.pop = true; sfx.win(); burst(30, 170, 34, 130); burst(194, 170, 34, 130); }
  if (sc.big && sc.pop && Math.random() < dt * 3.2) { burst(20 + Math.random() * 184, 20 + Math.random() * 90, 26, 80); sfx.boom(); }
  if (sc.t > sc.end) { state = 'won'; later('won', 0, 'won', sc.res); }
}
let btn = ''; function buttons() {
  const n = R.presses - pressed, t = light.s === 'red' ? `Red for ${Math.ceil(light.t)}s` : light.s === 'amber' ? 'Stopping' : light.s === 'wait' ? 'Traffic moving' : n > 0 ? `Stop traffic<small>${n} left</small><kbd aria-hidden="true">L</kbd>` : 'Wait for red';
  if (t !== btn) { btn = t; const b = $('light'); b.innerHTML = t; b.dataset.s = light.s; b.setAttribute('aria-disabled', light.s !== 'green' || n <= 0); }
}
let last = 0; function loop(t) { const dt = Math.min(.06, (t - last) / 1000 || 0); last = t; if (!paused || state === 'won' || view === 'title' && state === 'play') tick(dt); draw(); buttons(); requestAnimationFrame(loop); }
function size() { const r = $('stage').getBoundingClientRect(), s = Math.max(.6, Math.min((r.width - 8) / W, (r.height - 14) / H)); k = Math.max(1, Math.min(5, Math.ceil(s * (devicePixelRatio || 1)))); cv.width = W * k; cv.height = H * k; cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px'; }
const fit = new ResizeObserver(size); fit.observe($('stage'));
// ---------- Touch, mouse and keyboard ----------
const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
addEventListener('pointerdown', () => document.body.classList.remove('keys'), true);
cv.addEventListener('pointerdown', e => {
  if (e.button) return; if (e.pointerType === 'mouse' && cv.style.cursor === 'grab') cv.style.cursor = 'grabbing';
  audio(); if (state === 'scene' && !paused && sc.t > .4) { sc.t = 99; return; } if (state !== 'play' || paused || drag) return; const [x, y] = at(e), cx = Math.floor((x - BX) / T), cy = Math.floor((y - BY) / T); if (cx < 0 || cy < 0 || cx > 5 || cy > 5) return;
  const i = grid()[cy * 6 + cx]; if (i < 0) return; if (towing) return towAway(i); const out = i < NH() && isClear(i); try { cv.setPointerCapture(e.pointerId); } catch { } sel = -1; const [lo, hi] = range(i);
  drag = { i, id: e.pointerId, from: L.v[i][3] === 'h' ? x : y, base: pos[i], at: pos[i], lo: out ? -1.2 : lo, hi, far: 0 }; if (hi === lo && !out) sfx.bump();
});
cv.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const [x, y] = at(e), d = ((L.v[drag.i][3] === 'h' ? x : y) - drag.from) / T; drag.far = Math.max(drag.far, Math.abs(d)); drag.at = Math.max(drag.lo, Math.min(drag.hi, drag.base + d)); });
cv.addEventListener('pointermove', e => { // show what the mouse can pick up
  if (e.pointerType !== 'mouse') return; const [x, y] = at(e), cx = Math.floor((x - BX) / T), cy = Math.floor((y - BY) / T), i = state === 'play' && cx >= 0 && cy >= 0 && cx < 6 && cy < 6 ? grid()[cy * 6 + cx] : -1; cv.style.cursor = drag ? 'grabbing' : i < 0 ? 'default' : towing ? 'pointer' : 'grab';
});
function drop(ok) { if (cv.style.cursor === 'grabbing') cv.style.cursor = 'grab';  const d = drag; drag = null; if (!d || state !== 'play') return; if (d.i < NH() && ok && isClear(d.i) && (d.far < .15 || d.at < .3 && d.base > 0 || d.at < -.2)) { return go(d.i); } const q = Math.max(0, Math.round(d.at)); if (ok && q !== d.base) commit(d.i, q); }
cv.addEventListener('pointerup', e => { if (drag?.id === e.pointerId) drop(true); }); cv.addEventListener('pointercancel', e => { if (drag?.id === e.pointerId) drop(false); });
addEventListener('keydown', e => {
  document.body.classList.add('keys');
  if (e.ctrlKey || e.metaKey || e.altKey) return; const K = e.key;
  if (!$('over').hidden) { if (K === 'Escape') { if (view === 'pause') close(); else if (['levels', 'garage', 'records', 'settings'].includes(view)) show('back'); else if (view === 'backup') show('settings'); } if (K === 'Tab') { const f = [...$('panel').querySelectorAll('button,input,textarea')], a = document.activeElement; if (e.shiftKey ? a === f[0] : a === f.at(-1)) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); } } return; }
  const act = { l: press, g: go, u: undo, h: askHint, t: tow, r: restart, p: () => show('pause') }[K.toLowerCase()]; if (act) { audio(); e.preventDefault(); return act(); }
  if (K === 'Escape') { if (drag) { drag = null; return; } return show('pause'); }
  if (document.activeElement !== cv || state !== 'play') return; const dir = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[K];
  if (dir) {
    e.preventDefault(); if (sel < 0 || pos[sel] === OUT) { sel = pos.findIndex(p => p !== OUT); return; }
    if (drag) { const s = L.v[sel][3] === 'h' ? dir[0] : dir[1]; if (s) { const q = drag.at + s; if (q < Math.max(0, drag.lo) || q > drag.hi) { if (sel < NH() && isClear(sel) && q < 0) { drag = null; go(sel); } else sfx.bump(); } else { drag.at = q; sfx.tick(); } } return; }
    const [x, y] = where(sel); let best = -1, bd = 1e9; L.v.forEach((v, i) => { if (i === sel || pos[i] === OUT) return; const [a, b] = where(i), f = (a - x) * dir[0] + (b - y) * dir[1], o = Math.abs((a - x) * dir[1]) + Math.abs((b - y) * dir[0]); if (f > 4 && f + o * 2 < bd) { bd = f + o * 2; best = i; } }); if (best >= 0) { sel = best; sfx.tick(); }
  } else if (K === 'Enter' || K === ' ') { e.preventDefault(); if (sel < 0 || pos[sel] === OUT) sel = pos.findIndex(p => p !== OUT); else if (towing) towAway(sel); else if (drag) { drag.far = 1; const q = drag; drag = null; if (q.at !== q.base) commit(q.i, q.at); } else { const [lo, hi] = range(sel); drag = { i: sel, id: -1, base: pos[sel], at: pos[sel], lo, hi, far: 1 }; sfx.tick(); } }
});
function restart() { if (day) loadDaily(day.n); else load(cur); close(); }
for (const t of ['touchend', 'click']) document.addEventListener(t, audio, { capture: true, passive: true });
$('undo').onclick = undo; $('hint').onclick = askHint; $('tow').onclick = () => { audio(); tow(); }; $('light').onclick = () => { audio(); press(); }; $('go').onclick = () => { audio(); go(); }; $('pause').onclick = $('pause2').onclick = () => { audio(); show('pause'); };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'play' && !paused) show('pause'); ac?.suspend().catch(() => { }); } else if (ac) ac.resume().catch(() => { }); });
// ---------- Menus ----------
const star = on => `<svg viewBox="0 0 16 16" aria-hidden="true" shape-rendering="crispEdges"><path d="M7 1h2v3h1v2h5v2h-2v1h-1v2h1v4h-2v-1H9v-1H7v1H5v1H3v-4h1V9H3V8H1V6h5V4h1z" fill="${on ? '#ffd21f' : '#063468'}" stroke="${on ? '#10202f' : '#cfe3f8'}" stroke-width=".7"/></svg>`;
const COIN = '<svg class="coin" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="#8a5a00"/><circle cx="7.500" cy="7.500" r="6.300" fill="#ffd21f"/><path d="M5 10V6h5v4zM6 8h3" stroke="#8a5a00" stroke-width="1.500" fill="none"/></svg>';
const purse = () => `<span class="purse">${COIN}${save.co} coins</span>`, thumbs = {};
const thumb = id => thumbs[id + save.paint] ||= make(64, 128, q => q.drawImage(sprite(id, paintCol(), 2).art, 0, 0)).toDataURL();
const rankBar = coins => { const r = RANKS[save.rk], n = RANKS[save.rk + 1]; return `<div class="rank"><b>${r[1]}${coins ? `<i class="co">${save.co} coins</i>` : ''}</b>${n ? `<div class="bar" role="img" aria-label="${stars()} of ${n[0]} stars to ${n[1]}"><i style="width:${Math.min(100, (stars() - r[0]) / (n[0] - r[0]) * 100)}%"></i></div><span>${n[0] - stars()} more ${n[0] - stars() === 1 ? 'star' : 'stars'} to ${n[1]}: ${prize(n[2])}</span>` : '<span>Top rank. Every reward is yours.</span>'}</div>`; };
let view = '', back = 'title', keep, armed = '';
const next = () => { const todo = i => open(i) && !save.l[i]; for (let i = save.cu; i < LEVELS.length; i++) if (todo(i)) return i; return LEVELS.findIndex((_, i) => !save.l[i]); }; // carry on from the last level played
const start = i => { save.cu = i; store(); load(i); close(); };
const canSkip = () => !day && cur < LEVELS.length - 1 && !save.l[cur], skipBtn = () => canSkip() ? '<button id="skip">Skip this level<small>You can come back to it for its stars</small></button>' : '';
const KEYS = [['Arrows', 'Choose or slide a vehicle'], ['Enter', 'Pick up or put down'], ['L', 'Stop traffic'], ['G', 'Drive out'], ['U', 'Undo'], ['H', 'Hint'], ['T', 'Tow truck'], ['R', 'Restart'], ['P', 'Pause']];
const keyList = () => `<div class="keys"><h3>Keyboard</h3><dl>${KEYS.map(([k, d]) => `<div><dt>${k}</dt><dd>${d}</dd></div>`).join('')}</dl></div>`;
const VIEWS = {
  title: () => { const n = next(), did = didDaily(), s = streak(); return `<h1>Jam Town</h1>${gifts.length ? `<div class="gift">${gifts.map(x => `<p>${x}</p>`).join('')}</div>` : ''}${rankBar()}<button class="main" data-play="${n < 0 ? 0 : n}">${n < 0 ? 'Play again' : n ? 'Continue level ' + (n + 1) : 'Play'}</button><button id="daily">Daily puzzle<small>${did ? `Done today. Streak: ${s} ${s === 1 ? 'day' : 'days'}` : s ? `Keep your ${s}-day streak going` : 'A new one every day'}</small></button><div class="row"><button data-view="levels">Levels</button><button data-view="garage">Garage</button></div><div class="row"><button data-view="records">Records<small>${won1()} of ${ACH.length} achievements</small></button><button data-view="settings">Settings</button></div>`; },
  levels: () => `<h2>Levels</h2><p>${stars()} of ${LEVELS.length * 3} stars</p>${CHAPTERS.map((c, ci) => { const f = firstOf(ci), n = sizeOf(ci), got = Array.from({ length: n }, (_, i) => save.l[f + i]?.s || 0).reduce((a, b) => a + b, 0); return `<section><h3>${c.name}<span>${got} of ${n * 3} stars</span></h3>${open(f) ? '' : `<button data-chapter="${ci}">Skip to level ${f + 1}</button>`}<div class="lv">${Array.from({ length: n }, (_, j) => { const i = f + j, r = save.l[i]; return open(i) ? `<button data-play="${i}" ${i === cur && !day ? 'data-here' : ''} aria-label="Level ${i + 1}, ${r ? r.s + ' stars, best ' + r.m + ' moves' : 'not finished'}">${i + 1}<span aria-hidden="true">${r ? '★'.repeat(r.s) + '☆'.repeat(3 - r.s) : 'Play'}</span></button>` : `<button class="shut" aria-disabled="true" data-locked="${i}" aria-label="Level ${i + 1}, locked">${i + 1}</button>`; }).join('')}</div></section>`; }).join('')}<div class="foot"><p id="note" role="status"></p><button data-view="back">Back</button></div>`,
  garage: () => { const card = (id, name, cost, pic, on, attr) => { const have = owns(id), rank = typeof cost === 'string'; return `<button class="card" ${attr}="${id}" aria-pressed="${on}" aria-label="${name}, ${on ? 'in use' : have ? 'owned' : rank ? 'reach rank ' + cost : cost + ' coins'}">${pic}<b>${name}</b><span>${on ? 'In use' : have ? 'Use' : rank ? 'Rank: ' + cost : COIN + cost}</span></button>`; };
    return `<h2>Garage</h2><p>${purse()}</p><p>Earn coins from new stars, daily puzzles, achievements and finishing chapters. Nothing here costs real money.</p><h3>Rescue vehicle</h3><div class="cards">${VEHICLES.map(([id, n, c]) => card(id, n, c, id === 'auto' ? '<i class="any">?</i>' : `<img src="${thumb(id)}" alt="">`, save.veh === id, 'data-veh')).join('')}</div><h3>Paint</h3><div class="cards">${PAINTS.map(([id, n, c, p]) => card(id, n, p, `<i class="sw" style="background:${c || 'linear-gradient(90deg,#ffd91c 33%,#1c8ee0 33% 66%,#dc211b 66%)'}"></i>`, save.paint === id, 'data-paint')).join('')}</div><h3>Tow trucks</h3><p>You have ${tows()}. Each one lifts a vehicle out of the way when you are stuck, and is only used up if you finish the level.</p><button id="buytow">Buy a tow truck for ${TOW} coins</button><div class="foot"><p id="note" role="status"></p><button data-view="back">Back</button></div>`; },
  records: () => `<h2>Records</h2>${rankBar()}<p>${done()} of ${LEVELS.length} levels, ${stars()} of ${LEVELS.length * 3} stars.<br>Daily puzzles done: ${save.d.all}. Best streak: ${save.d.best} ${save.d.best === 1 ? 'day' : 'days'}.</p><p>${done() ? 'Saved on this device only. Your best moves for each level show when you finish it.' : 'Finish a level and your records will show here.'}</p><h3>Achievements<span>${won1()} of ${ACH.length}</span></h3><p>Each one is worth ${PAY.medal} coins.</p>${ACH_GROUPS.map(([g, l]) => `<h4>${g}</h4><ul>${l.map(([id, n, d, val, goal]) => { const on = save.a[id], v = Math.min(goal, val()); return `<li class="${on ? 'on' : ''}">${star(on)}<span><b>${n}${on ? ', earned' : ''}</b>${d}${!on && goal > 1 ? `<i class="prog"><i style="width:${v / goal * 100}%"></i></i><small>${v} of ${goal}</small>` : ''}</span></li>`; }).join('')}</ul>`).join('')}<h3>Ranks</h3><ul>${RANKS.slice(1).map(([s, n, r], i) => `<li class="${save.rk > i ? 'on' : ''}">${star(save.rk > i)}<span><b>${n}, ${s} stars</b>${prize(r)}</span></li>`).join('')}</ul><button data-view="back">Back</button>`,
  settings: () => `<h2>Settings</h2><label for="vm">Music<input id="vm" type="range" min="0" max="1" step="0.05" value="${save.m}"></label><label for="vs">Sound effects<input id="vs" type="range" min="0" max="1" step="0.05" value="${save.s}"></label><p>${saveOK ? 'Progress saves by itself on this device. Nothing is sent anywhere.' : 'This browser is blocking saves, so progress will be lost when you close the game. Keep the backup code below.'}</p><button data-view="backup">Back up or restore</button><button data-view="back">Back</button>`,
  backup: () => `<h2>Backup</h2><p>Keep this code somewhere safe. To restore, paste a code over it and press Restore.</p><textarea id="code" aria-label="Backup code" spellcheck="false">${btoa(JSON.stringify(save))}</textarea><p id="note" role="status"></p><div class="row"><button id="copy">Copy code</button><button id="restore">Restore</button></div><button id="wipe">Erase all progress</button><button data-view="settings">Back</button>`,
  pause: () => `<h2>Paused</h2><button class="main" id="resume">Carry on</button><div class="row"><button id="again">Restart level</button><button data-view="levels">Levels</button></div><div class="row"><button data-view="garage">Garage</button><button data-view="settings">Settings</button></div>${skipBtn()}<button data-view="title">Main menu</button>${keyList()}`,
  won: d => `<h2>${day ? 'Daily done!' : d.finished ? `${theme().name} finished!` : 'Out of the jam!'}</h2><div class="stars" role="img" aria-label="${d.s} of 3 stars">${[1, 2, 3].map(i => star(i <= d.s)).join('')}</div><p>${moves} ${moves === 1 ? 'move' : 'moves'}.${day ? '' : ` Your best is ${d.best}.`}${d.s < 3 ? moves <= L.par ? ' Finish without help for three stars.' : ` Three stars needs ${L.par}.` : ''}</p>${d.coins ? `<p class="earn">${COIN}<b>+${d.coins} coins</b> <span>${d.pay.join(', ')}</span></p>` : ''}${medals(d.got)}${d.up.length ? `<div class="gift">${d.up.map(x => `<p>${x}</p>`).join('')}</div>` : day ? '' : rankBar()}${saveOK ? '' : '<p>This browser is blocking saves, so this result will not be kept.</p>'}${day ? `<button class="main" data-view="title">Main menu</button>` : cur < LEVELS.length - 1 ? `<button class="main" data-play="${cur + 1}">Next level</button>` : done() < LEVELS.length ? `<p>That was the last level, but ${LEVELS.length - done()} you skipped ${LEVELS.length - done() === 1 ? 'is' : 'are'} still waiting.</p><button class="main" data-play="${LEVELS.findIndex((_, i) => !save.l[i])}">Play a skipped level</button>` : '<p>That was the last level. The whole town is moving again.</p>'}<div class="row"><button id="again">Play again</button><button data-view="${d.up.length || day ? 'garage' : 'levels'}">${d.up.length || day ? 'Garage' : 'Levels'}</button></div>`,
  crash: () => `<h2>Bump!</h2><p>That was a car in the way. Everyone is fine. Wait for the last car to clear before you drive out.</p><button class="main" id="again">Restart level</button><button id="retry">Keep my moves, retry the crossing</button><button data-view="levels">Levels</button>`,
  moves: () => `<h2>Out of moves</h2><p>The path is still blocked. Take back your last move, or start fresh.</p><button class="main" id="again">Restart level</button><div class="row"><button id="un">Undo last move</button><button data-view="levels">Levels</button></div>${skipBtn()}`,
};
const won1 = () => ACH.filter(x => save.a[x[0]]).length;
const MEDAL = `<svg class="gong" viewBox="0 0 48 56" aria-hidden="true"><path d="M12 30L4 54l9-3 5 5 6-20zM36 30l8 24-9-3-5 5-6-20z" fill="#c8201c"/><circle cx="24" cy="20" r="19" fill="#8a5a00"/><circle cx="24" cy="19" r="17" fill="#ffd21f"/><circle cx="24" cy="19" r="13" fill="#ffe98a"/><path d="M24 8l3.300 7 7.700.900-5.700 5.200 1.500 7.600L24 24.900l-6.800 3.800 1.500-7.600-5.700-5.200 7.700-.900z" fill="#b87400"/></svg>`;
const medals = got => got.length ? `<div class="medals"><h3>${got.length > 1 ? got.length + ' achievements unlocked!' : 'Achievement unlocked!'}</h3>${got.slice(0, 4).map(([, n, d]) => `<div>${MEDAL}<span><b>${n}</b>${d}</span></div>`).join('')}${got.length > 4 ? `<p>And ${got.length - 4} more, all listed in Records.</p>` : ''}</div>` : '';
let news = [], airing = false; // banners waiting to be shown
function announce(got) { if (got.length > 3) news.push([got.length + ' achievements unlocked!', got.slice(0, 3).map(x => x[1]).join(', ') + ' and more. See Records.', got.length]); else for (const x of got) news.push([x[1], x[2], 1]); if (!airing) nextNews(); }
function nextNews() {
  const x = news.shift(), t = $('toast'); airing = !!x; if (!x) { t.hidden = true; return; }
  t.innerHTML = `${MEDAL}<div>${x[2] > 1 ? '' : '<small>Achievement unlocked!</small>'}<b>${x[0]}</b><span>${x[1]}</span></div><em>+${x[2] * PAY.medal}<small>coins</small></em>`; t.hidden = true; void t.offsetWidth; t.hidden = false; sfx.medal(); setTimeout(nextNews, 3800);
}
let ask = ''; // a side panel button waiting for a second press, so a slip does not lose a level in progress
function sidebar() {
  ask = ''; const c = ch(), f = firstOf(c), n = sizeOf(c), a = Array.from({ length: n }, (_, j) => f + j), got = a.reduce((t, i) => t + (save.l[i]?.s || 0), 0), to = Math.max(0, next()), s = streak();
  $('side').innerHTML = (day ? `<div><h2>Daily puzzle</h2><p>${didDaily() ? 'Done today.' : 'The same puzzle for everyone today.'} Streak: ${s} ${s === 1 ? 'day' : 'days'}.</p><button data-lv="${to}">Back to level ${to + 1}</button></div>`
    : `<div><h2>${theme().name}</h2><p>${got} of ${n * 3} stars</p><div class="lv">${a.map(i => { const r = save.l[i], here = i === cur, ok = open(i); return `<button data-lv="${i}" class="${here ? 'here' : ok ? '' : 'shut'}" ${ok ? '' : 'aria-disabled="true"'} ${here ? 'aria-current="true"' : ''} aria-label="Level ${i + 1}, ${r ? r.s + ' stars' : ok ? 'not finished' : 'locked'}">${i + 1}<span aria-hidden="true">${r ? '★'.repeat(r.s) + '☆'.repeat(3 - r.s) : here ? 'Playing' : ok ? 'Play' : 'Locked'}</span></button>`; }).join('')}</div></div>`)
    + rankBar(1) + `<div class="trio"><button data-go="levels">Levels</button><button data-go="daily" ${day ? 'hidden' : ''}>Daily</button><button data-go="garage">Garage</button></div>`;
}
$('side').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; audio(); sfx.tick(); const i = b.dataset.lv === undefined ? -1 : +b.dataset.lv, to = b.dataset.go;
  if (to === 'levels' || to === 'garage') { back = 'pause'; return show(to); }
  if (i >= 0 && !open(i)) return say(`Level ${i + 1} is locked. Finish level ${i} first, or skip ahead from Levels.`); if (i === cur && !day) return say('You are playing this level now.');
  const id = to || 'l' + i; if (state === 'play' && moves && ask !== id) { ask = id; return say(`Press ${to ? 'Daily' : 'level ' + (i + 1)} again to leave this level and lose your moves.`); }
  if (to) { loadDaily(); close(); } else start(i);
});
function show(v, d) {
  if (v === 'back') v = back; else if (['title', 'pause', 'won', 'crash', 'moves'].includes(v)) { back = v; if (d) keep = d; } armed = '';
  view = v; paused = true; drag = null; $('panel').innerHTML = VIEWS[v](d || keep); if (v === 'title' && gifts.length) gifts = []; $('panel').setAttribute('aria-label', $('panel').querySelector('h1,h2').textContent); $('over').hidden = false; $('panel').scrollTop = 0; $('app').inert = true; ($('panel').querySelector('.main') || $('panel').querySelector('button:not([aria-disabled=true]),input')).focus({ preventScroll: true });
  const here = $('panel').querySelector('[data-here]'); if (here) $('panel').scrollTop = here.offsetTop - 180;
}
function close() { $('over').hidden = true; $('app').inert = false; paused = false; view = ''; hud(); sidebar(); cv.focus({ preventScroll: true }); if (due) setTimeout(popup, 400); }
$('panel').addEventListener('input', e => { if (e.target.id === 'vm') save.m = +e.target.value; if (e.target.id === 'vs') { save.s = +e.target.value; } vol(); store(); });
$('panel').addEventListener('change', e => { if (e.target.id === 'vs') sfx.clear(); });
function garage(kind, id) { // use what you own, or press twice to buy
  const list = kind === 'veh' ? VEHICLES : PAINTS, it = list.find(x => x[0] === id), cost = it[kind === 'veh' ? 2 : 3], at = $('panel').scrollTop, tell = t => { $('note').textContent = t; };
  const redo = t => { dress(); store(); show('garage'); $('panel').scrollTop = at; tell(t); $('panel').querySelector(`[data-${kind}="${id}"]`).focus({ preventScroll: true }); };
  if (!owns(id)) { if (typeof cost === 'string') return tell(`Reach the rank of ${cost} to unlock ${it[1]}.`); if (save.co < cost) return tell(`${it[1]} costs ${cost} coins. You need ${cost - save.co} more.`); if (armed !== id) { armed = id; return tell(`Press ${it[1]} again to buy it for ${cost} coins.`); } save.co -= cost; save.own.push(id); sfx.clear(); save[kind] = id; announce(award()); return redo(`${it[1]} is yours, and in use.`); }
  save[kind] = id; redo(`${it[1]} is in use.`);
}
$('panel').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; audio(); sfx.tick(); const note = t => { if ($('note')) $('note').textContent = t; }; // copying finishes later, when this menu may be gone
  if (b.dataset.locked) return note(`Finish level ${b.dataset.locked} first, or skip to the start of a chapter.`); if (b.dataset.play) return start(+b.dataset.play); if (b.dataset.chapter) { const f = firstOf(+b.dataset.chapter); save.sk[f] = 1; return start(f); } if (b.dataset.view) return show(b.dataset.view); if (b.dataset.veh) return garage('veh', b.dataset.veh); if (b.dataset.paint) return garage('paint', b.dataset.paint);
  ({ resume: close, again: restart, skip() { save.sk[cur + 1] = 1; start(cur + 1); }, daily() { loadDaily(); close(); }, un() { undo(); close(); }, retry() { hit = null; marks = []; vel = []; state = 'play'; hv = 0; disp = pos.map((p, i) => p === OUT ? disp[i] : p); bits = []; light = { s: 'green', t: 0 }; cars = []; for (let n = 0; n < 420; n++) traffic(1 / 60); light.t = GREEN; close(); say('Wait for red or stop the traffic. Let the last car clear, then drive out.'); },
    buytow() { if (save.co < TOW) return note(`A tow truck costs ${TOW} coins. You need ${TOW - save.co} more.`); save.co -= TOW; save.tow++; store(); const at = $('panel').scrollTop; show('garage'); $('panel').scrollTop = at; $('note').textContent = `Bought. You have ${tows()}.`; sfx.clear(); $('buytow').focus({ preventScroll: true }); },
    copy() { const t = $('code'); t.select(); (navigator.clipboard?.writeText(t.value) || Promise.reject()).then(() => note('Copied.'), () => note('Copying is blocked here. The code is selected, so use your device’s own copy.')); },
    restore() { try { const o = clean(JSON.parse(atob($('code').value.trim()))); if (!o) throw 0; save = o; promote(); announce(award()); dress(); store(); vol(); note(`Restored ${done()} levels.`); } catch { note('That code is not complete. Copy the whole code and try again.'); } },
    wipe() { if (armed !== 'wipe') { armed = 'wipe'; b.textContent = 'Press again to erase everything'; return; } save = fresh(); dress(); store(); vol(); armed = ''; $('code').value = btoa(JSON.stringify(save)); b.textContent = 'Erase all progress'; note('Progress erased.'); } })[b.id]?.();
});
load(Math.max(0, next())); show('title'); announce(late); size(); requestAnimationFrame(loop);
if (location.hash === '#selftest') window.jam = { get s() { return { state, moves, pos: [...pos], cur, light: light.s, view, pressed, towed, day: day?.n, co: save.co, tow: tows(), rk: save.rk, drag: !!drag }; }, save: () => save, solve, commit: h => commit(h.i, h.q), ready, range, draw, icon: () => { const a = sprite('ambulance', '', 2).art; return make(512, 512, q => { q.imageSmoothingEnabled = false; box(q, '#565b63', 0, 0, 512, 512); box(q, '#fff', 20, 0, 14, 512); box(q, '#fff', 478, 0, 14, 512); q.globalAlpha = .35; q.fillStyle = '#000'; q.fillRect(172, 60, 200, 420); q.globalAlpha = 1; q.drawImage(a, 144, 32, 224, 448); }).toDataURL(); }, load: i => { load(i); close(); }, L: () => L, R: () => R };
