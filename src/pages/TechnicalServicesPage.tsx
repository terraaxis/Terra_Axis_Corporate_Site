import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, CheckCircle2 } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { TechnicalServicesTabs } from '../components/home/TechnicalServicesTabs';
import { ClosingCta } from '../components/home/ClosingCta';
import { GENERATED_MEDIA } from '../config/company';
import { BUSINESS_BY_ID } from '../data/businesses';
import { PROPERTY_TYPES, UAE_EMIRATES } from '../data/quotationOptions';
import { buildQuoteUrl } from '../utils/quotationRules';

export function TechnicalServicesPage() {
  const entity = BUSINESS_BY_ID['technical-services'];

  return (
    <>
      <SeoHead
        title="Terra Axis Technical Services | MEP, HVAC & Interior Finishing Dubai UAE"
        description="Practical MEP installation, HVAC maintenance, interior finishing, partitions, ceilings, flooring and building cleaning services across Dubai and the UAE."
      />

      {/* Service-Led Practical UAE Hero */}
      <section className="border-b border-[#E1E6E8] bg-white py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold text-[#004E54]">
                Dubai &amp; All Emirates · UAE Field Operations
              </p>
              <div className="gold-rule mt-3 mb-4" aria-hidden="true" />
              <h1 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-tight text-[#172227]">
                {entity.name}
              </h1>
              <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#465359]">
                {entity.overview}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  to={buildQuoteUrl({ type: 'technical' })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
                >
                  <span>Request a Service Quote</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact-us"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#C8CFD3] px-5 py-2.5 text-sm font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  <CalendarCheck className="h-4 w-4 text-[#004E54]" aria-hidden="true" />
                  <span>Schedule a Site Visit Enquiry</span>
                </Link>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg bg-[#EAF2F2] lg:col-span-6">
              <img
                src={GENERATED_MEDIA.heroTechnical}
                alt={entity.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full min-h-[280px] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Full Interactive Service Directory */}
      <TechnicalServicesTabs />

      {/* Property Types & UAE Coverage */}
      <section className="border-b border-[#E1E6E8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            <div>
              <div className="gold-rule mb-4" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-[#172227]">
                Property Types Supported
              </h2>
              <p className="mt-2 text-sm text-[#465359]">
                Site visits, work scopes and scheduling are confirmed around property access and operational requirements.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm text-[#172227]">
                {PROPERTY_TYPES.filter((p) => p !== 'Other').map((prop) => (
                  <div key={prop} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#004E54]" aria-hidden="true" />
                    <span>{prop}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[#E1E6E8] bg-[#F6F8F7] p-7">
              <h2 className="font-display text-2xl font-bold text-[#172227]">
                Service Coverage Across the UAE
              </h2>
              <p className="mt-2 text-sm text-[#465359]">
                Select your emirate when requesting a quotation or scheduling a site visit inspection.
              </p>
              <p className="mt-4 text-sm font-medium leading-relaxed text-[#004E54]">
                {UAE_EMIRATES.filter((e) => e !== 'Other').join(' · ')}
              </p>
              <div className="mt-6 border-t border-[#D5E2E2] pt-5 flex flex-wrap gap-4 text-xs font-semibold">
                <Link to="/global-resources" className="text-[#004E54] hover:underline">
                  Explore Terra Axis Global Resources
                </Link>
                <a
                  href="https://gulfminerals.net"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#004E54] hover:underline"
                >
                  Explore Gulf Minerals (Oman)
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
