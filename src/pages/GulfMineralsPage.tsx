import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Mail, MapPin } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { ClosingCta } from '../components/home/ClosingCta';
import { COMPANY, GENERATED_MEDIA } from '../config/company';
import { BUSINESS_BY_ID } from '../data/businesses';
import { CORE_COMMODITIES } from '../data/products';
import { buildQuoteUrl } from '../utils/quotationRules';
import { DynamicIcon } from '../components/common/DynamicIcon';

/**
 * Intentionally distinct Oman-focused layout:
 * Leads with Sohar export office identity & the six core commodities grid,
 * never copying Global Resources layout or copy, and strictly NO phone/WhatsApp for Oman.
 */
export function GulfMineralsPage() {
  const entity = BUSINESS_BY_ID['gulf-minerals'];
  const office = COMPANY.offices.oman;

  return (
    <>
      <SeoHead
        title="Gulf Minerals International Trading LLC | Mineral Exporters Sohar Oman"
        description="Sohar-based mineral supply and commodity export office in the Sultanate of Oman handling Sulphur, Chrome Ore, Bitumen, Urea, Manganese Ore and Iron Ore enquiries."
      />

      {/* Oman-Focused Banded Editorial Hero */}
      <section className="border-b border-[#D5E2E2] bg-[#EAF2F2] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-[#946809]">
                Sultanate of Oman · Sohar Trading Office
              </p>
              <div className="gold-rule mt-3 mb-4" aria-hidden="true" />
              <h1 className="font-display text-[clamp(2rem,3.4vw,3rem)] font-bold leading-tight text-[#172227]">
                Gulf Minerals
              </h1>
              <p className="mt-1 font-display text-base font-medium text-[#004E54]">
                {entity.name}
              </p>
              <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[#33454A]">
                Operating from North Al Batinah Governorate in Sohar, Gulf Minerals serves regional and international customers with structured enquiries for industrial minerals, bulk commodity exports and tailored procurement requirements.
              </p>
              <div className="mt-7 flex flex-wrap gap-3.5">
                <Link
                  to={buildQuoteUrl({ type: 'minerals', entity: 'gulf-minerals' })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
                >
                  <span>Submit Export Enquiry</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={`mailto:${office.email}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#004E54]/30 bg-white px-5 py-2.5 text-sm font-semibold text-[#004E54] hover:border-[#004E54]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{office.email}</span>
                </a>
              </div>
            </div>
            <div className="overflow-hidden rounded-lg border border-[#D5E2E2] bg-white lg:col-span-5">
              <img
                src={GENERATED_MEDIA.gulfMineralsPort}
                alt="Mineral export jetty and coastal port environment near Sohar, Oman"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Leads with the Six Core Commodities Table */}
      <section className="border-b border-[#E1E6E8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="gold-rule mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#172227] sm:text-3xl">
              Core Commodities for Oman &amp; Export Enquiries
            </h2>
            <p className="mt-2 text-base text-[#465359]">
              Grades, chemical specifications, packaging formats, origin details, certificates and availability are provided upon enquiry and remain subject to commercial confirmation.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {CORE_COMMODITIES.map((product) => (
              <div
                key={product.slug}
                className="flex flex-col justify-between rounded-lg border border-[#E1E6E8] bg-[#FAFBFB] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white border border-[#E1E6E8] text-[#004E54]">
                      <DynamicIcon name={product.iconName} className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-medium text-[#946809]">
                      {product.categoryLabel}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#172227]">
                    {product.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#465359]">
                    Common applications: {product.shortApplications}
                  </p>
                  <p className="mt-3 text-xs text-[#465359]">
                    Specifications &amp; availability: Available upon enquiry
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#E1E6E8] pt-4 text-xs font-semibold">
                  <Link
                    to={`/products/${product.slug}`}
                    className="text-[#465359] hover:text-[#004E54]"
                  >
                    View specifications note
                  </Link>
                  <Link
                    to={buildQuoteUrl({
                      type: 'minerals',
                      entity: 'gulf-minerals',
                      product: product.slug,
                    })}
                    className="inline-flex items-center gap-1 text-[#004E54] hover:underline"
                  >
                    <span>Enquire</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Oman Office Details (NO Oman Phone or WhatsApp) */}
      <section className="border-b border-[#E1E6E8] bg-[#F6F8F7] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="rounded-lg border border-[#E1E6E8] bg-white p-7 lg:col-span-7">
              <h2 className="font-display text-xl font-bold text-[#172227]">
                Sohar Office Contact
              </h2>
              <div className="gold-rule my-3" aria-hidden="true" />
              <address className="mt-4 not-italic space-y-3 text-sm text-[#465359]">
                <p className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#946809]" aria-hidden="true" />
                  <span>{office.fullAddress}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#946809]" aria-hidden="true" />
                  <a
                    href={`mailto:${office.email}`}
                    className="font-semibold text-[#004E54] hover:underline"
                  >
                    {office.email}
                  </a>
                </p>
              </address>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={office.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#C8CFD3] px-4 py-2 text-xs font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  <span>View Location</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  to={buildQuoteUrl({ type: 'minerals', entity: 'gulf-minerals' })}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-md bg-[#004E54] px-4 py-2 text-xs font-semibold text-white hover:bg-[#003539]"
                >
                  <span>Enquire via RFQ</span>
                </Link>
              </div>
            </div>

            <div className="rounded-lg border border-[#E1E6E8] bg-white p-7 lg:col-span-5">
              <h2 className="font-display text-lg font-bold text-[#172227]">
                Other Group Entities
              </h2>
              <div className="mt-4 space-y-4">
                <Link
                  to="/global-resources"
                  className="block rounded-md border border-[#E1E6E8] p-4 hover:border-[#004E54]"
                >
                  <p className="font-display text-sm font-bold text-[#172227]">
                    Terra Axis Global Resources
                  </p>
                  <p className="mt-1 text-xs text-[#465359]">Dubai, UAE · Trading &amp; Procurement Hub</p>
                </Link>
                <Link
                  to="/technical-services"
                  className="block rounded-md border border-[#E1E6E8] p-4 hover:border-[#004E54]"
                >
                  <p className="font-display text-sm font-bold text-[#172227]">
                    Terra Axis Technical Services
                  </p>
                  <p className="mt-1 text-xs text-[#465359]">Dubai, UAE · MEP, Finishing &amp; Cleaning</p>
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
