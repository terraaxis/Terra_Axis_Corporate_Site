import type { VercelRequest, VercelResponse } from '@vercel/node';
import { isEmailConfigured } from '../server/services/emailService.js';
import { applyApiHeaders } from './lib/middleware.js';

export default function handler(req: VercelRequest, res: VercelResponse) {
  if (applyApiHeaders(req, res)) return;
  res.setHeader('Content-Type', 'application/json');

  const emailStatus = isEmailConfigured();
  res.status(emailStatus.configured ? 200 : 503).json({
    ok: emailStatus.configured,
    emailProvider: emailStatus.provider,
    configured: emailStatus.configured,
    reason: emailStatus.configured ? undefined : emailStatus.reason,
  });
}
