import { VercelRequest, VercelResponse } from '@vercel/node';
import { PRODUCTS } from '../src/data/products.js';
import { TECHNICAL_SERVICES } from '../src/data/services.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  const siteUrl = (process.env.SITE_URL || 'https://terraaxisgroup.com').replace(/\/$/, '');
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
