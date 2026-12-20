import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { SeoHead } from '../components/common/SeoHead';
import { PageHeader } from '../components/shared/PageHeader';
import { ClosingCta } from '../components/home/ClosingCta';
import { GENERATED_MEDIA } from '../config/company';
import { CHINA_CATEGORIES } from '../data/quotationOptions';
import { buildQuoteUrl } from '../utils/quotationRules';
import { buildWhatsAppUrl } from '../utils/whatsapp';

const HANDLING_STEPS = [
  {
    step: '01',
    title: 'Submit Product Specifications',
    desc: 'Share item descriptions, target quantities, packaging expectations, sample needs and reference documents.',
  },
  {
    step: '02',
    title: 'Requirement Review & Sourcing',
    desc: 'Our Dubai trading desk reviews supplier options and commercial feasibility across relevant international markets.',
  },
  {
    step: '03',
    title: 'Commercial Quotation & Terms',
    desc: 'Receive a structured quotation reflecting preferred timelines and subject-to-confirmation terms.',
  },
  {
    step: '04',
    title: 'Order Confirmation & Delivery Support',
    desc: 'Once confirmed, documentation and order readiness are coordinated to support smooth international delivery.',
  },
];

export function ChinaSourcingPage() {
  const categories = CHINA_CATEGORIES.filter((c) => c !== 'Other');

  return (
    <>
      <SeoHead
        title="Sourcing on Demand | Terra Axis Global Resources"
        description="Requirement-based sourcing on demand coordinated from Dubai, UAE across industrial machinery, construction materials, hardware, electrical equipment and custom products."
      />
      <PageHeader
        kicker="Global Procurement · Custom Requirements"
        title="Sourcing on Demand"
        description="Customised product sourcing and procurement connecting your commercial requirements with vetted international supply opportunities. Coordinated from our Dubai office."
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Sourcing on Demand' },
        ]}
        actions={
          <Link
            to="/request-quote?type=china"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
          >
            <span>Submit Product Requirement</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      {/* Intro Split */}
      <section className="border-b border-[#E1E6E8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="overflow-hidden rounded-lg bg-[#EAF2F2] lg:col-span-6">
              <img
                src={GENERATED_MEDIA.heroChina}
                alt="International container shipping terminal supporting sourcing on demand"
                referrerPolicy="no-referrer"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <div className="lg:col-span-6">
              <div className="gold-rule mb-4" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-[#172227]">
                Coordinated Sourcing &amp; Delivery Support
              </h2>
              <p className="mt-4 text-base leading-relaxed text-[#465359]">
                Whether sourcing standard commercial goods or custom-manufactured components, our team manages requirement clarification, supplier coordination and sample enquiry discussions.
              </p>
              <div className="mt-7 flex flex-wrap gap-3.5">
                <Link
                  to="/request-quote?type=china"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
                >
                  <span>Start Sourcing Enquiry</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={buildWhatsAppUrl('china')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#C8CFD3] px-5 py-2.5 text-sm font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>Discuss on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11 Product Categories */}
      <section className="border-b border-[#E1E6E8] bg-[#F6F8F7] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="gold-rule mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#172227]">
              Product Categories Supported
            </h2>
            <p className="mt-2 text-sm text-[#465359]">
              Select a category below to preselect it in your quotation request.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category}
                to={buildQuoteUrl({ type: 'china', category })}
                className="flex items-center justify-between rounded-md border border-[#E1E6E8] bg-white px-5 py-4 transition-colors hover:border-[#004E54] hover:bg-[#FAFBFB]"
              >
                <span className="font-display text-sm font-bold text-[#172227]">
                  {category}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#004E54]" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Handling Process */}
      <section className="border-b border-[#E1E6E8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-[#172227]">
            How a Sourcing Requirement Is Handled
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HANDLING_STEPS.map((item) => (
              <div key={item.step} className="border-t-2 border-[#004E54] pt-4">
                <span className="font-display text-xs font-bold tabular-nums text-[#946809]">
                  Step {item.step}
                </span>
                <h3 className="mt-1.5 font-display text-base font-bold text-[#172227]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#465359]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
