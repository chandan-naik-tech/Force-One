import { Router } from 'express';
import { all } from './db.js';
import { wrap } from './util.js';
import { buildSitemapXml, buildRobotsTxt } from './seoBuilder.js';

export function resolveBaseUrl(req) {
  const envUrl = process.env.SITE_URL?.trim();
  if (envUrl) return envUrl.replace(/\/+$/, '');
  const proto = String(req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const host = String(req.get('x-forwarded-host') || req.get('host') || 'localhost:4000').split(',')[0].trim();
  return `${proto}://${host}`.replace(/\/+$/, '');
}

export function createSeoRouter({ ensureReady }) {
  const router = Router();

  router.get(
    '/sitemap.xml',
    wrap(async (req, res) => {
      const baseUrl = resolveBaseUrl(req);
      let images = [];
      let videos = [];
      const lastmodByType = {};
      let heroImageUrl = null;
      let siteTitle = 'Force One';

      try {
        await ensureReady();
        const [mediaRows, itemRows, settingRows] = await Promise.all([
          all(
            "select kind,source,title,description,url,thumb_url,created_at from media where category<>'ASSET' order by featured desc, sort_order asc, created_at desc"
          ),
          all('select type, max(created_at) as last_at from items group by type'),
          all("select key, value from settings where key in ('hero','site')"),
        ]);

        images = mediaRows.filter(m => m.kind === 'image');
        videos = mediaRows.filter(m => m.kind === 'video');
        for (const row of itemRows) lastmodByType[row.type] = row.last_at;

        for (const s of settingRows) {
          const val = typeof s.value === 'string' ? JSON.parse(s.value) : s.value;
          if (s.key === 'hero' && val?.mediaKind === 'image' && val?.mediaUrl) heroImageUrl = val.mediaUrl;
          if (s.key === 'site' && val?.title) siteTitle = val.title;
        }
      } catch (err) {
        console.error('Sitemap DB query fallback:', err.message);
      }

      const xml = buildSitemapXml({ baseUrl, images, videos, lastmodByType, heroImageUrl, siteTitle });
      res.set('Content-Type', 'application/xml; charset=utf-8');
      res.set('Cache-Control', 'public, max-age=3600, s-maxage=3600');
      res.send(xml);
    })
  );

  router.get('/robots.txt', (req, res) => {
    const baseUrl = resolveBaseUrl(req);
    res.set('Content-Type', 'text/plain; charset=utf-8');
    res.set('Cache-Control', 'public, max-age=3600, s-maxage=3600');
    res.send(buildRobotsTxt(baseUrl));
  });

  return router;
}
