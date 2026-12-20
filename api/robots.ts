import { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(req: VercelRequest, res: VercelResponse) {
  const siteUrl = (process.env.SITE_URL || 'https://terraaxisgroup.com').replace(/\/$/, '');
  
  res.setHeader('Content-Type', 'text/plain');
  res.status(200).send(`User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
}
