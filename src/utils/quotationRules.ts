import {
  INCOTERMS_ALL,
  PACKAGING_BY_PRODUCT,
  UPLOAD_LIMITS,
} from '../data/quotationOptions';

/**
 * Returns valid packaging preference options for a selected commodity slug.
 * Note: these are customer preferences only, not supply commitments.
 */
export function getPackagingOptionsForProduct(productSlug: string): string[] {
  const key = productSlug.trim().toLowerCase();
  return PACKAGING_BY_PRODUCT[key] ?? PACKAGING_BY_PRODUCT['other-minerals'];
}

/**
 * Incoterms filtering rule:
 * Show FOB, CFR and CIF ONLY when freight mode is Sea, Supplier Recommendation or Other.
 * All other terms are available for any freight mode.
 */
export function getIncotermsForFreightMode(freightMode: string): string[] {
  const seaAllowed =
    freightMode === 'Sea' ||
    freightMode === 'Supplier Recommendation' ||
    freightMode === 'Other' ||
    freightMode === '';

  if (seaAllowed) {
    return [...INCOTERMS_ALL];
  }
  return INCOTERMS_ALL.filter((term) => term !== 'FOB' && term !== 'CFR' && term !== 'CIF');
}

export interface FileValidationResult {
  accepted: File[];
  errors: string[];
}

export function validateUploadFiles(
  existingFiles: Array<{ name: string; size: number }>,
  incomingFiles: File[]
): FileValidationResult {
  const accepted: File[] = [];
  const errors: string[] = [];

  let currentCount = existingFiles.length;
  let currentTotalBytes = existingFiles.reduce((sum, f) => sum + f.size, 0);

  for (const file of incomingFiles) {
    const extMatch = file.name.toLowerCase().match(/\.[a-z0-9]+$/);
    const ext = extMatch ? extMatch[0] : '';

    if (
      !(UPLOAD_LIMITS.allowedExtensions as readonly string[]).includes(ext)
    ) {
      errors.push(`"${file.name}" is not a supported file type.`);
      continue;
    }

    if (file.size > UPLOAD_LIMITS.maxFileSizeBytes) {
      errors.push(`"${file.name}" exceeds the 10 MB per-file limit.`);
      continue;
    }

    if (currentCount + 1 > UPLOAD_LIMITS.maxFiles) {
      errors.push(`Maximum of ${UPLOAD_LIMITS.maxFiles} files allowed per submission.`);
      break;
    }

    if (currentTotalBytes + file.size > UPLOAD_LIMITS.maxTotalBytes) {
      errors.push(`Adding "${file.name}" would exceed the 25 MB total upload limit.`);
      continue;
    }

    accepted.push(file);
    currentCount += 1;
    currentTotalBytes += file.size;
  }

  return { accepted, errors };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildQuoteUrl(params: {
  type?: 'minerals' | 'china' | 'technical' | 'other';
  entity?: string;
  product?: string;
  service?: string;
  category?: string;
}): string {
  const sp = new URLSearchParams();
  if (params.type) sp.set('type', params.type);
  if (params.entity) sp.set('entity', params.entity);
  if (params.product) sp.set('product', params.product);
  if (params.service) sp.set('service', params.service);
  if (params.category) sp.set('category', params.category);
  const query = sp.toString();
  return query ? `/request-quote?${query}` : '/request-quote';
}
