import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { WhatsAppIcon } from '../common/WhatsAppIcon';

export function ClosingCta() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-[#D5E2E2] bg-[#EAF2F2] px-6 py-12 sm:px-12 sm:py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <div className="gold-rule mb-4" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#172227] sm:text-3xl">
                Let’s Discuss Your Next Requirement.
              </h2>
              <p className="mt-3 max-w-[58ch] text-base leading-relaxed text-[#33454A]">
                Whether you require industrial commodities, customised procurement or professional technical services, our team is ready to understand your business requirements.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3.5 lg:col-span-5 lg:justify-end">
              <Link
                to="/request-quote"
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#003539]"
              >
                <span>Request a Quote</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact-us"
                className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md border border-[#004E54]/30 bg-white px-5 py-2.5 text-sm font-semibold text-[#004E54] transition-colors hover:border-[#004E54]"
              >
                Contact Our Team
              </Link>
              <a
                href={buildWhatsAppUrl('general')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md border border-[#C8CFD3] bg-white px-5 py-2.5 text-sm font-semibold text-[#172227] transition-colors hover:border-[#004E54] hover:text-[#004E54]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
