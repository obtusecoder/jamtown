// ---------- Sync between devices (optional) ----------
// A 16-character code links devices. It never leaves the device: it makes both the address of the online copy and the key that
// scrambles it, so whoever runs the server can read neither. The server only keeps the latest scrambled copy (server/index.js).
const SYNC_URL = /*SYNC_URL*/'', LINK = 'jamtown.sync', CROCK = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', canSync = !!SYNC_URL && !!globalThis.crypto?.subtle;
let link = null, keys = null, rev = -1, sent = '', busy = false, again = false, packed = null, syncState = '', timer = 0;
const tidy = t => t.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'), pretty = c => c.match(/.{4}/g).join('-');
const stable = v => Array.isArray(v) ? '[' + v.map(stable).join() + ']' : v && typeof v === 'object' ? '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + stable(v[k])).join() + '}' : JSON.stringify(v);
const shared = x => { const { m, s, run, tu, ...o } = x; return stable(o); }, b64 = u => { let t = ''; for (let i = 0; i < u.length; i += 8192) t += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(t); }, un64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
async function unlockKeys(code) {
  const te = new TextEncoder(), base = await crypto.subtle.importKey('raw', te.encode(code), 'HKDF', false, ['deriveBits', 'deriveKey']), how = info => ({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('jamtown'), info: te.encode(info) });
  const id = new Uint8Array(await crypto.subtle.deriveBits(how('address'), base, 128));
  return { id: [...id].map(b => b.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.deriveKey(how('scramble'), base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']) };
}
const seal = async (t, k) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k.key, new TextEncoder().encode(t))), u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); return b64(u); };
const unseal = async (t, k) => { const u = un64(t); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.subarray(0, 12) }, k.key, u.subarray(12)))); };
async function call(method, k, body, keepalive) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
  try { const r = await fetch(`${SYNC_URL}/v1/${k.id}`, { method, signal: stop.signal, keepalive: !!keepalive, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body), cache: 'no-store' }); let d = null; try { d = await r.json(); } catch { } return { status: r.status, d }; } finally { clearTimeout(t); }
}
const setLink = l => { link = l; try { l ? localStorage.setItem(LINK, JSON.stringify(l)) : localStorage.removeItem(LINK); } catch { } };
const ago = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'just now' : m < 60 ? `${m} ${m === 1 ? 'minute' : 'minutes'} ago` : m < 1440 ? `${Math.round(m / 60)} ${Math.round(m / 60) === 1 ? 'hour' : 'hours'} ago` : `on ${new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`; };
const syncText = () => !link ? 'Sync is off.' : syncState === 'busy' ? 'Syncing…' : syncState === 'offline' ? `Waiting for a connection. Your progress is safe on this device and will sync by itself.${link.at ? ` Last synced ${ago(link.at)}.` : ''}` : syncState === 'limit' ? 'The sync service is busy. It will try again by itself, and your progress is safe on this device.' : syncState === 'update' ? 'Your online copy is from a newer version of the game. Close the game and open it again to update.' : link.at ? `Synced ${ago(link.at)}.` : 'Not synced yet.';
const paintSync = s => { if (s !== undefined) syncState = s; const e = $('syncState'); if (e) e.textContent = syncText(); };
function adopt(remote) { // bring another device's progress into this one
  const next = merge(save, remote); if (shared(next) === shared(save)) return; const veh = save.veh + save.paint, at = $('panel').scrollTop;
  save = next; gifts.push(...promote()); const got = award(); quiet = true; store(); quiet = false; if (save.veh + save.paint !== veh) dress(); announce(got); hud(); sidebar();
  if (!$('over').hidden && ['title', 'levels', 'records'].includes(view)) { show(view); $('panel').scrollTop = at; }
}
let quiet = false;
async function sync(leaving) {
  if (!canSync || !link) return; if (busy) { again = true; return; } busy = true; clearTimeout(timer); const mine = link; paintSync('busy'); let end = 'offline';
  try {
    if (!keys) keys = await unlockKeys(link.code); const k = keys; let pull = !leaving || rev < 0;
    for (let tries = 0; tries < 6; tries++) {
      let r; if (pull) r = await call('GET', k); else { const now = shared(save); if (now === sent) { end = ''; break; } if (packed?.text !== now) packed = { text: now, data: await seal(now, k) }; r = await call('PUT', k, { rev, data: packed.data }, leaving); if (r.status === 200) { rev = r.d.rev; sent = now; end = ''; break; } }
      if (link !== mine) return; // unlinked while waiting
      if (r.status === 410) { unlink(); $('note') && ($('note').textContent = 'The online copy was deleted, so sync is off. Your progress is still on this device.'); return; }
      if (r.status === 404) { rev = 0; sent = ''; pull = false; continue; }
      if (r.status === 429 || r.status >= 500) { end = 'limit'; break; } if (r.status !== 200 && r.status !== 409) { end = 'limit'; break; }
      const raw = await unseal(r.d.data, k); if (link !== mine) return; const remote = clean(raw); if (!remote) { end = 'update'; break; } rev = r.d.rev; adopt(remote); sent = shared(remote); pull = false;
    }
    if (!end) setLink(Object.assign(mine, { at: Date.now() }));
  } catch { end = 'offline'; } finally {
    busy = false; if (link === mine) { paintSync(end); if (again) { again = false; sync(); } else if (end === 'offline' || end === 'limit') timer = setTimeout(sync, 60000); } else again = false;
  }
}
const unlink = () => { setLink(null); keys = packed = null; rev = -1; sent = ''; clearTimeout(timer); if (view === 'sync') show('sync'); };
const newCode = () => [...crypto.getRandomValues(new Uint8Array(16))].map(b => CROCK[b & 31]).join('');
async function startSync(code, joining) { // returns an error to show, or nothing when linked
  let k; try { k = await unlockKeys(code); if (joining) { const r = await call('GET', k); if (r.status === 404) return 'No progress found for that code. Check each character and try again.'; if (r.status === 410) return 'The online copy for that code was deleted. Start a new one on either device.'; if (r.status !== 200) return 'The sync service is busy. Try again in a minute.'; await unseal(r.d.data, k); } } catch { return 'Could not connect. Check your internet and try again.'; }
  keys = k; packed = null; rev = -1; sent = ''; setLink({ code, at: 0 }); show('sync'); sync();
}
if (canSync) {
  try { const l = JSON.parse(localStorage.getItem(LINK)); if (l && tidy(l.code || '').length === 16) link = { code: tidy(l.code), at: +l.at || 0 }; } catch { }
  changed = () => { // scramble straight away, so that if the game is closed the update can leave at once
    if (!link || quiet) return; clearTimeout(timer); timer = setTimeout(sync, 50);
    if (keys) { const text = shared(save), k = keys; seal(text, k).then(data => { if (keys === k && shared(save) === text) packed = { text, data }; }).catch(() => { }); }
  };
  document.addEventListener('visibilitychange', () => document.hidden ? sync(true) : sync()); addEventListener('online', () => sync()); addEventListener('pagehide', () => sync(true));
}
addEventListener('storage', e => { // the game is also open in another tab: keep both in step, so neither overwrites the other
  if (e.key === LINK && !e.newValue && link) return unlink(); if (e.key !== KEY || !e.newValue) return;
  let other = null; try { other = clean(JSON.parse(e.newValue)); } catch { } if (!other) return;
  if (!Object.keys(other.l).length && !Object.keys(other.a).length && done()) { save = other; dress(); hud(); sidebar(); if (!$('over').hidden && ['title', 'levels', 'records', 'garage'].includes(view)) show(view); } else adopt(other); // the first case is progress erased there
});
