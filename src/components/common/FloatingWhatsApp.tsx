import { useLocation } from 'react-router-dom';
import { WhatsAppIcon } from './WhatsAppIcon';
import { buildWhatsAppUrl, WhatsAppContext } from '../../utils/whatsapp';
import { PRODUCT_BY_SLUG } from '../../data/products';
import { SERVICE_BY_SLUG } from '../../data/services';

interface FloatingWhatsAppProps {
  cookieNoticeVisible?: boolean;
}

export function FloatingWhatsApp({ cookieNoticeVisible = false }: FloatingWhatsAppProps) {
  const { pathname } = useLocation();

  let context: WhatsAppContext = 'general';
  let itemName: string | undefined;

  if (pathname.startsWith('/products/')) {
    const slug = pathname.replace('/products/', '').split('/')[0];
    const product = PRODUCT_BY_SLUG[slug];
    if (product) {
      context = 'product';
      itemName = product.name;
    } else {
      context = 'mineral';
    }
  } else if (pathname.startsWith('/technical-services/')) {
    const slug = pathname.replace('/technical-services/', '').split('/')[0];
    const service = SERVICE_BY_SLUG[slug];
    if (service) {
      context = 'service';
      itemName = service.name;
    } else {
      context = 'technical';
    }
  } else if (pathname === '/technical-services') {
    context = 'technical';
  } else if (pathname === '/china-sourcing') {
    context = 'china';
  } else if (pathname === '/global-resources') {
    context = 'mineral';
  }

  const href = buildWhatsAppUrl(context, itemName);

  // On mobile, hide floating button while cookie notice is open (top utility bar still links to WhatsApp) so it never overlaps hero controls
  const visibilityClass = cookieNoticeVisible ? 'hidden sm:inline-flex sm:bottom-5' : 'inline-flex bottom-5';

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Terra Axis Group on WhatsApp"
      className={`no-print fixed right-5 ${visibilityClass} z-40 h-12 items-center gap-2 rounded-full border border-[#003539]/15 bg-[#004E54] px-4 text-sm font-semibold text-white shadow-md transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#003539] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C89211]`}
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp</span>
    </a>
  );
}
