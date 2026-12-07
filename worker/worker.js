// Viinz Augen-Wand: Cloudflare Worker mit KV-Speicher.
// Bindings: KV-Namespace "EYES" (Variable name EYES), Secret "ADMIN_TOKEN".
const BAD = ['fister','fick','wichs','hure','nutte','schlampe','arsch','penis','vagina','porn','sex','anal','nazi','hitler','heil','neger','nigg','fag','schwuchtel','kanake','spast','mongo','bitch','fuck','shit','cunt','rape','vergewalt','pedo','kinderfick','dick','cock','pussy','whore','retard'];
const MAP = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '@': 'a', '$': 's', '!': 'i' };
const MAX = 200;

function bad(n) {
  const s = n.toLowerCase().replace(/[01345@$!]/g, c => MAP[c]).replace(/[^a-zäöüß]/g, '');
  return BAD.some(w => s.includes(w));
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = ['https://viinz.xyz', 'https://www.viinz.xyz'];
    const cors = {
      'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0],
      'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'content-type,x-admin',
      'Vary': 'Origin'
    };
    const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'content-type': 'application/json', 'cache-control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const url = new URL(req.url);
    const list = async () => (await env.EYES.get('list', 'json')) || [];

    if (url.pathname === '/eyes' && req.method === 'GET') {
      return json((await list()).slice(-60));
    }

    if (url.pathname === '/eyes' && req.method === 'POST') {
      let body; try { body = await req.json(); } catch { return json({ error: 'bad' }, 400); }
      const n = String(body.n || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16);
      if (!n) return json({ error: 'empty' }, 400);
      if (bad(n)) return json({ error: 'blocked' }, 422);
      const ip = req.headers.get('CF-Connecting-IP') || 'x';
      if (await env.EYES.get('rl:' + ip)) return json({ error: 'slow' }, 429);
      const l = await list();
      if (l.some(e => e.n.toLowerCase() === n.toLowerCase())) return json({ error: 'taken' }, 409);
      const item = { id: crypto.randomUUID().slice(0, 8), n, t: Date.now() };
      l.push(item);
      while (l.length > MAX) l.shift();
      await env.EYES.put('list', JSON.stringify(l));
      await env.EYES.put('rl:' + ip, '1', { expirationTtl: 60 });
      return json(item, 201);
    }

    const m = url.pathname.match(/^\/eyes\/([\w-]+)$/);
    if (m && req.method === 'DELETE') {
      if (!env.ADMIN_TOKEN || req.headers.get('x-admin') !== env.ADMIN_TOKEN) return json({ error: 'forbidden' }, 403);
      const l = (await list()).filter(e => e.id !== m[1]);
      await env.EYES.put('list', JSON.stringify(l));
      return json({ ok: true });
    }

    return json({ error: 'not found' }, 404);
  }
};
