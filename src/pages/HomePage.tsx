import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { GENERATED_MEDIA, SITE_METADATA } from '../config/company';
import { BUSINESS_ENTITIES } from '../data/businesses';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { ProductShowcase } from '../components/home/ProductShowcase';
import { TechnicalServicesTabs } from '../components/home/TechnicalServicesTabs';
import { InteractiveWorldMap } from '../components/shared/InteractiveWorldMap';
import { HowWeWorkTabs } from '../components/home/HowWeWorkTabs';
import { ClosingCta } from '../components/home/ClosingCta';
import { MediaSlot } from '../components/common/MediaSlot';
import { DynamicIcon } from '../components/common/DynamicIcon';

const CHINA_CAPABILITIES = [
  {
    title: 'Product Sourcing',
    desc: 'Identifying suitable supply options aligned with your commercial and technical criteria.',
  },
  {
    title: 'Requirement-Based Procurement',
    desc: 'Coordinating procurement strictly around buyer-submitted specifications and quantities.',
  },
  {
    title: 'Supplier Coordination',
    desc: 'Structured communication across quotation, documentation and commercial clarifications.',
  },
  {
    title: 'Custom and Bulk Enquiries',
    desc: 'Supporting both specialised product specifications and repeat volume enquiries.',
  },
  {
    title: 'Import Coordination',
    desc: 'Documentation alignment and shipment readiness support prior to international dispatch.',
  },
  {
    title: 'Direct Commercial Support',
    desc: 'Clear communication and dedicated coordination from initial enquiry through order confirmation.',
  },
];

const WHY_CHOOSE = [
  {
    icon: 'globe2',
    title: 'International Sourcing Capabilities',
    text: 'Cross-border procurement spanning our operational bases in the UAE and Oman alongside sourcing and trading markets in China and South Africa.',
  },
  {
    icon: 'layers',
    title: 'Diversified Business Portfolio',
    text: 'Three focused entities serving industrial commodity trading, mineral exports and practical UAE technical services.',
  },
  {
    icon: 'slidersHorizontal',
    title: 'Flexible Procurement Solutions',
    text: 'Support for both standard industrial commodities and custom customer-specified sourcing enquiries.',
  },
  {
    icon: 'shieldCheck',
    title: 'Direct Commercial Coordination',
    text: 'Structured communication, transparent quotation review and dedicated support from enquiry to order confirmation.',
  },
  {
    icon: 'clipboardCheck',
    title: 'Customer-Specific Requirements',
    text: 'Every quotation reviews exact packaging, quantity, documentation and delivery preferences before commercial confirmation.',
  },
  {
    icon: 'users',
    title: 'Coordinated Business Support',
    text: 'Clear communication, structured enquiry references and direct routing to the appropriate UAE or Oman team.',
  },
];

export function HomePage() {
  return (
    <>
      <SeoHead
        title={SITE_METADATA.defaultTitle}
        description={SITE_METADATA.defaultDescription}
      />

      {/* 1. Hero Carousel */}
      <HeroCarousel />

      {/* 2. One Group. Diverse Capabilities. */}
      <section className="border-b border-[#E1E6E8] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="gold-rule mb-4" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#172227] sm:text-3xl">
                One Group. Diverse Capabilities.
              </h2>
            </div>
            <div className="lg:col-span-7">
              <p className="text-base leading-relaxed text-[#465359]">
                Terra Axis Group is a UAE-based diversified business group operating across international commodity trading, mineral supply, global procurement and technical services. Through our specialised business entities in the UAE and Oman, supported by sourcing and trading activities across China and South Africa, we help businesses meet their supply and technical requirements through coordinated solutions.
              </p>
              <div className="mt-6">
                <Link
                  to="/about-us"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#004E54] hover:text-[#003539]"
                >
                  <span>Discover Terra Axis Group</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Explore Our Businesses */}
      <section className="border-b border-[#E1E6E8] bg-[#F6F8F7] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="gold-rule mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#172227] sm:text-3xl">
              Explore Our Businesses
            </h2>
            <p className="mt-2 text-base text-[#465359]">
              Three specialised operating entities structured to address distinct regional and commercial requirements.
            </p>
          </div>

          <div className="mt-10 space-y-8">
            {BUSINESS_ENTITIES.map((biz, idx) => (
              <article
                key={biz.id}
                className="grid grid-cols-1 items-stretch overflow-hidden rounded-lg border border-[#E1E6E8] bg-white lg:grid-cols-12"
              >
                <div
                  className={`lg:col-span-5 ${
                    idx % 2 === 1 ? 'lg:order-2' : ''
                  }`}
                >
                  <MediaSlot
                    src={biz.imageSrc}
                    alt={biz.imageAlt}
                    slot={biz.imageSlot}
                    label={biz.displayName}
                    aspectClass="h-full min-h-[240px] aspect-[4/3] lg:aspect-auto"
                    className="h-full"
                  />
                </div>
                <div
                  className={`flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 ${
                    idx % 2 === 1 ? 'lg:order-1' : ''
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#465359]">
                      <span className="font-semibold text-[#946809]">
                        {biz.flagLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{biz.city}, {biz.country}</span>
                      <span aria-hidden="true">·</span>
                      <span>{biz.category}</span>
                    </div>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#172227]">
                      {biz.displayName}
                    </h3>
                    {biz.name !== biz.displayName && (
                      <p className="mt-0.5 text-xs font-medium text-[#465359]">
                        {biz.name}
                      </p>
                    )}
                    <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#465359]">
                      {biz.shortIntro}
                    </p>
                    <ul className="mt-5 grid grid-cols-1 gap-2 text-sm text-[#172227] sm:grid-cols-2">
                      {biz.capabilities.map((cap) => (
                        <li key={cap} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-[#004E54]"
                            aria-hidden="true"
                          />
                          <span>{cap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-7 flex flex-wrap items-center gap-3.5 border-t border-[#E1E6E8] pt-5">
                    {biz.route.startsWith('http') ? (
                      <a
                        href={biz.route}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md bg-[#004E54] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#003539]"
                      >
                        <span>Explore Business</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        to={biz.route}
                        className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-md bg-[#004E54] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#003539]"
                      >
                        <span>Explore Business</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                    <Link
                      to={`/request-quote${biz.quoteQuery}`}
                      className="inline-flex min-h-[42px] items-center justify-center whitespace-nowrap rounded-md border border-[#C8CFD3] px-4 py-2 text-sm font-semibold text-[#172227] transition-colors hover:border-[#004E54] hover:text-[#004E54]"
                    >
                      Request Quote
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Essential Resources for Global Industries */}
      <ProductShowcase />

      {/* 6. Professional Technical Services Under One Roof */}
      <TechnicalServicesTabs />

      {/* 7. Sourcing on Demand */}
      <section className="border-b border-[#E1E6E8] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <MediaSlot
                src={GENERATED_MEDIA.heroChina}
                alt="International container terminal supporting sourcing on demand"
                slot="images/sourcing/containers"
                iconName="container"
                label="Sourcing on Demand"
                aspectClass="aspect-[4/3]"
                className="rounded-lg"
              />
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-[#004E54]">
                Global Procurement · Custom Requirements
              </p>
              <div className="gold-rule mt-3 mb-4" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#172227] sm:text-3xl">
                Sourcing on Demand
              </h2>
              <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-[#465359]">
                Coordinating tailored product sourcing and procurement enquiries around customer-specific requirements across our international markets. Terra Axis Group coordinates these activities from Dubai and does not operate physical offices in China or South Africa.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {CHINA_CAPABILITIES.map((cap, idx) => (
                  <div key={cap.title} className="border-t border-[#E1E6E8] pt-3">
                    <h3 className="font-display text-sm font-bold text-[#172227]">
                      <span className="mr-1.5 text-xs tabular-nums text-[#946809]">
                        0{idx + 1}.
                      </span>
                      {cap.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#465359]">
                      {cap.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/china-sourcing"
                  className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#003539]"
                >
                  <span>Explore Sourcing on Demand</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/request-quote?type=china"
                  className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md border border-[#C8CFD3] px-5 py-2.5 text-sm font-semibold text-[#172227] transition-colors hover:border-[#004E54] hover:text-[#004E54]"
                >
                  Submit Product Requirement
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Connecting Markets Across Borders */}
      <section className="border-b border-[#E1E6E8] bg-[#F6F8F7] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="gold-rule mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#172227] sm:text-3xl">
              Connecting Markets Across Borders
            </h2>
            <p className="mt-3 text-base text-[#465359]">
              Group offices in Dubai (UAE) and Sohar (Oman), complemented by active sourcing and trading markets in China and South Africa. Terra Axis Group maintains no physical offices in China or South Africa.
            </p>
          </div>
          <InteractiveWorldMap compact />
        </div>
      </section>

      {/* 9. Why Choose Terra Axis Group */}
      <section className="border-b border-[#E1E6E8] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="gold-rule mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#172227] sm:text-3xl">
              Why Choose Terra Axis Group
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE.map((item) => (
              <div key={item.title} className="border-t border-[#D5E2E2] pt-5">
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-white text-[#004E54] border border-[#E1E6E8]">
                  <DynamicIcon name={item.icon} className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-[#172227]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#465359]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. How We Work */}
      <HowWeWorkTabs />

      {/* 12. Closing Call to Action */}
      <ClosingCta />
    </>
  );
}
