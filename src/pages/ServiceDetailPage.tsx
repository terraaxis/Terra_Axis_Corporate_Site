import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { SeoHead } from '../components/common/SeoHead';
import { PageHeader } from '../components/shared/PageHeader';
import { MediaSlot } from '../components/common/MediaSlot';
import { ClosingCta } from '../components/home/ClosingCta';
import { SERVICE_BY_SLUG, SERVICE_CATEGORY_MEDIA, getServicesByCategory } from '../data/services';
import { buildQuoteUrl } from '../utils/quotationRules';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { NotFoundPage } from './NotFoundPage';

export function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const service = slug ? SERVICE_BY_SLUG[slug] : undefined;

  if (!service) return <NotFoundPage />;

  const related = getServicesByCategory(service.category).filter(
    (s) => s.slug !== service.slug
  );

  return (
    <>
      <SeoHead
        title={`${service.name} | Terra Axis Technical Services UAE`}
        description={service.overview}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: service.name,
          description: service.overview,
          serviceType: service.categoryName,
          areaServed: 'AE',
          provider: {
            '@type': 'Organization',
            name: 'Terra Axis Technical Services',
          },
        }}
      />
      <PageHeader
        kicker={service.categoryName}
        title={service.name}
        description={service.shortDescription}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: 'Technical Services', to: '/technical-services' },
          { label: service.shortName },
        ]}
        actions={
          <Link
            to={buildQuoteUrl({ type: 'technical', service: service.slug })}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
          >
            <span>Request Quote for This Service</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <section className="border-b border-[#E1E6E8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <MediaSlot
                src={SERVICE_CATEGORY_MEDIA[service.category]}
                alt={`${service.name} in the UAE`}
                slot={service.imageSlot}
                iconName={service.iconName}
                label={service.name}
                aspectClass="aspect-[4/3]"
                className="rounded-lg"
              />
            </div>
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold text-[#172227]">
                Service Overview
              </h2>
              <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-[#465359]">
                {service.overview}
              </p>

              <h3 className="mt-8 font-display text-lg font-bold text-[#172227]">
                Typical Use Cases
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#172227]">
                {service.useCases.map((uc) => (
                  <li key={uc} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#004E54]"
                      aria-hidden="true"
                    />
                    <span>{uc}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-6 rounded-md bg-[#F6F8F7] px-4 py-3 text-xs text-[#465359]">
                Schedules, material supply responsibilities and site visit inspections are subject to availability and confirmation.
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  to={buildQuoteUrl({ type: 'technical', service: service.slug })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
                >
                  <span>Request Quotation</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={buildWhatsAppUrl('service', service.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#C8CFD3] px-5 py-2.5 text-sm font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-14 border-t border-[#E1E6E8] pt-10">
              <h2 className="font-display text-lg font-bold text-[#172227]">
                Related {service.categoryName} Services
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {related.slice(0, 3).map((item) => (
                  <Link
                    key={item.slug}
                    to={`/technical-services/${item.slug}`}
                    className="flex items-center justify-between rounded-md border border-[#E1E6E8] px-4 py-3.5 text-sm font-semibold text-[#172227] hover:border-[#004E54] hover:text-[#004E54]"
                  >
                    <span>{item.shortName}</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
