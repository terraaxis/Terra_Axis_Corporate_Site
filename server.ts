import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import { contactPayloadSchema, quotationPayloadSchema } from './server/validations/enquiry';
import { generateReference } from './server/utils/reference';
import {
  MAX_FILES,
  MAX_TOTAL_BYTES,
  sanitizeAttachmentFilename,
  validateServerUploadedFile,
} from './server/utils/fileValidator';
import { UPLOAD_LIMITS } from './src/data/quotationOptions';
import { isEmailConfigured, sendWithRetry } from './server/services/emailService';
import {
  buildAcknowledgementEmail,
  buildInternalContactEmail,
  buildInternalQuotationEmail,
} from './server/templates/emailTemplates';
import { PRODUCTS } from './src/data/products';
import { TECHNICAL_SERVICES } from './src/data/services';
import { initDatabase, saveEnquiry, updateEnquiryStatus } from './server/services/databaseService';

const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || (isProd ? 8080 : 3000));
const MAX_FILE_BYTES = UPLOAD_LIMITS.maxFileSizeBytes;
const MAX_UPLOAD_SIZE_MB = Math.round(MAX_FILE_BYTES / (1024 * 1024));
const MIN_FORM_TIME_MS = 1200;

const app = express();
app.set('trust proxy', 1);

// Security Headers (compatible with Google Fonts and inline scripts for JSON-LD)
app.use(
  helmet({
    contentSecurityPolicy: isProd
      ? {
          directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
            fontSrc: ["'self'", 'https://fonts.gstatic.com'],
            imgSrc: ["'self'", 'data:', 'blob:'],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            connectSrc: ["'self'"],
          },
        }
      : false,
    crossOriginEmbedderPolicy: false,
  })
);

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

app.use(
  '/api',
  cors((req, cb) => {
    const originHeader = req.headers['origin'];
    const origin = (Array.isArray(originHeader) ? originHeader[0] : originHeader || '').replace(/\/$/, '');
    const fwdHost = req.headers['x-forwarded-host'];
    const host = req.headers['host'];
    const rawHost = Array.isArray(fwdHost) ? fwdHost[0] : fwdHost || (Array.isArray(host) ? host[0] : host || '');
    const requestHost = rawHost.split(',')[0].trim();

    let isSameOrigin = false;
    if (origin && requestHost) {
      try {
        isSameOrigin = new URL(origin).host === requestHost;
      } catch {
        isSameOrigin = false;
      }
    }

    const allowed =
      !isProd ||
      !origin ||
      isSameOrigin ||
      allowedOrigins.size === 0 ||
      allowedOrigins.has(origin);

    cb(null, { origin: allowed });
  })
);

const limiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 900000),
  max: Number(process.env.RATE_LIMIT_MAX || 20),
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    ok: false,
    code: 'RATE_LIMITED',
    message: 'Too many submissions from this IP. Please try again later.',
  },
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_BYTES,
    files: MAX_FILES,
  },
});

// In-memory idempotency cache (single-instance). Multi-instance deployments require a shared store (e.g. Redis).
const idempotencyStore = new Map<
  string,
  { createdAt: number; status: number; body: Record<string, unknown> }
>();

function pruneIdempotencyStore() {
  const cutoff = Date.now() - 1000 * 60 * 60; // 1 hour TTL
  for (const [key, val] of idempotencyStore.entries()) {
    if (val.createdAt < cutoff) idempotencyStore.delete(key);
  }
}

function logStructured(event: {
  route: string;
  reference?: string;
  status: number;
  durationMs: number;
  note?: string;
}) {
  // Strictly redacted: never logs customer details, file contents, or credentials
  console.log(JSON.stringify({ ts: new Date().toISOString(), ...event }));
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, status: 'alive' });
});

// Prevent raw uploaded prompt attachments from being served publicly
app.use('/assets/aistudio', (req, res, next) => {
  if (req.path.includes('Paste_')) {
    return res.status(404).send('Not found');
  }
  next();
});

app.get('/api/ready', (_req, res) => {
  const emailStatus = isEmailConfigured();
  res.status(emailStatus.configured ? 200 : 503).json({
    ok: emailStatus.configured,
    emailProvider: emailStatus.provider,
    configured: emailStatus.configured,
    reason: emailStatus.configured ? undefined : emailStatus.reason,
  });
});

function handleMultipartSubmission(kind: 'contact' | 'quotation') {
  return [
    limiter,
    (req: express.Request, res: express.Response, next: express.NextFunction) => {
      upload.array('files', MAX_FILES)(req, res, (err) => {
        if (err) {
          return res.status(400).json({
            ok: false,
            code: 'UPLOAD_ERROR',
            message:
              err.code === 'LIMIT_FILE_SIZE'
                ? `One or more files exceed the ${MAX_UPLOAD_SIZE_MB} MB limit.`
                : 'File upload rejected. Please verify file count and sizes.',
          });
        }
        next();
      });
    },
    async (req: express.Request, res: express.Response) => {
      const start = Date.now();
      pruneIdempotencyStore();

      const idemKey = String(req.header('Idempotency-Key') || '').trim();
      if (idemKey && idempotencyStore.has(idemKey)) {
        const cached = idempotencyStore.get(idemKey)!;
        logStructured({
          route: req.path,
          reference: String(cached.body.reference || ''),
          status: cached.status,
          durationMs: Date.now() - start,
          note: 'idempotent-replay',
        });
        return res.status(cached.status).json(cached.body);
      }

      let rawPayload: unknown;
      try {
        rawPayload = JSON.parse(String(req.body?.payload || '{}'));
      } catch {
        return res.status(400).json({
          ok: false,
          code: 'INVALID_JSON',
          message: 'Invalid request payload format.',
        });
      }

      const parsed =
        kind === 'contact'
          ? contactPayloadSchema.safeParse(rawPayload)
          : quotationPayloadSchema.safeParse(rawPayload);

      if (!parsed.success) {
        const fieldErrors: Record<string, string> = {};
        for (const issue of parsed.error.issues) {
          fieldErrors[issue.path.join('.')] = issue.message;
        }
        return res.status(400).json({
          ok: false,
          code: 'VALIDATION_FAILED',
          message: 'Please review your form entries and try again.',
          fieldErrors,
        });
      }

      // Honeypot & min-time spam guard
      const formAgeMs = Date.now() - parsed.data.formStartedAt;
      if (parsed.data.website !== '' || formAgeMs < MIN_FORM_TIME_MS) {
        return res.status(400).json({
          ok: false,
          code: 'SUBMISSION_REJECTED',
          message: 'Submission could not be accepted. Please wait a moment and retry.',
        });
      }

      const files = (req.files as Express.Multer.File[]) || [];
      let totalSize = 0;
      const safeAttachments: Array<{ filename: string; content: Buffer; contentType: string }> = [];

      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        totalSize += file.size;
        if (totalSize > MAX_TOTAL_BYTES) {
          return res.status(400).json({
            ok: false,
            code: 'TOTAL_SIZE_EXCEEDED',
            message: 'Total upload size exceeds 25 MB.',
          });
        }
        const check = validateServerUploadedFile(file, MAX_FILE_BYTES);
        if (!check.ok) {
          return res.status(400).json({
            ok: false,
            code: 'INVALID_FILE',
            message: check.error || 'Unsupported or unsafe file uploaded.',
          });
        }
        safeAttachments.push({
          filename: sanitizeAttachmentFilename(file.originalname, i),
          content: file.buffer,
          contentType: file.mimetype,
        });
      }

      const emailConfig = isEmailConfigured();
      if (!emailConfig.configured) {
        logStructured({
          route: req.path,
          status: 503,
          durationMs: Date.now() - start,
          note: 'email-not-configured',
        });
        return res.status(503).json({
          ok: false,
          code: 'EMAIL_NOT_CONFIGURED',
          message:
            'Enquiry email delivery is pending server configuration. Your details have been kept — please contact us directly by email or WhatsApp.',
        });
      }

      const reference = generateReference(kind === 'quotation' ? 'RFQ' : 'ENQ');
      const recipient = process.env.ENQUIRY_RECIPIENT!;
      const fileNames = safeAttachments.map((a) => a.filename);

      try {
        await saveEnquiry(reference, kind, rawPayload);
      } catch (dbError) {
        logStructured({
          route: req.path,
          reference,
          status: 500,
          durationMs: Date.now() - start,
          note: 'database-save-failed',
        });
        return res.status(500).json({
          ok: false,
          code: 'DATABASE_ERROR',
          message: 'Unable to save your enquiry. Please try again or contact us directly.',
        });
      }

      // Step 2: Send internal email with 3-attempt exponential backoff
      try {
        if (kind === 'contact') {
          const data = parsed.data as ReturnType<typeof contactPayloadSchema.parse>;
          const internal = buildInternalContactEmail(reference, data, fileNames);
          await sendWithRetry({
            to: recipient,
            replyTo: data.email,
            subject: internal.subject,
            html: internal.html,
            text: internal.text,
            attachments: safeAttachments,
          });
        } else {
          const data = parsed.data as ReturnType<typeof quotationPayloadSchema.parse>;
          const internal = buildInternalQuotationEmail(reference, data, fileNames);
          await sendWithRetry({
            to: recipient,
            replyTo: data.customer.email,
            subject: internal.subject,
            html: internal.html,
            text: internal.text,
            attachments: safeAttachments,
          });
        }
        await updateEnquiryStatus(reference, 'sent');
      } catch {
        await updateEnquiryStatus(reference, 'failed', 'Email delivery failed');
        logStructured({
          route: req.path,
          reference,
          status: 502,
          durationMs: Date.now() - start,
          note: 'internal-email-failed',
        });
        return res.status(502).json({
          ok: false,
          code: 'EMAIL_DELIVERY_FAILED',
          message:
            'We could not deliver your request at this time. Your entered details have been kept — please retry.',
        });
      }

      // Step 4: Send customer acknowledgement (failure MUST NOT create a second internal email)
      let ackSent = true;
      try {
        if (kind === 'contact') {
          const data = parsed.data as ReturnType<typeof contactPayloadSchema.parse>;
          const ack = buildAcknowledgementEmail({
            reference,
            customerName: data.fullName,
            summary: `${data.enquiryType} — ${data.subject}`,
            isGulfMinerals: data.businessEntity === 'gulf-minerals',
          });
          await sendWithRetry(
            {
              to: data.email,
              subject: ack.subject,
              html: ack.html,
              text: ack.text,
            },
            2
          );
        } else {
          const data = parsed.data as ReturnType<typeof quotationPayloadSchema.parse>;
          const ack = buildAcknowledgementEmail({
            reference,
            customerName: data.customer.fullName,
            summary: `Quotation request (${data.requirementType})`,
            isGulfMinerals: data.minerals?.entity === 'gulf-minerals',
          });
          await sendWithRetry(
            {
              to: data.customer.email,
              subject: ack.subject,
              html: ack.html,
              text: ack.text,
            },
            2
          );
        }
      } catch {
        ackSent = false;
      }

      const body = { ok: true, reference, ackSent };
      if (idemKey) {
        idempotencyStore.set(idemKey, { createdAt: Date.now(), status: 200, body });
      }
      logStructured({
        route: req.path,
        reference,
        status: 200,
        durationMs: Date.now() - start,
        note: ackSent ? 'ok' : 'ack-failed',
      });
      return res.status(200).json(body);
    },
  ];
}

app.post('/api/contact', ...handleMultipartSubmission('contact'));
app.post('/api/quotation', ...handleMultipartSubmission('quotation'));

// Dynamic robots.txt and sitemap.xml
app.get('/robots.txt', (req, res) => {
  const siteUrl = (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  res.type('text/plain').send(`User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
});

app.get('/sitemap.xml', (req, res) => {
  const siteUrl = (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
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
  res
    .type('application/xml')
    .send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
});

// Route-level SEO metadata injection map for crawlers & link previews
const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Terra Axis Group | Global Mineral Trading, Procurement & Technical Services UAE',
    description:
      'Terra Axis Group provides international mineral and commodity supply, sourcing on demand and professional technical services across the UAE and Oman.',
  },
  '/about-us': {
    title: 'About Us | Terra Axis Group',
    description:
      'Learn about Terra Axis Group, a UAE-based business group operating across commodity trading, mineral supply, sourcing on demand and technical services.',
  },
  '/businesses': {
    title: 'Our Businesses | Terra Axis Group',
    description:
      'Compare Terra Axis Global Resources (UAE), Gulf Minerals International Trading LLC (Oman) and Terra Axis Technical Services (UAE).',
  },
  '/gulf-minerals': {
    title: 'Gulf Minerals International Trading LLC | Mineral Exporters Sohar Oman',
    description:
      'Sohar-based mineral supply and commodity export office in the Sultanate of Oman handling Sulphur, Chrome Ore, Bitumen, Urea, Manganese Ore and Iron Ore enquiries.',
  },
  '/global-resources': {
    title: 'Terra Axis Global Resources | Mineral Trading & Procurement UAE',
    description:
      'International mineral trading and sourcing on demand from Dubai, UAE.',
  },
  '/technical-services': {
    title: 'Terra Axis Technical Services | MEP, HVAC & Interior Finishing Dubai UAE',
    description:
      'MEP installation, HVAC maintenance, interior finishing and building cleaning across the UAE.',
  },
  '/china-sourcing': {
    title: 'Sourcing on Demand | Terra Axis Global Resources',
    description:
      'Requirement-based sourcing on demand coordinated from Dubai, UAE.',
  },
  '/contact-us': {
    title: 'Contact Us | Terra Axis Group',
    description:
      'Connect with Terra Axis Group in Dubai (UAE) and Gulf Minerals International Trading LLC in Sohar (Oman).',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Terra Axis Group',
    description: 'Draft Privacy Policy explaining how Terra Axis Group handles enquiry information.',
  },
  '/terms-and-conditions': {
    title: 'Terms and Conditions | Terra Axis Group',
    description: 'Draft website terms and conditions for the Terra Axis Group website.',
  },
};

function resolveRouteMeta(routePath: string): { title: string; description: string } {
  if (ROUTE_META[routePath]) return ROUTE_META[routePath];
  if (routePath.startsWith('/products/')) {
    const slug = routePath.slice('/products/'.length).split('/')[0];
    const product = PRODUCTS.find((p) => p.slug === slug);
    if (product) {
      return {
        title: `${product.name} Supply & Trading | Terra Axis Group`,
        description: product.overview,
      };
    }
  }
  if (routePath.startsWith('/technical-services/')) {
    const slug = routePath.slice('/technical-services/'.length).split('/')[0];
    const service = TECHNICAL_SERVICES.find((s) => s.slug === slug);
    if (service) {
      return {
        title: `${service.name} | Terra Axis Technical Services UAE`,
        description: service.overview,
      };
    }
  }
  return ROUTE_META['/'];
}

function injectMeta(html: string, routePath: string, origin: string): string {
  const meta = resolveRouteMeta(routePath);
  const canonical = `${origin}${routePath}`;
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  return html
    .replace(/<title>.*?<\/title>/i, `<title>${esc(meta.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${esc(meta.description)}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${esc(meta.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${esc(meta.description)}" />`
    )
    .replace('</head>', `  <link rel="canonical" href="${esc(canonical)}" />\n  </head>`);
}

async function startServer() {
  initDatabase();

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) {
        return res.status(404).send('Build output not found.');
      }
      const raw = fs.readFileSync(indexPath, 'utf8');
      const origin = (process.env.SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
      res.type('html').send(injectMeta(raw, req.path, origin));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Terra Axis Group server listening on port ${PORT}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
