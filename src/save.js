// ---------- Saves: kept on this device, and optionally synced (see sync.js) ----------
// Coins and tow trucks are worked out from what the player has done, never stored as totals.
// That is what lets two devices be combined without paying twice for the same thing.
const KEY = 'jamtown.v2', OLD_KEY = 'jamtown.v1', FREE = ['auto', 'ambulance', 'fire engine', 'bus', 'std'];
// Achievements: id, name, how to earn it, progress so far, target. Counters are per device: see add() and tally().
const threes = () => Object.values(save.l).filter(r => r.s === 3).length, calmly = () => Object.values(save.l).filter(r => r.b).length;
const chapterBest = f => Math.max(...CHAPTERS.map((_, c) => Array.from({ length: sizeOf(c) }, (_, j) => save.l[firstOf(c) + j]).filter(f).length / sizeOf(c)));
const ACH_GROUPS = [
  ['Rescues', [
    ['first', 'First rescue', 'Get a vehicle out of the jam', () => done() + dailies(), 1], ['ten', 'Warmed up', 'Finish 10 levels', () => done(), 10], ['all', 'Night shift over', 'Finish 20 levels', () => done(), 20], ['fifty', 'Half the town', 'Finish 50 levels', () => done(), 50], ['hundred', 'Town cleared', 'Finish all 100 levels', () => done(), 100],
    ['res', 'Busy crew', 'Rescue 100 vehicles, replays included', () => tally('res'), 100], ['chapter', 'Chapter closed', 'Finish every level in a chapter', () => chapterBest(r => r) >= 1 ? 1 : 0, 1], ['tour', 'All weathers', 'Finish a level in all 12 chapters', () => CHAPTERS.filter((_, c) => Array.from({ length: sizeOf(c) }, (_, j) => save.l[firstOf(c) + j]).some(Boolean)).length, 12],
    ['zebra', 'Look both ways', 'Finish a level with a crossing', () => tally('zebra'), 1], ['cone', 'Mind the hole', 'Finish a level with roadworks', () => tally('cone'), 1], ['train', 'Right on track', 'Finish a level with a railway', () => tally('train'), 1], ['both', 'Two for one', 'Finish a level with two rescues', () => tally('two'), 1], ['both10', 'Double act', 'Finish 10 levels with two rescues', () => tally('two'), 10],
  ]],
  ['Stars', [
    ['three', 'Clean driving', 'Earn three stars on any level', threes, 1], ['three10', 'Top marks', 'Earn three stars on 10 levels', threes, 10], ['three25', 'Smooth operator', 'Earn three stars on 25 levels', threes, 25], ['three50', 'Master planner', 'Earn three stars on 50 levels', threes, 50],
    ['fifteen', 'Star collector', 'Earn 30 stars', () => stars(), 30], ['perfect', 'Shining bright', 'Earn 60 stars', () => stars(), 60], ['s150', 'Constellation', 'Earn 150 stars', () => stars(), 150], ['s300', 'Every last star', 'Earn all 300 stars', () => stars(), 300],
    ['flawless', 'Flawless', 'Earn three stars on every level in a chapter', () => chapterBest(r => r?.s === 3) >= 1 ? 1 : 0, 1], ['better', 'Second thoughts', 'Go back and improve your stars on a level', () => tally('better'), 1],
  ]],
  ['Driving skill', [
    ['gap', 'Mind the gap', 'Cross a busy road while the lights are green', () => tally('green'), 1], ['gap10', 'Nerves of steel', 'Do that on 10 levels', () => tally('green'), 10], ['calm10', 'Patient driver', 'Finish 10 busy levels without Stop traffic', calmly, 10], ['calm50', 'Zen driver', 'Finish 50 busy levels without Stop traffic', calmly, 50],
    ['solo', 'Own steam', 'Finish level 10 or later without help', () => tally('solo'), 1], ['run10', 'On a roll', 'Finish 10 in a row without a hint or tow truck', () => save.best, 10], ['wire', 'Down to the wire', 'Finish a level using every move allowed', () => tally('wire'), 1], ['bump', 'Bumper car', 'Bump into traffic 10 times', () => tally('bump'), 10],
  ]],
  ['Daily puzzle', [
    ['day1', 'Fresh start', 'Finish a daily puzzle', () => dailies(), 1], ['day25', 'Regular', 'Finish 25 daily puzzles', () => dailies(), 25], ['week', 'Every day counts', 'Reach a 7-day streak', () => bestRun(), 7], ['month', 'Part of the furniture', 'Reach a 30-day streak', () => bestRun(), 30],
  ]],
  ['Garage', [
    ['shop', 'New wheels', 'Unlock a vehicle or paint', () => save.own.length, 1], ['own6', 'Collector', 'Unlock 6 vehicles or paints', () => save.own.length, 6], ['ownall', 'Full garage', 'Unlock every vehicle and paint', () => save.own.length, VEHICLES.length + PAINTS.length - FREE.length],
    ['tow1', 'Lift off', 'Finish a level using a tow truck', () => tally('tow'), 1], ['boss', 'In charge', 'Reach the rank of Controller', () => save.rk, 5],
  ]],
];
const ACH = ACH_GROUPS.flatMap(g => g[1]);
const award = () => { // hand out anything newly earned, with its coins
  const got = ACH.filter(([id, , , val, goal]) => !save.a[id] && val() >= goal); for (const x of got) save.a[x[0]] = 1; return got;
};
const COUNTS = ['res', 'zebra', 'cone', 'train', 'two', 'better', 'green', 'solo', 'wire', 'bump', 'tow', 'used', 'bought']; // things counted per device, see ACH_GROUPS
// l levels, a achievements, own unlocked items, sk levels opened by skipping, dl days with a finished daily puzzle, k counters for each device,
// best longest run without help, veh/paint chosen at time vt, cu last level played at time ct, adj corrections carried over from saves made before syncing (no co or tow means none, which is not the same as 0 when combining). tu parts of the tutorial seen. m, s, run and tu stay on this device.
const fresh = () => ({ v: 2, l: {}, a: {}, own: [], sk: {}, dl: {}, k: {}, best: 0, rk: 0, veh: 'auto', paint: 'std', vt: 0, cu: 0, ct: 0, adj: { all: 0, run: 0 }, m: .45, s: .8, run: 0, tu: 0 });
let save = fresh(), saveOK = true, DEVICE = '';
try { DEVICE = localStorage.getItem('jamtown.device') || ''; } catch { }
if (!/^[a-z0-9]{8}$/.test(DEVICE)) { DEVICE = Array.from({ length: 8 }, () => '0123456789abcdefghijklmnopqrstuvwxyz'[Math.random() * 36 | 0]).join(''); try { localStorage.setItem('jamtown.device', DEVICE); } catch { } }
const tally = (k, x = save) => Object.values(x.k).reduce((n, d) => n + (d[k] || 0), 0), add = (k, n = 1) => { const d = save.k[DEVICE] ||= {}; d[k] = (d[k] || 0) + n; };
const runs = x => { let prev = -9, n = 0; return Object.keys(x.dl).map(Number).sort((p, q) => p - q).map(d => { n = d === prev + 1 ? n + 1 : 1; prev = d; return [d, n]; }); }; // each daily puzzle day, with the streak it reached
const starsOf = x => Object.values(x.l).reduce((n, r) => n + r.s, 0), ranked = (x, k) => RANKS.slice(1, x.rk + 1).reduce((n, r) => n + (r[2][k] || 0), 0);
const priceOf = id => { const v = VEHICLES.find(i => i[0] === id), c = v ? v[2] : PAINTS.find(i => i[0] === id)[3]; return typeof c === 'number' ? c : 0; };
const wealth = x => (x.adj.co || 0) + starsOf(x) * PAY.star + Object.values(x.l).filter(r => r.b).length * PAY.noPress + CHAPTERS.filter((_, c) => Array.from({ length: sizeOf(c) }, (_, j) => x.l[firstOf(c) + j]).every(Boolean)).length * PAY.chapter
  + Object.keys(x.a).length * PAY.medal + runs(x).reduce((n, [, r]) => n + PAY.daily + PAY.streak * Math.min(7, r), 0) + ranked(x, 'co') - x.own.reduce((n, id) => n + priceOf(id), 0) - tally('bought', x) * TOW;
const trucks = x => 1 + (x.adj.tow || 0) + ranked(x, 'tow') + tally('bought', x) - tally('used', x);
const coins = () => Math.max(0, wealth(save)), stock = () => Math.max(0, trucks(save)), dailies = () => save.adj.all + Object.keys(save.dl).length, bestRun = () => runs(save).reduce((n, r) => Math.max(n, r[1]), save.adj.run);
const count = (x, d = 0) => Number.isFinite(x) && x >= 0 && x < 1e6 ? x | 0 : d, stamp = x => Number.isFinite(x) && x > 0 ? Math.min(x, Date.now() + 864e5) : 0;
const clean = d => { // accept only what we expect from storage, a pasted code or another device
  if (!d || d.v !== 1 && d.v !== 2 || !d.l || typeof d.l !== 'object') return null;
  const o = fresh();
  for (let i = 0; i < LEVELS.length; i++) { const r = d.l[i]; if (r && r.s >= 1 && r.s <= 3 && r.m >= 0 && r.m < 999) { o.l[i] = { s: r.s | 0, m: Math.max(LEVELS[i].par, r.m | 0) }; if (r.b) o.l[i].b = 1; } }
  for (const [k] of ACH) if (d.a?.[k]) o.a[k] = 1;
  o.tu = count(d.tu) & 3; for (const k of ['m', 's']) if (d[k] >= 0 && d[k] <= 1) o[k] = +d[k];
  const st = starsOf(o); o.rk = Math.min(RANKS.length - 1, count(d.rk)); if (RANKS[o.rk][0] > st) o.rk = 0;
  const all = [...VEHICLES.map(v => v[0]), ...PAINTS.map(p => p[0])]; if (Array.isArray(d.own)) o.own = [...new Set(d.own.filter(x => all.includes(x) && !FREE.includes(x)))].sort();
  const has = x => FREE.includes(x) || o.own.includes(x); if (VEHICLES.some(v => v[0] === d.veh) && has(d.veh)) o.veh = d.veh; if (PAINTS.some(p => p[0] === d.paint) && has(d.paint)) o.paint = d.paint;
  o.cu = Math.min(LEVELS.length - 1, count(d.cu)); for (let i = 1; i < LEVELS.length; i++) if (d.sk?.[i]) o.sk[i] = 1;
  if (d.v === 2) {
    o.vt = stamp(d.vt); o.ct = stamp(d.ct); o.best = count(d.best); o.run = count(d.run);
    for (const n of Object.keys(d.dl || {}).slice(0, 5000)) if (/^\d{5}$/.test(n)) o.dl[n] = 1;
    for (const [id, c] of Object.entries(d.k || {}).slice(0, 200)) if (/^[a-z0-9]{1,8}$/.test(id) && c) { const e = {}; for (const k of COUNTS) if (count(c[k])) e[k] = count(c[k]); if (Object.keys(e).length) o.k[id] = e; }
    for (const k of ['co', 'tow', 'all', 'run']) if (Number.isFinite(d.adj?.[k]) && Math.abs(d.adj[k]) < 1e6) o.adj[k] = d.adj[k] | 0;
    return o;
  }
  // a save from before syncing: keep its exact totals by noting the difference in adj
  const e = {}; for (const k of COUNTS) if (count(d.c?.[k])) e[k] = count(d.c[k]); for (const [a, k] of [['gap', 'green'], ['both', 'two'], ['solo', 'solo']]) if (o.a[a]) e[k] = Math.max(1, e[k] || 0); if (Object.keys(e).length) o.k.old = e;
  o.best = count(d.c?.best); o.run = count(d.c?.run); const n = Math.min(count(d.d?.n), count(d.d?.all), 400), last = count(d.d?.last); if (last > 1e4 && last < 1e5) for (let i = 0; i < n; i++) o.dl[last - i] = 1;
  o.adj.all = Math.max(0, count(d.d?.all) - Object.keys(o.dl).length); o.adj.run = count(d.d?.best);
  o.adj.co = (d.co === undefined ? st * PAY.star + Object.keys(o.a).length * PAY.medal : count(d.co)) - wealth(o); o.adj.tow = count(d.tow, 1) - trucks(o);
  return o;
};
const merge = (x, y) => { // combine this device (x) with another (y): the best of both, in any order, any number of times
  const o = fresh(), max = Math.max; for (const k of ['m', 's', 'run', 'tu']) o[k] = x[k];
  for (const i of new Set([...Object.keys(x.l), ...Object.keys(y.l)])) { const p = x.l[i], q = y.l[i]; o.l[i] = p && q ? { s: max(p.s, q.s), m: Math.min(p.m, q.m), ...(p.b || q.b ? { b: 1 } : {}) } : { ...(p || q) }; }
  for (const k of ['a', 'sk', 'dl']) o[k] = { ...x[k], ...y[k] }; o.own = [...new Set([...x.own, ...y.own])].sort(); o.rk = max(x.rk, y.rk); o.best = max(x.best, y.best);
  for (const id of new Set([...Object.keys(x.k), ...Object.keys(y.k)])) { o.k[id] = {}; for (const k of COUNTS) { const n = max(x.k[id]?.[k] || 0, y.k[id]?.[k] || 0); if (n) o.k[id][k] = n; } }
  for (const k of ['co', 'tow', 'all', 'run']) { const n = max(x.adj[k] ?? -Infinity, y.adj[k] ?? -Infinity); if (n > -Infinity) o.adj[k] = n; }
  const look = q => (q.veh === 'auto' && q.paint === 'std' ? '0' : '1') + q.veh + q.paint, v = y.vt > x.vt || y.vt === x.vt && look(y) > look(x) ? y : x, c = y.ct > x.ct || y.ct === x.ct && y.cu > x.cu ? y : x; // latest choice wins; ties go the same way on every device
  o.veh = v.veh; o.paint = v.paint; o.vt = v.vt; o.cu = c.cu; o.ct = c.ct; return o;
};
try {
  const raw = localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY); let good = null; try { good = clean(JSON.parse(raw)); } catch (e) { console.warn('Save could not be read', e); }
  if (good) save = good; else if (raw) localStorage.setItem(KEY + '.unreadable', raw); // never throw away a save we could not read
} catch { }
let changed = () => { }; // sync.js listens here
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); saveOK = true; } catch { saveOK = false; } changed(); };
const done = () => Object.keys(save.l).length, stars = () => starsOf(save);
const open = i => i === 0 || !!save.l[i - 1] || !!save.l[i] || !!save.sk[i], owns = x => FREE.includes(x) || save.own.includes(x);
function promote() { // give every rank reward the player's stars have reached
  const got = []; while (save.rk < RANKS.length - 1 && stars() >= RANKS[save.rk + 1][0]) { const [, n, r] = RANKS[++save.rk]; if (r.own && !save.own.includes(r.own)) save.own.push(r.own); got.push(`<b>New rank: ${n}.</b> You get ${prize(r)}.`); } return got;
}
let gifts = promote(); const late = award(); store(); // late = new achievements an existing save has already earned
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const didDaily = () => !!save.dl[today()], streak = () => { const t = today(), r = Object.fromEntries(runs(save)); return r[t] || r[t - 1] || 0; };
