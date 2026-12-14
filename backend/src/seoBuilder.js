const PUBLIC_ROUTES = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/my-force-one', changefreq: 'monthly', priority: '0.9' },
  { path: '/3d', changefreq: 'monthly', priority: '0.9' },
  { path: '/gallery', changefreq: 'weekly', priority: '0.9' },
  { path: '/videos', changefreq: 'weekly', priority: '0.8' },
  { path: '/journey', changefreq: 'monthly', priority: '0.8' },
  { path: '/features', changefreq: 'monthly', priority: '0.8' },
  { path: '/memories', changefreq: 'weekly', priority: '0.8' },
  { path: '/about', changefreq: 'monthly', priority: '0.7' },
];

const ROUTE_ITEM_TYPES = {
  '/my-force-one': ['variant', 'service'],
  '/journey': ['journey'],
  '/features': ['feature'],
  '/memories': ['memory'],
};

const escXml = v =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const toIsoDate = v => {
  if (!v) return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
};

const absUrl = (baseUrl, maybeRel) => {
  if (!maybeRel) return null;
  const s = String(maybeRel).trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  return `${baseUrl}${s.startsWith('/') ? '' : '/'}${s}`;
};

function youtubeId(url) {
  const m = String(url || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m ? m[1] : null;
}

export function buildSitemapXml({ baseUrl, images = [], videos = [], lastmodByType = {}, heroImageUrl = null, siteTitle = 'Force One' }) {
  const cleanBase = String(baseUrl || '').replace(/\/+$/, '');
  const nowIso = new Date().toISOString();

  const latestMediaDate = kind => {
    const list = kind === 'image' ? images : videos;
    let max = null;
    for (const m of list) {
      const iso = toIsoDate(m.created_at);
      if (iso && (!max || iso > max)) max = iso;
    }
    return max;
  };

  const routeLastmod = path => {
    if (path === '/gallery') return latestMediaDate('image') || nowIso;
    if (path === '/videos') return latestMediaDate('video') || nowIso;
    const types = ROUTE_ITEM_TYPES[path];
    if (types) {
      let max = null;
      for (const t of types) {
        const d = toIsoDate(lastmodByType[t]);
        if (d && (!max || d > max)) max = d;
      }
      if (max) return max;
    }
    if (path === '/') {
      const candidates = [latestMediaDate('image'), latestMediaDate('video'), ...Object.values(lastmodByType).map(toIsoDate)].filter(Boolean);
      return candidates.sort().pop() || nowIso;
    }
    return nowIso;
  };

  const homeImages = [
    absUrl(cleanBase, heroImageUrl),
    absUrl(cleanBase, '/car-blueprint.webp'),
    absUrl(cleanBase, '/logo.png'),
  ].filter((u, i, a) => u && a.indexOf(u) === i);

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"',
    '        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
  ];

  for (const r of PUBLIC_ROUTES) {
    const loc = r.path === '/' ? `${cleanBase}/` : `${cleanBase}${r.path}`;
    const lastmod = routeLastmod(r.path);
    lines.push('  <url>');
    lines.push(`    <loc>${escXml(loc)}</loc>`);
    lines.push(`    <lastmod>${escXml(lastmod)}</lastmod>`);
    lines.push(`    <changefreq>${r.changefreq}</changefreq>`);
    lines.push(`    <priority>${r.priority}</priority>`);

    if (r.path === '/') {
      for (const imgLoc of homeImages) {
        lines.push('    <image:image>');
        lines.push(`      <image:loc>${escXml(imgLoc)}</image:loc>`);
        lines.push('    </image:image>');
      }
    }

    if (r.path === '/gallery') {
      for (const img of images.slice(0, 1000)) {
        const imgLoc = absUrl(cleanBase, img.url);
        if (!imgLoc) continue;
        lines.push('    <image:image>');
        lines.push(`      <image:loc>${escXml(imgLoc)}</image:loc>`);
        lines.push('    </image:image>');
      }
    }

    if (r.path === '/videos') {
      const fallbackThumb = absUrl(cleanBase, images[0]?.thumb_url || images[0]?.url || '/car-blueprint.webp');
      for (const vid of videos.slice(0, 1000)) {
        const yt = vid.source === 'youtube' ? youtubeId(vid.url) : null;
        const contentLoc = yt ? null : absUrl(cleanBase, vid.url);
        const playerLoc = yt ? `https://www.youtube.com/embed/${yt}` : null;
        if (!contentLoc && !playerLoc) continue;

        const thumbLoc =
          absUrl(cleanBase, vid.thumb_url) ||
          (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : null) ||
          fallbackThumb;
        if (!thumbLoc) continue;

        const title = (vid.title || `${siteTitle} Video`).trim().slice(0, 100);
        const desc = (vid.description || `${title} — ${siteTitle} personal garage video.`).trim().slice(0, 2048);

        lines.push('    <video:video>');
        lines.push(`      <video:thumbnail_loc>${escXml(thumbLoc)}</video:thumbnail_loc>`);
        lines.push(`      <video:title>${escXml(title)}</video:title>`);
        lines.push(`      <video:description>${escXml(desc)}</video:description>`);
        if (contentLoc) lines.push(`      <video:content_loc>${escXml(contentLoc)}</video:content_loc>`);
        if (playerLoc) lines.push(`      <video:player_loc>${escXml(playerLoc)}</video:player_loc>`);
        const pub = toIsoDate(vid.created_at);
        if (pub) lines.push(`      <video:publication_date>${escXml(pub)}</video:publication_date>`);
        lines.push('    </video:video>');
      }
    }

    lines.push('  </url>');
  }

  lines.push('</urlset>');
  return lines.join('\n') + '\n';
}

export function buildRobotsTxt(baseUrl) {
  const cleanBase = String(baseUrl || '').replace(/\/+$/, '');
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /admin/',
    'Disallow: /api/',
    '',
    `Sitemap: ${cleanBase}/sitemap.xml`,
    '',
  ].join('\n');
}
