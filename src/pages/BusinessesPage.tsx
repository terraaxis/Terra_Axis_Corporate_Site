import { Link } from 'react-router-dom';
import { ArrowRight, Check, ExternalLink } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { PageHeader } from '../components/shared/PageHeader';
import { BUSINESS_ENTITIES } from '../data/businesses';
import { MediaSlot } from '../components/common/MediaSlot';
import { ClosingCta } from '../components/home/ClosingCta';

export function BusinessesPage() {
  return (
    <>
      <SeoHead
        title="Our Businesses | Terra Axis Group"
        description="Compare Terra Axis Group's three entities across the UAE and Oman: Terra Axis Global Resources, Gulf Minerals International Trading LLC and Terra Axis Technical Services."
      />
      <PageHeader
        kicker="Group Portfolio"
        title="Our Businesses"
        description="Compare our three specialised entities side by side to connect directly with the team suited to your commodity, sourcing or technical service requirement."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Our Businesses' }]}
      />

      <section className="border-b border-[#E1E6E8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Side-by-side comparison cards */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {BUSINESS_ENTITIES.map((biz) => {
              const CardWrapper = biz.externalUrl ? 'a' : 'article';
              const cardProps = biz.externalUrl
                ? { href: biz.externalUrl, target: '_blank', rel: 'noopener noreferrer' }
                : {};

              return (
                <CardWrapper
                  key={biz.id}
                  {...cardProps}
                  className={`flex flex-col overflow-hidden rounded-lg border border-[#E1E6E8] bg-white ${biz.externalUrl ? 'cursor-pointer hover:border-[#004E54] transition-colors' : ''}`}
                >
                  <MediaSlot
                    src={biz.imageSrc}
                    alt={biz.imageAlt}
                    slot={biz.imageSlot}
                    label={biz.displayName}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <p className="text-xs font-semibold text-[#946809]">
                        {biz.city}, {biz.country}
                      </p>
                      <h2 className="mt-1.5 font-display text-xl font-bold text-[#172227]">
                        {biz.displayName}
                        {biz.externalUrl && (
                          <ExternalLink className="ml-2 inline h-4 w-4 text-[#004E54]" aria-hidden="true" />
                        )}
                      </h2>
                      <p className="mt-1 text-xs font-medium text-[#004E54]">
                        {biz.category}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#465359]">
                        {biz.overview}
                      </p>
                      <ul className="mt-5 space-y-2 border-t border-[#E1E6E8] pt-4 text-sm text-[#172227]">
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

                    <div className="mt-6 flex flex-col gap-2.5 border-t border-[#E1E6E8] pt-5">
                      {biz.externalUrl ? (
                        <a
                          href={biz.externalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#004E54] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003539]"
                        >
                          <span>Visit {biz.displayName}</span>
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      ) : (
                        <>
                          <Link
                            to={biz.route}
                            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-md bg-[#004E54] px-4 py-2 text-sm font-semibold text-white hover:bg-[#003539]"
                          >
                            <span>Explore {biz.displayName}</span>
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                          <Link
                            to={`/request-quote${biz.quoteQuery}`}
                            className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[#C8CFD3] px-4 py-2 text-sm font-semibold text-[#172227] hover:border-[#004E54] hover:text-[#004E54]"
                          >
                            Request Quote
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </CardWrapper>
              );
            })}
          </div>

          {/* Comparison Table */}
          <div className="mt-14 overflow-x-auto rounded-lg border border-[#E1E6E8]">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-[#EAF2F2] text-xs font-bold text-[#004E54]">
                <tr>
                  <th className="px-5 py-3.5">Comparison Criteria</th>
                  <th className="px-5 py-3.5">Terra Axis Global Resources</th>
                  <th className="px-5 py-3.5">
                    <a
                      href="https://gulfminerals.net"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      Gulf Minerals
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </th>
                  <th className="px-5 py-3.5">Terra Axis Technical Services</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E1E6E8] bg-white text-[#465359]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#172227]">Jurisdiction</th>
                  <td className="px-5 py-3.5">Dubai, United Arab Emirates</td>
                  <td className="px-5 py-3.5">Sohar, Sultanate of Oman</td>
                  <td className="px-5 py-3.5">Dubai, United Arab Emirates</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#172227]">Primary Focus</th>
                  <td className="px-5 py-3.5">Global mineral trading &amp; sourcing on demand</td>
                  <td className="px-5 py-3.5">Oman mineral supply &amp; commodity exports</td>
                  <td className="px-5 py-3.5">MEP, interior finishing &amp; building cleaning</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#172227]">Geographic Reach</th>
                  <td className="px-5 py-3.5">Worldwide (UAE, Oman, China, South Africa markets)</td>
                  <td className="px-5 py-3.5">Oman, regional &amp; international export buyers</td>
                  <td className="px-5 py-3.5">All Emirates across the UAE</td>
                </tr>
                <tr>
                  <th className="px-5 py-3.5 font-semibold text-[#172227]">Enquiry Channel</th>
                  <td className="px-5 py-3.5">victory@terraaaxisgroup.com</td>
                  <td className="px-5 py-3.5">info@gulfminerals.net</td>
                  <td className="px-5 py-3.5">victory@terraaaxisgroup.com</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
