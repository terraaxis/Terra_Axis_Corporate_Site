import { contactPayloadSchema, quotationPayloadSchema } from '../../server/validations/enquiry.js';
import { generateReference } from '../../server/utils/reference.js';
import {
  MAX_FILES,
  MAX_TOTAL_BYTES,
  sanitizeAttachmentFilename,
  validateServerUploadedFile,
} from '../../server/utils/fileValidator.js';
import { UPLOAD_LIMITS } from '../../src/data/quotationOptions.js';
import { isEmailConfigured, sendSubmissionEmails } from '../../server/services/emailService.js';
import {
  buildAcknowledgementEmail,
  buildInternalContactEmail,
  buildInternalQuotationEmail,
} from '../../server/templates/emailTemplates.js';
import { saveEnquiry, updateEnquiryStatus } from '../../server/services/databaseService.js';

const MAX_FILE_BYTES = UPLOAD_LIMITS.maxFileSizeBytes;
const MAX_UPLOAD_SIZE_MB = Math.round(MAX_FILE_BYTES / (1024 * 1024));
const MIN_FORM_TIME_MS = 1200;

const idempotencyStore = new Map<
  string,
  { createdAt: number; status: number; body: Record<string, unknown> }
>();

function pruneIdempotencyStore() {
  const cutoff = Date.now() - 1000 * 60 * 60;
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
  console.log(JSON.stringify({ ts: new Date().toISOString(), ...event }));
}

export async function handleSubmission(
  kind: 'contact' | 'quotation',
  idemKey: string,
  rawPayload: unknown,
  files: Array<{ name: string; content: Buffer; type: string }>
) {
  const start = Date.now();
  pruneIdempotencyStore();

  if (idemKey && idempotencyStore.has(idemKey)) {
    const cached = idempotencyStore.get(idemKey)!;
    logStructured({
      route: kind === 'contact' ? '/api/contact' : '/api/quotation',
      reference: String(cached.body.reference || ''),
      status: cached.status,
      durationMs: Date.now() - start,
      note: 'idempotent-replay',
    });
    return { status: cached.status, body: cached.body };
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
    return {
      status: 400,
      body: {
        ok: false,
        code: 'VALIDATION_FAILED',
        message: 'Please review your form entries and try again.',
        fieldErrors,
      },
    };
  }

  const formAgeMs = Date.now() - parsed.data.formStartedAt;
  if (parsed.data.website !== '' || formAgeMs < MIN_FORM_TIME_MS) {
    return {
      status: 400,
      body: {
        ok: false,
        code: 'SUBMISSION_REJECTED',
        message: 'Submission could not be accepted. Please wait a moment and retry.',
      },
    };
  }

  let totalSize = 0;
  const safeAttachments: Array<{ filename: string; content: Buffer; contentType: string }> = [];

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    totalSize += file.content.length;
    if (totalSize > MAX_TOTAL_BYTES) {
      return {
        status: 400,
        body: {
          ok: false,
          code: 'TOTAL_SIZE_EXCEEDED',
          message: 'Total upload size exceeds 25 MB.',
        },
      };
    }
    const check = validateServerUploadedFile(
      { originalname: file.name, buffer: file.content, mimetype: file.type, size: file.content.length },
      MAX_FILE_BYTES
    );
    if (!check.ok) {
      return {
        status: 400,
        body: {
          ok: false,
          code: 'INVALID_FILE',
          message: check.error || 'Unsupported or unsafe file uploaded.',
        },
      };
    }
    safeAttachments.push({
      filename: sanitizeAttachmentFilename(file.name, i),
      content: file.content,
      contentType: file.type,
    });
  }

  const emailConfig = isEmailConfigured();
  if (!emailConfig.configured) {
    logStructured({
      route: kind === 'contact' ? '/api/contact' : '/api/quotation',
      status: 503,
      durationMs: Date.now() - start,
      note: 'email-not-configured',
    });
    return {
      status: 503,
      body: {
        ok: false,
        code: 'EMAIL_NOT_CONFIGURED',
        message:
          'Enquiry email delivery is pending server configuration. Your details have been kept — please contact us directly by email or WhatsApp.',
      },
    };
  }

  const reference = generateReference(kind === 'quotation' ? 'RFQ' : 'ENQ');
  const recipient = process.env.ENQUIRY_RECIPIENT!;
  const fileNames = safeAttachments.map((a) => a.filename);

  try {
    await saveEnquiry(reference, kind, rawPayload);
  } catch (dbError) {
    logStructured({
      route: kind === 'contact' ? '/api/contact' : '/api/quotation',
      reference,
      status: 500,
      durationMs: Date.now() - start,
      note: 'database-save-failed',
    });
    return {
      status: 500,
      body: {
        ok: false,
        code: 'DATABASE_ERROR',
        message: 'Unable to save your enquiry. Please try again or contact us directly.',
      },
    };
  }

  let internalEmail;
  let ackEmail;

  if (kind === 'contact') {
    const data = parsed.data as ReturnType<typeof contactPayloadSchema.parse>;
    const internal = buildInternalContactEmail(reference, data, fileNames);
    const ack = buildAcknowledgementEmail({
      reference,
      customerName: data.fullName,
      summary: `${data.enquiryType} — ${data.subject}`,
      isGulfMinerals: data.businessEntity === 'gulf-minerals',
    });
    internalEmail = {
      to: recipient,
      replyTo: data.email,
      subject: internal.subject,
      html: internal.html,
      text: internal.text,
      attachments: safeAttachments,
    };
    ackEmail = {
      to: data.email,
      replyTo: recipient,
      subject: ack.subject,
      html: ack.html,
      text: ack.text,
    };
  } else {
    const data = parsed.data as ReturnType<typeof quotationPayloadSchema.parse>;
    const internal = buildInternalQuotationEmail(reference, data, fileNames);
    const ack = buildAcknowledgementEmail({
      reference,
      customerName: data.customer.fullName,
      summary: `Quotation request (${data.requirementType})`,
      isGulfMinerals: data.minerals?.entity === 'gulf-minerals',
    });
    internalEmail = {
      to: recipient,
      replyTo: data.customer.email,
      subject: internal.subject,
      html: internal.html,
      text: internal.text,
      attachments: safeAttachments,
    };
    ackEmail = {
      to: data.customer.email,
      replyTo: recipient,
      subject: ack.subject,
      html: ack.html,
      text: ack.text,
    };
  }

  const delivery = await sendSubmissionEmails(internalEmail, ackEmail);

  if (!delivery.internalSent) {
    try {
      await updateEnquiryStatus(reference, 'failed', delivery.internalError || 'Email delivery failed');
    } catch {
      // Ignore secondary DB status update error
    }
    logStructured({
      route: kind === 'contact' ? '/api/contact' : '/api/quotation',
      reference,
      status: 502,
      durationMs: Date.now() - start,
      note: `internal-email-failed: ${delivery.internalError || 'unknown'}`,
    });
    return {
      status: 502,
      body: {
        ok: false,
        code: 'EMAIL_DELIVERY_FAILED',
        message:
          'We could not deliver your request at this time. Your entered details have been kept — please retry.',
      },
    };
  }

  try {
    await updateEnquiryStatus(reference, 'sent');
  } catch {
    // Non-fatal: internal email was already delivered
  }

  const ackSent = delivery.ackSent;
  const body = { ok: true, reference, ackSent };
  if (idemKey) {
    idempotencyStore.set(idemKey, { createdAt: Date.now(), status: 200, body });
  }
  logStructured({
    route: kind === 'contact' ? '/api/contact' : '/api/quotation',
    reference,
    status: 200,
    durationMs: Date.now() - start,
    note: ackSent ? 'ok' : `ack-failed: ${delivery.ackError || 'unknown'}`,
  });
  return { status: 200, body };
}
