import { VercelRequest, VercelResponse } from '@vercel/node';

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
  
  res.setHeader('Content-Type', 'text/plain');
  res.status(200).send(`User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
}
