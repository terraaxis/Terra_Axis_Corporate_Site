import { Link } from 'react-router-dom';
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { SeoHead } from '../components/common/SeoHead';
import { InteractiveWorldMap } from '../components/shared/InteractiveWorldMap';
import { ClosingCta } from '../components/home/ClosingCta';
import { COMPANY, GENERATED_MEDIA } from '../config/company';
import { BUSINESS_BY_ID } from '../data/businesses';
import { PRODUCTS } from '../data/products';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { buildQuoteUrl } from '../utils/quotationRules';

export function GlobalResourcesPage() {
  const entity = BUSINESS_BY_ID['global-resources'];
  const office = COMPANY.offices.uae;

  return (
    <>
      <SeoHead
        title="Terra Axis Global Resources | Mineral Trading & Procurement UAE"
        description="Terra Axis Global Resources coordinates international mineral trading, sourcing on demand and bulk supply from Dubai, UAE."
      />

      {/* Entity Hero — Global Hub Split Layout */}
      <section className="border-b border-[#E1E6E8] bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold text-[#004E54]">
                United Arab Emirates · Group Trading Hub
              </p>
              <div className="gold-rule mt-3 mb-4" aria-hidden="true" />
              <h1 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-tight text-[#172227]">
                {entity.name}
              </h1>
              <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#465359]">
                {entity.overview}
              </p>
              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  to={buildQuoteUrl({ type: 'minerals', entity: 'global-resources' })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
                >
                  <span>Request Trading Quote</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/china-sourcing"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#C8CFD3] px-5 py-2.5 text-sm font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  Sourcing on Demand
                </Link>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg bg-[#EAF2F2] lg:col-span-6">
              <img
                src={GENERATED_MEDIA.heroTrading}
                alt={entity.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full min-h-[280px] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Leads with Global Map & Multi-Market Sourcing */}
      <section className="border-b border-[#E1E6E8] bg-[#F6F8F7] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="gold-rule mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#172227]">
              Multi-Market Sourcing Network
            </h2>
            <p className="mt-2 text-base text-[#465359]">
              Coordinating commercial enquiries from Dubai across Oman, China and South Africa trading corridors. No physical offices are operated in China or South Africa.
            </p>
          </div>
          <InteractiveWorldMap compact />
        </div>
      </section>

      {/* Commodity & Sourcing Scope */}
      <section className="border-b border-[#E1E6E8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-2xl font-bold text-[#172227]">
                Trading &amp; Procurement Capabilities
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#465359]">
                Every requirement is handled through vetted third-party supply partners. All product grades, specifications, origins and delivery schedules are subject to confirmation.
              </p>
              <ul className="mt-6 space-y-3 border-t border-[#E1E6E8] pt-5 text-sm text-[#172227]">
                {entity.capabilities.map((c) => (
                  <li key={c} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C89211]" />
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#172227]">
                Commodity Lines Handled
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PRODUCTS.map((p) => (
                  <Link
                    key={p.slug}
                    to={`/products/${p.slug}`}
                    className="flex items-center justify-between rounded-md border border-[#E1E6E8] px-4 py-3.5 transition-colors hover:border-[#004E54] hover:bg-[#F6F8F7]"
                  >
                    <div>
                      <span className="font-display text-sm font-bold text-[#172227]">
                        {p.name}
                      </span>
                      <p className="text-xs text-[#465359]">{p.categoryLabel}</p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-[#004E54]" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Associated UAE Office & Other Entities */}
      <section className="border-b border-[#E1E6E8] bg-[#F6F8F7] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <div className="rounded-lg border border-[#E1E6E8] bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#172227]">
                {office.label}
              </h2>
              <p className="mt-3 flex items-start gap-2 text-sm text-[#465359]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#946809]" aria-hidden="true" />
                <span>{office.fullAddress}</span>
              </p>
              <div className="mt-4 flex flex-wrap gap-4 text-sm font-medium text-[#004E54]">
                <a href={office.phoneHref} className="inline-flex items-center gap-1.5 tabular-nums hover:underline">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {office.phoneDisplay}
                </a>
                <a href={`mailto:${office.email}`} className="inline-flex items-center gap-1.5 hover:underline">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  {office.email}
                </a>
                <a
                  href={buildWhatsAppUrl('mineral')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:underline"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  WhatsApp
                </a>
              </div>
            </div>
            <div className="rounded-lg border border-[#E1E6E8] bg-white p-6">
              <h2 className="font-display text-lg font-bold text-[#172227]">
                Other Group Businesses
              </h2>
              <div className="mt-4 space-y-3">
                <a
                  href="https://gulfminerals.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between border-b border-[#E1E6E8] pb-3 text-sm font-semibold text-[#004E54] hover:underline"
                >
                  <span>Gulf Minerals International Trading LLC (Oman)</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link
                  to="/technical-services"
                  className="flex items-center justify-between text-sm font-semibold text-[#004E54] hover:underline"
                >
                  <span>Terra Axis Technical Services (UAE)</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
