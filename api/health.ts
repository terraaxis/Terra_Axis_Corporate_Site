import type { VercelRequest, VercelResponse } from '@vercel/node';
import { applyApiHeaders } from './lib/middleware.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (applyApiHeaders(req, res)) return;
  res.setHeader('Content-Type', 'application/json');
  res.status(200).json({ ok: true, status: 'alive' });
}
