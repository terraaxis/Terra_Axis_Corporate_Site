import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  ServiceCategoryId,
  getServicesByCategory,
} from '../../data/services';
import { buildQuoteUrl } from '../../utils/quotationRules';
import { DynamicIcon } from '../common/DynamicIcon';

export function TechnicalServicesTabs() {
  const [activeCategory, setActiveCategory] = useState<ServiceCategoryId>('mep');
  const categoryMeta =
    SERVICE_CATEGORIES.find((c) => c.id === activeCategory) ?? SERVICE_CATEGORIES[0];
  const services = getServicesByCategory(activeCategory);

  return (
    <section className="border-b border-[#E1E6E8] bg-[#F6F8F7] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="gold-rule mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#172227] sm:text-3xl">
              Professional Technical Services Under One Roof
            </h2>
            <p className="mt-3 text-base text-[#465359]">
              Delivered across the UAE by Terra Axis Technical Services for residential, commercial and industrial properties.
            </p>
          </div>
          <Link
            to="/technical-services"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#004E54] hover:text-[#003539]"
          >
            <span>Explore Technical Services</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Category Tabs */}
        <div
          className="mt-8 inline-flex flex-wrap gap-1 rounded-lg border border-[#E1E6E8] bg-white p-1"
          role="tablist"
          aria-label="Technical service categories"
        >
          {SERVICE_CATEGORIES.map((cat) => {
            const active = cat.id === activeCategory;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveCategory(cat.id)}
                className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#004E54] ${
                  active
                    ? 'bg-[#004E54] text-white'
                    : 'text-[#465359] hover:bg-[#EAF2F2] hover:text-[#004E54]'
                }`}
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>

        <p className="mt-5 max-w-[65ch] text-sm text-[#465359]">{categoryMeta.description}</p>

        {/* Clean Editorial List Layout (Avoids repetitive heavy card grid) */}
        <div className="mt-6 overflow-hidden rounded-lg border border-[#E1E6E8] bg-white divide-y divide-[#E1E6E8]">
          {services.map((service, idx) => (
            <div
              key={service.slug}
              className="flex flex-col gap-4 p-5 transition-colors hover:bg-[#FAFBFB] sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#EAF2F2] text-[#004E54]">
                  <DynamicIcon name={service.iconName} className="h-5 w-5" />
                </div>
                <div>
                  <Link
                    to={`/technical-services/${service.slug}`}
                    className="font-display text-base font-bold text-[#172227] hover:text-[#004E54]"
                  >
                    <span className="mr-2 text-xs font-medium tabular-nums text-[#946809]">
                      {String(idx + 1).padStart(2, '0')}.
                    </span>
                    {service.name}
                  </Link>
                  <p className="mt-1 text-sm text-[#465359]">{service.shortDescription}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-4 pl-14 sm:pl-0">
                <Link
                  to={`/technical-services/${service.slug}`}
                  className="whitespace-nowrap text-xs font-semibold text-[#465359] hover:text-[#004E54]"
                >
                  Details
                </Link>
                <Link
                  to={buildQuoteUrl({ type: 'technical', service: service.slug })}
                  className="whitespace-nowrap rounded-md border border-[#004E54]/30 px-3.5 py-1.5 text-xs font-semibold text-[#004E54] transition-colors hover:border-[#004E54] hover:bg-[#004E54] hover:text-white"
                >
                  Request Quote
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
