import { COMPANY } from '../config/company';

export type WhatsAppContext =
  | 'general'
  | 'mineral'
  | 'technical'
  | 'china'
  | 'product'
  | 'service';

export function buildWhatsAppMessage(
  context: WhatsAppContext,
  itemName?: string
): string {
  switch (context) {
    case 'mineral':
      return 'Hello Terra Axis Group, I am interested in your mineral and commodity supply services. Please assist me with my requirement.';
    case 'technical':
      return 'Hello Terra Axis Group, I would like to request a quotation for your technical services.';
    case 'china':
      return 'Hello Terra Axis Group, I would like to discuss a Sourcing on Demand requirement.';
    case 'product':
      return `Hello Terra Axis Group, I am interested in purchasing ${itemName || 'your commodity'}. Please assist me with availability, specifications and quotation.`;
    case 'service':
      return `Hello Terra Axis Group, I would like to request a quotation for ${itemName || 'your technical services'}. Please assist me with the next steps.`;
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
