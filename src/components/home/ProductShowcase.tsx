import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PRODUCTS } from '../../data/products';
import { buildQuoteUrl } from '../../utils/quotationRules';
import { MediaSlot } from '../common/MediaSlot';

export function ProductShowcase() {
  const [selectedSlug, setSelectedSlug] = useState(PRODUCTS[0].slug);
  const selected = PRODUCTS.find((p) => p.slug === selectedSlug) ?? PRODUCTS[0];

  return (
    <section className="border-b border-[#E1E6E8] bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="gold-rule mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#172227] sm:text-3xl">
              Essential Resources for Global Industries
            </h2>
            <p className="mt-3 text-base text-[#465359]">
              Explore our six core commodities. Grades, specifications, packaging, origin, certificates and availability are provided upon enquiry and subject to confirmation.
            </p>
          </div>
        </div>

        {/* Interactive Selector Tabs */}
        <div
          className="mt-8 flex flex-wrap gap-2 border-b border-[#E1E6E8] pb-4"
          role="tablist"
          aria-label="Select commodity"
        >
          {PRODUCTS.map((product) => {
            const active = product.slug === selected.slug;
            return (
              <button
                key={product.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedSlug(product.slug)}
                className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#004E54] ${
                  active
                    ? 'bg-[#004E54] text-white'
                    : 'bg-[#F6F8F7] text-[#465359] hover:bg-[#EAF2F2] hover:text-[#004E54]'
                }`}
              >
                {product.name}
              </button>
            );
          })}
        </div>

        {/* Highlighted Product Panel */}
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <MediaSlot
              src={selected.imageSrc}
              alt={selected.imageAlt}
              slot={selected.imageSlot}
              iconName={selected.iconName}
              label={selected.name}
              toneClass={selected.accentTone}
              aspectClass="aspect-[4/3]"
              className="rounded-lg"
            />
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#946809]">{selected.categoryLabel}</p>
            <h3 className="mt-2 font-display text-2xl font-bold text-[#172227] sm:text-3xl">
              {selected.name}
            </h3>
            <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-[#465359]">
              {selected.overview}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-6 border-y border-[#E1E6E8] py-5 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold text-[#172227]">Common applications</h4>
                <p className="mt-1.5 text-sm text-[#465359]">{selected.shortApplications}</p>
              </div>
              <div>
                <h4 className="text-xs font-semibold text-[#172227]">Commercial terms</h4>
                <p className="mt-1.5 text-sm text-[#465359]">
                  Available upon enquiry · Subject to confirmation
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                to={buildQuoteUrl({ type: 'minerals', product: selected.slug })}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#003539]"
              >
                <span>Request Quote</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to={`/products/${selected.slug}`}
                className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-md border border-[#C8CFD3] bg-white px-5 py-2.5 text-sm font-semibold text-[#172227] transition-colors hover:border-[#004E54] hover:text-[#004E54]"
              >
                View Product
              </Link>
            </div>
          </div>
        </div>

        {/* Concise Index List of All 6 Commodities */}
        <div className="mt-10 grid grid-cols-1 divide-y divide-[#E1E6E8] border-t border-[#E1E6E8] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-3 lg:gap-x-8">
          {PRODUCTS.map((product) => (
            <div
              key={product.slug}
              className="flex flex-col justify-between border-b border-[#E1E6E8] py-4"
            >
              <div>
                <Link
                  to={`/products/${product.slug}`}
                  className="font-display text-base font-bold text-[#172227] hover:text-[#004E54]"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-xs text-[#465359]">
                  {product.categoryLabel} · {product.shortApplications}
                </p>
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs font-semibold">
                <Link to={`/products/${product.slug}`} className="text-[#004E54] hover:underline">
                  View Product
                </Link>
                <Link
                  to={buildQuoteUrl({ type: 'minerals', product: product.slug })}
                  className="text-[#946809] hover:underline"
                >
                  Request Quote
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Custom Requirement Strip */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-md border border-[#D5E2E2] bg-[#EAF2F2] p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-display text-base font-bold text-[#004E54]">
              Looking for another product or requirement?
            </h3>
            <p className="mt-1 text-xs text-[#33454A]">
              Share your specification and destination for a custom supply review.
            </p>
          </div>
          <Link
            to={buildQuoteUrl({ type: 'other' })}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#004E54] hover:underline"
          >
            <span>Submit Custom Requirement</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
