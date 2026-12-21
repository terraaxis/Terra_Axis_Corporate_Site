import { Link } from 'react-router-dom';
import { ArrowUp, Mail, MapPin, Phone } from 'lucide-react';
import { COMPANY } from '../../config/company';
import { BUSINESS_ENTITIES } from '../../data/businesses';
import { buildWhatsAppUrl } from '../../utils/whatsapp';
import { BrandLogo } from '../common/BrandLogo';
import { WhatsAppIcon } from '../common/WhatsAppIcon';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print bg-[#00282C] text-[#D7E3E3]">
      {/* Sovereign Gold Top Accent Hairline */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#C89211] via-[#E5B842] to-[#004E54]"
      />

      {/* Tier 1: Brand & Primary Navigation */}
      <div className="mx-auto max-w-7xl px-4 pt-14 pb-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-12">
          {/* Brand Summary */}
          <div className="max-w-md">
            <Link
              to="/"
              aria-label="Terra Axis Group home"
              className="inline-block rounded-md bg-white px-3.5 py-2"
            >
              <BrandLogo heightClass="h-9" alt="Terra Axis Group" />
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-[#C2D2D3]">
              UAE-based diversified business group operating across international commodity trading, mineral supply, global procurement and technical services.
            </p>
            <p className="mt-4 text-xs font-medium tracking-wide text-[#E5B842]">
              UAE · Oman · China · South Africa
            </p>
          </div>

          {/* Right Half aligned flush with Oman Office below */}
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-8 md:pl-12">
            {/* Quick Links */}
            <div>
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#F3D98B]">
                Quick Links
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link to="/contact-us" className="text-[#D7E3E3] transition-colors hover:text-white">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link
                    to="/request-quote?type=technical"
                    className="font-semibold text-[#F3D98B] transition-colors hover:text-white"
                  >
                    Request for Service
                  </Link>
                </li>
              </ul>
            </div>

            {/* Operating Entities */}
            <div>
              <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#F3D98B]">
                Our Businesses
              </h2>
              <ul className="mt-4 space-y-4 text-sm">
                {BUSINESS_ENTITIES.map((biz) => (
                  <li key={biz.id}>
                    {biz.route.startsWith('http') ? (
                      <a
                        href={biz.route}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block font-medium text-white transition-colors hover:text-[#F3D98B]"
                      >
                        {biz.displayName}
                      </a>
                    ) : (
                      <Link
                        to={biz.route}
                        className="block font-medium text-white transition-colors hover:text-[#F3D98B]"
                      >
                        {biz.displayName}
                      </Link>
                    )}
                    <span className="mt-0.5 block text-xs text-[#9BB2B3]">
                      {biz.city}, {biz.flagLabel}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Tier 2: Balanced Two-Column Regional Offices Band */}
        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-white/12 pt-10 md:grid-cols-2 md:gap-12">
          {/* UAE Corporate Office */}
          <div>
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#F3D98B]">
              Corporate Office · Dubai
            </h2>
            <address className="mt-3 not-italic space-y-3 text-sm text-[#C2D2D3]">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E5B842]" aria-hidden="true" />
                <span>{COMPANY.offices.uae.fullAddress}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-0.5">
                <a
                  href={COMPANY.offices.uae.phoneHref}
                  className="inline-flex items-center gap-2 whitespace-nowrap font-medium tabular-nums text-white transition-colors hover:text-[#F3D98B]"
                >
                  <Phone className="h-3.5 w-3.5 shrink-0 text-[#E5B842]" aria-hidden="true" />
                  <span>{COMPANY.offices.uae.phoneDisplay}</span>
                </a>
                <a
                  href={`mailto:${COMPANY.offices.uae.email}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap text-white transition-colors hover:text-[#F3D98B]"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#E5B842]" aria-hidden="true" />
                  <span>{COMPANY.offices.uae.email}</span>
                </a>
                <a
                  href={buildWhatsAppUrl('general')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 whitespace-nowrap text-[#D7E3E3] transition-colors hover:text-[#F3D98B]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </address>
          </div>

          {/* Oman Office (NO phone, NO WhatsApp) */}
          <div className="md:border-l md:border-white/12 md:pl-12">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#F3D98B]">
              Oman Office · Sohar
            </h2>
            <address className="mt-3 not-italic space-y-3 text-sm text-[#C2D2D3]">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E5B842]" aria-hidden="true" />
                <span>{COMPANY.offices.oman.fullAddress}</span>
              </p>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-0.5">
                <a
                  href={`mailto:${COMPANY.offices.oman.email}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap text-white transition-colors hover:text-[#F3D98B]"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0 text-[#E5B842]" aria-hidden="true" />
                  <span>{COMPANY.offices.oman.email}</span>
                </a>
                <a
                  href={COMPANY.offices.oman.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="whitespace-nowrap text-[#D7E3E3] transition-colors hover:text-[#F3D98B]"
                >
                  View Sohar location →
                </a>
              </div>
            </address>
          </div>
        </div>
      </div>

      {/* Tier 3: Bottom Legal Bar */}
      <div className="border-t border-white/10 bg-[#001E21]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 pt-4 pb-20 text-xs text-[#A8BCBD] sm:px-6 sm:pb-4 sm:pr-40 lg:px-8 lg:pr-44">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p>All rights reserved © {year} Terra Axis Group</p>
            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              <Link to="/privacy-policy" className="transition-colors hover:text-white">
                Privacy Policy
              </Link>
              <Link to="/terms-and-conditions" className="transition-colors hover:text-white">
                Terms and Conditions
              </Link>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-1.5 font-medium text-[#F3D98B] transition-colors hover:text-white"
              >
                <span>Back to Top</span>
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="text-center text-[11px] sm:text-right">
            Digital Experience by Azaroth Tech-Hive
          </p>
        </div>
      </div>
    </footer>
  );
}
