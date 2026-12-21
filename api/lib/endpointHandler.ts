import type { VercelRequest, VercelResponse } from '@vercel/node';
import multer from 'multer';
import { ensureDatabaseInitialized } from './dbInit.js';
import { applyApiHeaders } from './middleware.js';
import { handleSubmission } from './submissionHandler.js';
import { UPLOAD_LIMITS } from '../../src/data/quotationOptions.js';

const MAX_FILE_BYTES = UPLOAD_LIMITS.maxFileSizeBytes;
const MAX_UPLOAD_SIZE_MB = Math.round(MAX_FILE_BYTES / (1024 * 1024));
const MAX_FILES = UPLOAD_LIMITS.maxFiles;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_BYTES,
    files: MAX_FILES,
  },
});

function parseMultipartWithMulter(
  req: VercelRequest,
  res: VercelResponse
): Promise<{ payloadRaw: unknown; files: Array<{ name: string; content: Buffer; type: string }> }> {
  return new Promise((resolve, reject) => {
    const middleware = upload.array('files', MAX_FILES);
    middleware(req as any, res as any, (err: unknown) => {
      if (err) {
        reject(err);
        return;
      }
      const reqWithFiles = req as VercelRequest & {
        body?: { payload?: string };
        files?: Array<{ originalname: string; buffer: Buffer; mimetype: string }>;
      };
      const payloadStr = reqWithFiles.body?.payload;
      if (!payloadStr) {
        resolve({ payloadRaw: undefined, files: [] });
        return;
      }
      const parsedFiles = (reqWithFiles.files || []).map((f) => ({
        name: f.originalname,
        content: f.buffer,
        type: f.mimetype,
      }));
      resolve({ payloadRaw: payloadStr, files: parsedFiles });
    });
  });
}

/**
 * Shared Vercel serverless handler for /api/contact and /api/quotation.
 */
export async function handleFormEndpoint(
  kind: 'contact' | 'quotation',
  req: VercelRequest,
  res: VercelResponse
): Promise<void> {
  if (applyApiHeaders(req, res)) return;

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, code: 'METHOD_NOT_ALLOWED', message: 'Method not allowed' });
    return;
  }

  const idemKey = String(req.headers['idempotency-key'] || '').trim();

  try {
    await ensureDatabaseInitialized();
  } catch (dbInitError) {
    console.error('Database initialization error:', dbInitError);
    res.status(500).json({
      ok: false,
      code: 'DATABASE_ERROR',
      message: 'Unable to initialize enquiry storage. Please try again or contact us directly.',
    });
    return;
  }

  let payloadRaw: unknown;
  let files: Array<{ name: string; content: Buffer; type: string }>;

  try {
    const parsed = await parseMultipartWithMulter(req, res);
    payloadRaw = parsed.payloadRaw;
    files = parsed.files;
  } catch (err) {
    if (err instanceof multer.MulterError) {
      const msg =
        err.code === 'LIMIT_FILE_SIZE'
          ? `One of your files exceeds the ${MAX_UPLOAD_SIZE_MB} MB per-file limit.`
          : err.code === 'LIMIT_FILE_COUNT'
            ? `Maximum ${MAX_FILES} files allowed.`
            : 'Invalid file upload.';
      res.status(400).json({ ok: false, code: 'UPLOAD_LIMIT_ERROR', message: msg });
      return;
    }
    console.error(`${kind} multipart parse error:`, err);
    res.status(400).json({
      ok: false,
      code: 'INVALID_MULTIPART',
      message: 'Could not process form upload. Please try again.',
    });
    return;
  }

  if (typeof payloadRaw !== 'string' || !payloadRaw.trim()) {
    res.status(400).json({
      ok: false,
      code: 'NO_PAYLOAD',
      message: 'Missing payload field',
    });
    return;
  }

  let rawPayload: unknown;
  try {
    rawPayload = JSON.parse(payloadRaw);
  } catch {
    res.status(400).json({
      ok: false,
      code: 'INVALID_JSON',
      message: 'Invalid request payload format',
    });
    return;
  }

  try {
    const result = await handleSubmission(kind, idemKey, rawPayload, files);
    res.status(result.status).json(result.body);
  } catch (error) {
    console.error(`${kind} submission error:`, error);
    res.status(500).json({
      ok: false,
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
    });
  }
}
