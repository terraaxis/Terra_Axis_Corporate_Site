import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { InteractiveWorldMap } from '../components/shared/InteractiveWorldMap';
import { ClosingCta } from '../components/home/ClosingCta';
import { BUSINESS_ENTITIES } from '../data/businesses';
import { COMPANY, GENERATED_MEDIA } from '../config/company';

const VALUES = [
  'Integrity',
  'Reliability',
  'Professionalism',
  'Accountability',
  'Customer Focus',
  'Continuous Improvement',
];

export function AboutPage() {
  return (
    <>
      <SeoHead
        title="About Us | Terra Axis Group"
        description="Learn about Terra Axis Group, a UAE-based business group operating across commodity trading, mineral supply, sourcing on demand and technical services in the UAE and Oman."
      />
      <section className="border-b border-[#E1E6E8] bg-[#F6F8F7] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#465359]">
              <li><Link to="/" className="hover:text-[#004E54] hover:underline">Home</Link></li>
              <li className="inline-flex items-center gap-1.5">
                <ChevronRight className="h-3.5 w-3.5 text-[#9AA5AA]" aria-hidden="true" />
                <span className="font-medium text-[#172227]">About Us</span>
              </li>
            </ol>
          </nav>
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-xs font-semibold text-[#004E54]">Corporate Overview</p>
              <div className="gold-rule mt-3 mb-4" aria-hidden="true" />
              <h1 className="font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-tight tracking-tight text-[#172227]">
                About Terra Axis Group
              </h1>
              <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-[#465359]">
                A UAE-based diversified business group connecting international commodity supply, tailored global procurement and practical technical services through coordinated entities in the UAE and Oman.
              </p>
            </div>
            <div className="overflow-hidden rounded-lg bg-[#EAF2F2] lg:col-span-6">
              <img
                src={GENERATED_MEDIA.heroLogistics}
                alt="Terra Axis Group global trade and procurement operations"
                referrerPolicy="no-referrer"
                className="h-full min-h-[280px] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Overview & Group Structure */}
      <section className="border-b border-[#E1E6E8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="gold-rule mb-4" aria-hidden="true" />
              <h2 className="font-display text-2xl font-bold text-[#172227]">
                Group Structure &amp; Purpose
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#465359]">
                Headquartered in {COMPANY.headquarters}, Terra Axis Group operates three focused entities designed to give industrial buyers, commercial clients and property operators a clear, direct route to supply and technical execution.
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#465359]">
                We coordinate sourcing and commercial quotations without implying ownership of warehouses, mines or manufacturing plants.
              </p>
            </div>
            <div className="lg:col-span-7 divide-y divide-[#E1E6E8] border-y border-[#E1E6E8]">
              {BUSINESS_ENTITIES.map((entity) => (
                <div key={entity.id} className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold text-[#946809]">
                      {entity.city}, {entity.country}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-bold text-[#172227]">
                      {entity.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#465359]">{entity.oneLineDescription}</p>
                  </div>
                  <Link
                    to={entity.route}
                    className="shrink-0 whitespace-nowrap text-sm font-semibold text-[#004E54] hover:underline"
                  >
                    View entity
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Vision, Mission, Values */}
      <section className="border-b border-[#E1E6E8] bg-[#F6F8F7] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            <div className="rounded-lg border border-[#E1E6E8] bg-white p-8">
              <div className="gold-rule mb-4" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#172227]">Our Vision</h2>
              <p className="mt-3 text-base leading-relaxed text-[#465359]">
                To become a trusted international business group connecting global resources, procurement capabilities and technical expertise to support evolving industrial and commercial requirements.
              </p>
            </div>
            <div className="rounded-lg border border-[#E1E6E8] bg-white p-8">
              <div className="gold-rule mb-4" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#172227]">Our Mission</h2>
              <p className="mt-3 text-base leading-relaxed text-[#465359]">
                To deliver dependable commodity supply, tailored procurement solutions and professional technical services through transparent communication, coordinated execution and customer-focused business practices.
              </p>
            </div>
          </div>

          <div className="mt-10 rounded-lg border border-[#E1E6E8] bg-white p-8">
            <h2 className="font-display text-xl font-bold text-[#172227]">Our Values</h2>
            <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {VALUES.map((val, idx) => (
                <div key={val} className="border-t-2 border-[#C89211] pt-3">
                  <span className="text-xs font-medium tabular-nums text-[#946809]">
                    0{idx + 1}
                  </span>
                  <p className="mt-1 font-display text-sm font-bold text-[#172227]">{val}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* International Presence */}
      <section className="border-b border-[#E1E6E8] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="gold-rule mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-[#172227]">
              International Presence
            </h2>
            <p className="mt-2 text-base text-[#465359]">
              Established corporate offices in Dubai (UAE) and Sohar (Oman), paired with active sourcing and trading markets in China and South Africa. We do not operate offices in China or South Africa.
            </p>
          </div>
          <InteractiveWorldMap compact />
        </div>
      </section>

      <ClosingCta />
    </>
  );
}
