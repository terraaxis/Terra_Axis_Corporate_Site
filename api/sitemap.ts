import { VercelRequest, VercelResponse } from '@vercel/node';
import { PRODUCTS } from '../src/data/products.js';
import { TECHNICAL_SERVICES } from '../src/data/services.js';

function resolveSiteUrl(req: VercelRequest): string {
  const envUrl = process.env.SITE_URL?.trim();
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').trim();
  const isLocalHost = !host || /localhost|127\.0\.0\.1/i.test(host);

  if (envUrl && (!/localhost|127\.0\.0\.1/i.test(envUrl) || isLocalHost)) {
    return envUrl.replace(/\/$/, '');
  }
  if (!isLocalHost) {
    return `https://${host}`.replace(/\/$/, '');
  }
  return 'https://terraaxisgroup.com';
}

export default function handler(req: VercelRequest, res: VercelResponse) {
  const siteUrl = resolveSiteUrl(req);
  const staticRoutes = [
    '/',
    '/about-us',
    '/businesses',
    '/global-resources',
    '/gulf-minerals',
    '/technical-services',
    '/china-sourcing',
    '/contact-us',
    '/privacy-policy',
    '/terms-and-conditions',
  ];
  const dynamicRoutes = [
    ...PRODUCTS.map((p) => `/products/${p.slug}`),
    ...TECHNICAL_SERVICES.map((s) => `/technical-services/${s.slug}`),
  ];
  const urls = [...staticRoutes, ...dynamicRoutes]
    .map((u) => `  <url><loc>${siteUrl}${u}</loc></url>`)
    .join('\n');
  
  res.setHeader('Content-Type', 'application/xml');
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
}
