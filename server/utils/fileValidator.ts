import path from 'node:path';

export const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.doc',
  '.docx',
  '.xls',
  '.xlsx',
]);

export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]);

export const MAX_FILES = 5;
export const MAX_TOTAL_BYTES = 25 * 1024 * 1024;

export function getSafeExtension(originalName: string): string {
  return path.extname(originalName).toLowerCase();
}

export function sanitizeAttachmentFilename(originalName: string, index: number): string {
  const ext = getSafeExtension(originalName);
  const base = path
    .basename(originalName, ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 48) || 'attachment';
  return `${index + 1}_${base}${ext}`;
}

/**
 * Validates file signature bytes (magic bytes) to reject spoofed extensions.
 */
export function hasValidMagicBytes(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 4) return false;

  switch (ext) {
    case '.pdf':
      return buffer.subarray(0, 4).toString('ascii') === '%PDF';
    case '.jpg':
    case '.jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case '.png':
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47
      );
    case '.webp':
      return (
        buffer.length >= 12 &&
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
      );
    case '.docx':
    case '.xlsx':
      // Office Open XML files are ZIP archives (PK\x03\x04)
      return buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04;
    case '.doc':
    case '.xls':
      // OLE Compound File Binary Format
      return (
        buffer.length >= 8 &&
        buffer[0] === 0xd0 &&
        buffer[1] === 0xcf &&
        buffer[2] === 0x11 &&
        buffer[3] === 0xe0
      );
    default:
      return false;
  }
}

export interface UploadedFileValidation {
  ok: boolean;
  error?: string;
}

export function validateServerUploadedFile(
  file: { originalname: string; mimetype: string; size: number; buffer: Buffer },
  maxFileBytes: number
): UploadedFileValidation {
  const ext = getSafeExtension(file.originalname);
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return { ok: false, error: `Unsupported file extension: ${ext || 'unknown'}` };
  }
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return { ok: false, error: `Unsupported file MIME type: ${file.mimetype}` };
  }
  if (file.size > maxFileBytes) {
    return { ok: false, error: `File "${file.originalname}" exceeds size limit.` };
  }
  if (!hasValidMagicBytes(file.buffer, ext)) {
    return { ok: false, error: `File "${file.originalname}" failed content signature verification.` };
  }
  return { ok: true };
}
