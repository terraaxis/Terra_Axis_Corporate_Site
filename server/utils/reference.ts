import crypto from 'node:crypto';

const UNAMBIGUOUS_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Formats the current date as YYYYMMDD in the Asia/Dubai time zone.
 */
export function getDubaiDateStamp(date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Dubai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date).replace(/-/g, '');
}

/**
 * Formats current local time in Asia/Dubai for internal emails.
 */
export function getDubaiTimestampLabel(date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dubai',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date) + ' GST (Asia/Dubai)';
}

/**
 * Generates TAG-RFQ-YYYYMMDD-XXXXXX or TAG-ENQ-YYYYMMDD-XXXXXX
 * using unambiguous characters (no 0, O, 1, I).
 */
export function generateReference(kind: 'RFQ' | 'ENQ', date = new Date()): string {
  const datePart = getDubaiDateStamp(date);
  let suffix = '';
  const alphabetLength = UNAMBIGUOUS_ALPHABET.length;
  for (let i = 0; i < 6; i += 1) {
    const randomIndex = crypto.randomInt(0, alphabetLength);
    suffix += UNAMBIGUOUS_ALPHABET[randomIndex];
  }
  return `TAG-${kind}-${datePart}-${suffix}`;
}

export function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
