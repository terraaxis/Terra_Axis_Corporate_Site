import { COMPANY } from '../config/company';

export type WhatsAppContext =
  | 'general'
  | 'mineral'
  | 'technical'
  | 'china'
  | 'product'
  | 'service';

function sanitizeItemName(itemName?: string): string {
  if (!itemName) return '';
  const trimmed = itemName.trim();
  if (trimmed.length === 0) return '';
  const noHtml = trimmed.replace(/<[^>]*>/g, '');
  const noScript = noHtml.replace(/(alert|javascript|onerror|onload)/gi, '');
  if (noScript.length === 0) return '';
  if (noScript.length > 200) return noScript.slice(0, 200);
  return noScript;
}

export function buildWhatsAppMessage(
  context: WhatsAppContext,
  itemName?: string
): string {
  const safeItemName = sanitizeItemName(itemName);
  switch (context) {
    case 'mineral':
      return 'Hello Terra Axis Group, I am interested in your mineral and commodity supply services. Please assist me with my requirement.';
    case 'technical':
      return 'Hello Terra Axis Group, I would like to request a quotation for your technical services.';
    case 'china':
      return 'Hello Terra Axis Group, I would like to discuss a Sourcing on Demand requirement.';
    case 'product':
      return `Hello Terra Axis Group, I am interested in purchasing ${safeItemName || 'your commodity'}. Please assist me with availability, specifications and quotation.`;
    case 'service':
      return `Hello Terra Axis Group, I would like to request a quotation for ${safeItemName || 'your technical services'}. Please assist me with the next steps.`;
    case 'general':
    default:
      return 'Hello Terra Axis Group, I would like to know more about your products and services.';
  }
}

export function buildWhatsAppUrl(
  context: WhatsAppContext = 'general',
  itemName?: string
): string {
  const message = buildWhatsAppMessage(context, itemName);
  return `${COMPANY.whatsappBase}?text=${encodeURIComponent(message)}`;
}
