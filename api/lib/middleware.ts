import type { VercelRequest, VercelResponse } from '@vercel/node';

const isProd = process.env.NODE_ENV === 'production';
const allowedOrigins = new Set(
  [
    ...(process.env.ALLOWED_ORIGINS || '').split(','),
    process.env.APP_URL || '',
    process.env.SITE_URL || '',
    process.env.FRONTEND_URL || '',
  ]
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean)
);

export function cors(origin: string, requestHost: string): { origin: string } {
  const normalizedOrigin = origin.replace(/\/$/, '');
  let isSameOrigin = false;
  if (normalizedOrigin && requestHost) {
    try {
      isSameOrigin = new URL(normalizedOrigin).host === requestHost;
    } catch {
      isSameOrigin = false;
    }
  }

  const allowed =
    !isProd ||
    !normalizedOrigin ||
    isSameOrigin ||
    allowedOrigins.size === 0 ||
    allowedOrigins.has(normalizedOrigin);

  return { origin: allowed ? normalizedOrigin || '*' : '' };
}

/**
 * Applies validated CORS headers and standard security headers to a Vercel API response.
 * Returns true if the request was a CORS preflight (OPTIONS) and was already ended.
 */
export function applyApiHeaders(req: VercelRequest, res: VercelResponse): boolean {
  const rawOrigin = req.headers.origin;
  const origin = Array.isArray(rawOrigin) ? rawOrigin[0] || '' : rawOrigin || '';
  const fwdHost = req.headers['x-forwarded-host'];
  const host = req.headers.host;
  const rawHost = Array.isArray(fwdHost)
    ? fwdHost[0]
    : fwdHost || (Array.isArray(host) ? host[0] : host || '');
  const requestHost = rawHost.split(',')[0].trim();

  if (origin) {
    const { origin: allowedOrigin } = cors(origin, requestHost);
    if (allowedOrigin) {
      res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key');
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return true;
  }

  return false;
}
