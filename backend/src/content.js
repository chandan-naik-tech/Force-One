import { Router } from 'express';
import crypto from 'crypto';
import { all, get, run } from './db.js';
import { requireAuth, isAuthed } from './auth.js';
import { wrap } from './util.js';

const r = Router();
const KEYS = ['vehicle', 'hero', 'about', 'site', 'copy'];
const TYPES = ['journey', 'memory', 'feature', 'service', 'variant'];
const BY_ORDER = ['feature', 'variant'];

const obj = (req, res, next) =>
  req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? next()
    : res.status(400).json({ error: 'Invalid data' });

const parseJson = v => (typeof v === 'string' ? JSON.parse(v) : v);
const out = x => x && { id: x.id, created_at: x.created_at, data: parseJson(x.data) };

r.get(
  '/settings',
  wrap(async (req, res) => {
    res.set('Cache-Control', 'no-cache');
    const rows = await all('select key,value from settings');
    res.json(Object.fromEntries(rows.map(x => [x.key, parseJson(x.value)])));
  })
);

r.put(
  '/settings/:key',
  requireAuth,
  obj,
  wrap(async (req, res) => {
    if (!KEYS.includes(req.params.key)) return res.status(404).json({ error: 'Unknown setting' });
    await run(
      'insert into settings(key,value) values($1,$2::jsonb) on conflict(key) do update set value=excluded.value',
      req.params.key,
      JSON.stringify(req.body)
    );
    res.json(req.body);
  })
);

r.get(
  '/items/:type',
  wrap(async (req, res) => {
    const t = req.params.type;
    if (!TYPES.includes(t)) return res.status(404).json({ error: 'Unknown type' });
    if (t === 'service' && !isAuthed(req)) {
      const s = await get("select value from settings where key='site'");
      if (!s || !parseJson(s.value).showServices) return res.json([]);
    }
    const order = BY_ORDER.includes(t)
      ? "coalesce(nullif(data->>'order','')::integer,9999), seq asc"
      : `coalesce(data->>'date','') ${t === 'journey' ? 'asc' : 'desc'}, seq desc`;
    const rows = await all(`select id,data,created_at from items where type=$1 order by ${order}`, t);
    res.json(rows.map(out));
  })
);

r.post(
  '/items/:type',
  requireAuth,
  obj,
  wrap(async (req, res) => {
    if (!TYPES.includes(req.params.type)) return res.status(404).json({ error: 'Unknown type' });
    const id = crypto.randomUUID();
    await run('insert into items(id,type,data) values($1,$2,$3::jsonb)', id, req.params.type, JSON.stringify(req.body));
    res.status(201).json(out(await get('select id,data,created_at from items where id=$1', id)));
  })
);

r.put(
  '/items/:type/:id',
  requireAuth,
  obj,
  wrap(async (req, res) => {
    const c = (
      await run(
        'update items set data=$1::jsonb where id=$2 and type=$3',
        JSON.stringify(req.body),
        req.params.id,
        req.params.type
      )
    ).changes;
    c
      ? res.json(out(await get('select id,data,created_at from items where id=$1', req.params.id)))
      : res.status(404).json({ error: 'Not found' });
  })
);

r.delete(
  '/items/:type/:id',
  requireAuth,
  wrap(async (req, res) => {
    await run('delete from items where id=$1 and type=$2', req.params.id, req.params.type);
    res.json({ ok: true });
  })
);

r.get(
  '/stats',
  requireAuth,
  wrap(async (req, res) => {
    const m = await all("select kind,count(*)::int c from media where category<>'ASSET' group by kind");
    const i = await all('select type,count(*)::int c from items group by type');
    const g = (a, k, f) => a.find(x => x[f] === k)?.c || 0;
    res.json({
      images: g(m, 'image', 'kind'),
      videos: g(m, 'video', 'kind'),
      memories: g(i, 'memory', 'type'),
      journeys: g(i, 'journey', 'type'),
      services: g(i, 'service', 'type'),
      variants: g(i, 'variant', 'type'),
      features: g(i, 'feature', 'type'),
    });
  })
);

export default r;
