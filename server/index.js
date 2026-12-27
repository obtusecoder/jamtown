// Jam Town sync server, a Cloudflare Worker. It keeps one scrambled save per sync code and cannot read any of them.
//   GET    /v1/<id>  -> 200 {rev, data} | 404 nothing there | 410 deleted
//   PUT    /v1/<id>  {rev, data} -> 200 {rev} | 409 {rev, data} someone else saved first, combine and try again
//   DELETE /v1/<id>  -> 200
import { DurableObject } from 'cloudflare:workers';

const MAX = 128 * 1024, KEEP = 400 * 864e5; // forget a save nobody has synced for 400 days
const json = (status, body, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra } });

export class SaveBox extends DurableObject { // one per id; handles one change at a time
  async load() { return (await this.ctx.storage.get('box')) || null; }
  async write(box) { await this.ctx.storage.put('box', box); await this.ctx.storage.setAlarm(Date.now() + KEEP); }
  async read() { const b = await this.load(); return !b ? [404, { error: 'none' }] : b.gone ? [410, { error: 'deleted' }] : [200, { rev: b.rev, data: b.data }]; }
  async save(rev, data) {
    return this.ctx.blockConcurrencyWhile(async () => {
      const b = await this.load(); if (b?.gone) return [410, { error: 'deleted' }];
      if ((b?.rev || 0) !== rev) return b ? [409, { rev: b.rev, data: b.data }] : [404, { error: 'none' }];
      await this.write({ rev: rev + 1, data }); return [200, { rev: rev + 1 }];
    });
  }
  async remove() { if (await this.load()) await this.write({ gone: 1 }); return [200, { ok: true }]; } // a marker, so other linked devices stop syncing too
  async alarm() { await this.ctx.storage.deleteAll(); }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '', ok = env.ORIGINS.split(',').map(x => x.trim()).includes(origin);
    if (req.method === 'GET' && url.pathname === '/') return new Response('Jam Town sync is running.', { headers: { 'Content-Type': 'text/plain' } });
    if (!ok) return json(403, { error: 'origin' });
    const cors = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, PUT, DELETE', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
    const id = url.pathname.match(/^\/v1\/([0-9a-f]{32})$/)?.[1]; if (!id) return json(404, { error: 'path' }, cors);
    if (env.LIMIT) { const { success } = await env.LIMIT.limit({ key: req.headers.get('CF-Connecting-IP') || 'local' }); if (!success) return json(429, { error: 'slow down' }, cors); }
    const box = env.SAVES.get(env.SAVES.idFromName(id)); let out;
    if (req.method === 'GET') out = await box.read();
    else if (req.method === 'DELETE') out = await box.remove();
    else if (req.method === 'PUT') {
      if (+(req.headers.get('Content-Length') || 0) > MAX) return json(413, { error: 'too big' }, cors);
      const text = await req.text(); if (text.length > MAX) return json(413, { error: 'too big' }, cors);
      let b; try { b = JSON.parse(text); } catch { } if (!b || !Number.isInteger(b.rev) || b.rev < 0 || typeof b.data !== 'string' || !/^[A-Za-z0-9+/]{40,}={0,2}$/.test(b.data)) return json(400, { error: 'format' }, cors);
      out = await box.save(b.rev, b.data);
    } else return json(405, { error: 'method' }, cors);
    return json(out[0], out[1], cors);
  },
};
