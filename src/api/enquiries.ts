export interface SubmissionSuccess {
  ok: true;
  reference: string;
  ackSent?: boolean;
}

export interface SubmissionFailure {
  ok: false;
  code: string;
  message: string;
  fieldErrors?: Record<string, string>;
}

export type SubmissionResponse = SubmissionSuccess | SubmissionFailure;

export function generateIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `tag-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

async function submitMultipart(
  endpoint: '/api/quotation' | '/api/contact',
  payload: unknown,
  files: File[],
  idempotencyKey: string,
  timeoutMs = 25000
): Promise<SubmissionResponse> {
  const formData = new FormData();
  formData.append('payload', JSON.stringify(payload));
  for (const file of files) {
    formData.append('files', file, file.name);
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
      body: formData,
      signal: controller.signal,
    });

    const data = await res.json().catch(() => null);

    if (res.ok && data && data.ok === true && typeof data.reference === 'string') {
      return {
        ok: true,
        reference: data.reference,
        ackSent: data.ackSent !== false,
      };
    }

    if (res.status === 413 && !data) {
      return {
        ok: false,
        code: 'PAYLOAD_TOO_LARGE',
        message:
          'The uploaded files exceed the server request size limit. Please upload smaller files or fewer attachments.',
      };
    }

    return {
      ok: false,
      code: data?.code || `HTTP_${res.status}`,
      message:
        data?.message ||
        'We could not submit your request at this time. Please check your entries and try again.',
      fieldErrors: data?.fieldErrors,
    };
  } catch (err) {
    const isAbort = err instanceof DOMException && err.name === 'AbortError';
    return {
      ok: false,
      code: isAbort ? 'TIMEOUT' : 'NETWORK_ERROR',
      message: isAbort
        ? 'The submission timed out. Your details have been kept — please retry.'
        : 'A network error prevented submission. Your details have been kept — please retry.',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}

export function submitQuotation(
  payload: unknown,
  files: File[],
  idempotencyKey: string
) {
  return submitMultipart('/api/quotation', payload, files, idempotencyKey);
}

export function submitContact(
  payload: unknown,
  files: File[],
  idempotencyKey: string
) {
  return submitMultipart('/api/contact', payload, files, idempotencyKey);
}
