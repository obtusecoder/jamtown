// ---------- Tutorial: shown the first time level 1 is played, and a card the first time Stop traffic appears ----------
// save.tu remembers what has been seen (1 = level 1, 2 = Stop traffic). It stays on this device.
const TOUR = [
  { at: () => boardBox(...cellBox(0, pos[0])), title: 'Welcome to Jam Town', text: () => `This is your ${called(0)}. It is stuck in a jam. Your job is to get it out at the top.` },
  { at: () => { const [x, y, , h] = cellBox(hint.i, 0); return boardBox(x, y, (pos[hint.i] + L.v[hint.i][2]) * T, h); }, title: 'Slide it away', do: 'slide', text: () => document.body.classList.contains('keys') ? 'This long bus is in the way. Press Enter to pick it up, the left arrow twice, then Enter to put it down.' : 'This long bus is in the way. Drag it left, as far as it will go.' },
  { at: () => $('moves'), title: 'Moves', text: () => `Each slide is one move. You have ${R.limit} on this level. Using fewer earns more stars, up to three.` },
  { at: () => $('undo'), title: 'Undo', text: () => 'Takes back your last move. Use it as often as you like.' },
  { at: () => $('hint'), title: 'Hint', text: () => 'Shows you a good move when you are stuck. Hints are free, but you can only get two stars on that level.' },
  { at: () => $('tow'), title: 'Tow truck', text: () => `Lifts one vehicle out of your way. You have ${tows()}. Get more with coins in the Garage. You can only get two stars if you use one.` },
  { at: () => $('pause2').offsetWidth ? $('pause2') : $('pause'), title: 'Pause', text: () => 'Stops the game. You can restart, pick another level, visit the Garage or change the sound here.' },
  { at: () => $('go'), title: 'Drive out', do: 'go', text: () => `The path is clear, so this button is ready. Press it to drive the ${called(0)} out!` },
];
const TOUR_ROAD = [{ at: () => $('light'), title: 'Stop traffic', text: () => `There are cars on the road now. They stop when their light turns red, and then you can drive out. Wait for that, or press this to stop them sooner. You get ${R.presses} ${R.presses === 1 ? 'press' : 'presses'} on this level.` }];
let tour = null; // { steps, n, bit } while a tutorial is on screen
const boardBox = (x, y, w, h) => { const r = cv.getBoundingClientRect(), s = r.width / W; return { left: r.left + x * s, top: r.top + y * s, width: w * s, height: h * s }; };
const seenRoad = () => save.tu & 2 || Object.keys(save.l).some(i => rules(+i).lanes) || dailies() > 0;
function offerTour() { // called whenever a level comes on screen
  if (tour || state !== 'play' || moves) return;
  if (!day && cur === 0 && !(save.tu & 1) && !save.l[0]) startTour(TOUR, 1); else if (R.lanes && !seenRoad()) startTour(TOUR_ROAD, 2);
}
function startTour(steps, bit) { tour = { steps, bit, n: 0 }; paused = bit === 2; showStep(); }
const only = el => { for (const e of [document.querySelector('header'), $('stage'), $('side'), ...$('pad').children]) e.inert = !!el && e !== el; }; // leave one thing usable
function showStep() {
  const s = tour.steps[tour.n], last = tour.n === tour.steps.length - 1; tour.wait = false; if (s.do === 'slide') hint = solve();
  $('app').inert = !s.do; only(s.do === 'slide' ? $('stage') : s.do ? $('go') : null); $('coach').className = s.do ? 'try' : '';
  $('card').innerHTML = `<h2>${s.title}</h2><p id="cardText">${s.text()}</p><div>${tour.steps.length > 1 ? `<span>${tour.n + 1} of ${tour.steps.length}</span>${last ? '' : '<button id="tourSkip">Skip tutorial</button>'}` : ''}${s.do ? '' : `<button class="main" id="tourNext">${last ? 'Got it' : 'Next'}</button>`}</div>`;
  $('card').setAttribute('aria-label', s.title); $('coach').hidden = false; placeStep(); (s.do === 'slide' ? cv : s.do ? $('go') : $('tourNext')).focus({ preventScroll: true }); if (s.do === 'slide') sel = document.body.classList.contains('keys') ? hint.i : -1;
}
function placeStep() { // ring around the thing, card beside it on whichever side has room
  if (!tour || $('coach').hidden) return; const a = tour.steps[tour.n].at(), r = a.getBoundingClientRect ? a.getBoundingClientRect() : a, c = $('card'), w = c.offsetWidth, h = c.offsetHeight, q = 6, st = $('ring').style;
  st.left = r.left - q + 'px'; st.top = r.top - q + 'px'; st.width = r.width + q * 2 + 'px'; st.height = r.height + q * 2 + 'px';
  const up = r.top - q - 14 - h, down = r.top + r.height + q + 14, fits = down + h <= innerHeight - 10; let x = r.left + r.width / 2 - w / 2, y = up >= 10 ? up : fits ? down : Math.max(10, innerHeight - h - 10);
  if (up < 10 && !fits) { if (r.left - q - 14 - w >= 12) x = r.left - q - 14 - w; else if (r.left + r.width + q + 14 + w <= innerWidth - 12) x = r.left + r.width + q + 14; y = Math.max(10, Math.min(innerHeight - h - 10, r.top + r.height / 2 - h / 2)); }
  c.style.left = Math.max(12, Math.min(innerWidth - w - 12, x)) + 'px'; c.style.top = y + 'px';
}
function nextStep() { if (++tour.n >= tour.steps.length) return endTour(); showStep(); }
function endTour() { if (!tour) return; save.tu |= tour.bit; store(); if (tour.bit === 2) paused = false; tour = null; hint = drag = null; $('coach').hidden = true; $('app').inert = false; only(null); if (state === 'play') cv.focus({ preventScroll: true }); }
function tourMove(i, q) { // true if the tutorial turned this move down
  if (tour?.steps[tour.n].do !== 'slide') return false; if (tour.wait || !hint) return true; if (i === hint.i && q === hint.q) return false;
  sfx.bump(); $('cardText').textContent = i === hint.i ? 'Nearly! Slide the bus all the way to the left.' : 'Good try, but it is the outlined bus that is in the way. Slide that one left.'; placeStep(); return true;
}
function tourMoved() { if (tour?.steps[tour.n].do !== 'slide') return; tour.wait = true; $('coach').hidden = true; $('app').inert = true; const t = tour; setTimeout(() => { if (tour === t) nextStep(); }, calm.matches ? 150 : 650); }
function tourKey(e, K) { // true if the tutorial has dealt with this key
  if (!tour) return false; const how = tour.steps[tour.n].do; if (e.repeat && (K === 'Enter' || K === ' ')) { e.preventDefault(); return true; }
  if (K === 'Escape') { if (drag) drag = null; else if (!tour.wait) { e.preventDefault(); endTour(); } return true; }
  if (how === 'go' && K.toLowerCase() === 'g') { audio(); go(); return true; } return how !== 'slide' || tour.wait || document.activeElement !== cv || !(K.startsWith('Arrow') || K === 'Enter' || K === ' ');
}
$('coach').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !tour) return; audio(); sfx.tick(); if (b.id === 'tourSkip') endTour(); else nextStep(); });
addEventListener('resize', placeStep);
