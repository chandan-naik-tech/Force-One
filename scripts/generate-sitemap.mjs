import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildSitemapXml, buildRobotsTxt } from '../backend/src/seoBuilder.js';
import { STATIC_IMAGES, STATIC_VIDEOS, STATIC_SETTINGS } from '../frontend/src/staticData.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const baseUrl = (process.env.SITE_URL || process.argv[2] || 'https://force-one.vercel.app').replace(/\/+$/, '');

const xml = buildSitemapXml({
  baseUrl,
  images: STATIC_IMAGES,
  videos: STATIC_VIDEOS,
  siteTitle: STATIC_SETTINGS.site?.title || 'Force One',
});

const robots = buildRobotsTxt(baseUrl);
const pubDir = path.join(root, 'frontend', 'public');
fs.mkdirSync(pubDir, { recursive: true });
fs.writeFileSync(path.join(pubDir, 'sitemap.xml'), xml, 'utf8');
fs.writeFileSync(path.join(pubDir, 'robots.txt'), robots, 'utf8');

console.log(`Generated static sitemap.xml & robots.txt for ${baseUrl} in frontend/public/`);
