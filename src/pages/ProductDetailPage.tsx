import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { SeoHead } from '../components/common/SeoHead';
import { PageHeader } from '../components/shared/PageHeader';
import { MediaSlot } from '../components/common/MediaSlot';
import { ClosingCta } from '../components/home/ClosingCta';
import { PRODUCTS, PRODUCT_BY_SLUG } from '../data/products';
import { buildQuoteUrl } from '../utils/quotationRules';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { NotFoundPage } from './NotFoundPage';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = slug ? PRODUCT_BY_SLUG[slug] : undefined;

  if (!product) return <NotFoundPage />;

  const related = PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 3);

  return (
    <>
      <SeoHead
        title={`${product.name} Supply & Trading | Terra Axis Group`}
        description={product.overview}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: product.name,
          description: product.overview,
          category: product.categoryLabel,
        }}
      />
      <PageHeader
        kicker={product.categoryLabel}
        title={product.name}
        description={`Common applications: ${product.shortApplications}. All commercial terms, specifications and availability are confirmed upon enquiry.`}
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: product.name },
        ]}
        actions={
          <Link
            to={buildQuoteUrl({ type: 'minerals', product: product.slug })}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
          >
            <span>Request Quote for {product.name}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <section className="border-b border-[#E1E6E8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <MediaSlot
                src={product.imageSrc}
                alt={product.imageAlt}
                slot={product.imageSlot}
                iconName={product.iconName}
                label={product.name}
                toneClass={product.accentTone}
                aspectClass="aspect-[4/3]"
                className="rounded-lg"
              />
            </div>

            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold text-[#172227]">
                Overview
              </h2>
              <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-[#465359]">
                {product.overview}
              </p>

              <h3 className="mt-8 font-display text-lg font-bold text-[#172227]">
                Common Industrial Applications
              </h3>
              <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm text-[#172227] sm:grid-cols-2">
                {product.applications.map((app) => (
                  <li key={app} className="flex items-start gap-2.5">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#004E54]"
                      aria-hidden="true"
                    />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>

              {/* Enquiry Options Table (Explicitly marked Subject to confirmation) */}
              <div className="mt-8 overflow-hidden rounded-lg border border-[#E1E6E8]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#EAF2F2] text-xs font-bold text-[#004E54]">
                    <tr>
                      <th className="px-4 py-3">Enquiry Parameter</th>
                      <th className="px-4 py-3">Status / Customer Options</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E1E6E8] bg-white text-[#465359]">
                    <tr>
                      <th className="px-4 py-3 font-medium text-[#172227]">Grades &amp; Specifications</th>
                      <td className="px-4 py-3">Available upon enquiry · Subject to confirmation</td>
                    </tr>
                    <tr>
                      <th className="px-4 py-3 font-medium text-[#172227]">Packaging Preferences</th>
                      <td className="px-4 py-3">
                        {product.packagingPreferences.join(', ')} (preference only)
                      </td>
                    </tr>
                    <tr>
                      <th className="px-4 py-3 font-medium text-[#172227]">Origin &amp; Certificates</th>
                      <td className="px-4 py-3">Available upon enquiry · Subject to confirmation</td>
                    </tr>
                    <tr>
                      <th className="px-4 py-3 font-medium text-[#172227]">Quantity &amp; Delivery Terms</th>
                      <td className="px-4 py-3">Subject to commercial confirmation</td>
                    </tr>
                    <tr>
                      <th className="px-4 py-3 font-medium text-[#172227]">Availability &amp; Pricing</th>
                      <td className="px-4 py-3">Quoted upon commercial requirement submission</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Contextual Entity Routing CTAs */}
              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  to={buildQuoteUrl({
                    type: 'minerals',
                    product: product.slug,
                    entity: 'global-resources',
                  })}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
                >
                  <span>Enquire via Global Resources (UAE)</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to={buildQuoteUrl({
                    type: 'minerals',
                    product: product.slug,
                    entity: 'gulf-minerals',
                  })}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#004E54]/40 px-5 py-2.5 text-sm font-semibold text-[#004E54] hover:border-[#004E54] hover:bg-[#EAF2F2]"
                >
                  Enquire via Gulf Minerals (Oman)
                </Link>
                <a
                  href={buildWhatsAppUrl('product', product.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#C8CFD3] px-5 py-2.5 text-sm font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Related Commodities */}
          <div className="mt-14 border-t border-[#E1E6E8] pt-10">
            <h2 className="font-display text-lg font-bold text-[#172227]">
              Other Commodities
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  to={`/products/${item.slug}`}
                  className="flex items-center justify-between rounded-md border border-[#E1E6E8] px-4 py-3.5 hover:border-[#004E54] hover:bg-[#F6F8F7]"
                >
                  <div>
                    <span className="font-display text-sm font-bold text-[#172227]">
                      {item.name}
                    </span>
                    <p className="text-xs text-[#465359]">{item.categoryLabel}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#004E54]" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
