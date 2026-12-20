import test from 'node:test';
import assert from 'node:assert/strict';
import { validateServerUploadedFile, hasValidMagicBytes, sanitizeAttachmentFilename } from './fileValidator';

test('validateServerUploadedFile rejects oversized files', () => {
  const oversized = {
    originalname: 'large.pdf',
    mimetype: 'application/pdf',
    size: 15 * 1024 * 1024,
    buffer: Buffer.from('%PDF-1.7 sample'),
  };
  const result = validateServerUploadedFile(oversized, 10 * 1024 * 1024);
  assert.equal(result.ok, false);
  assert.ok(result.error?.includes('exceeds size limit'));
});

test('validateServerUploadedFile rejects invalid extensions', () => {
  const invalid = {
    originalname: 'malicious.exe',
    mimetype: 'application/octet-stream',
    size: 1024,
    buffer: Buffer.from('some content'),
  };
  const result = validateServerUploadedFile(invalid, 10 * 1024 * 1024);
  assert.equal(result.ok, false);
  assert.ok(result.error?.includes('Unsupported file extension'));
});

test('hasValidMagicBytes validates file signatures', () => {
  const pdf = Buffer.from('%PDF-1.7');
  assert.equal(hasValidMagicBytes(pdf, '.pdf'), true);

  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(hasValidMagicBytes(png, '.png'), true);

  const invalid = Buffer.from('not a real file');
  assert.equal(hasValidMagicBytes(invalid, '.pdf'), false);
});

test('sanitizeAttachmentFilename removes path traversal', () => {
  const filename1 = sanitizeAttachmentFilename('../../../etc/passwd', 0);
  assert.ok(!filename1.includes('..'));
  assert.ok(!filename1.includes('/'));

  const filename2 = sanitizeAttachmentFilename('my file (v1).pdf', 1);
  assert.equal(filename2, '2_my_file__v1_.pdf');
});
