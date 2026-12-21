import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { COMPANY } from '../../config/company';
import { BUSINESS_ENTITIES } from '../../data/businesses';
import { BrandLogo } from '../common/BrandLogo';
import { useQuoteModal } from '../../context/QuoteModalContext';

export function Header() {
  const { openQuoteModal } = useQuoteModal();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bizOpen, setBizOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setBizOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setBizOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setBizOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const isBusinessRoute =
    location.pathname === '/businesses' ||
    location.pathname === '/global-resources' ||
    location.pathname.startsWith('/technical-services');

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative flex h-full items-center whitespace-nowrap shrink-0 px-1 text-[13.5px] font-semibold tracking-[0.01em] transition-colors ${
      isActive
        ? 'text-[#F3D98B] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#E5B842]'
        : 'text-[#D7E3E3] hover:text-white after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-transparent hover:after:bg-white/30'
    }`;

  return (
    <header
      className={`no-print sticky top-0 z-50 bg-[#00282C] text-white transition-shadow duration-200 ${
        scrolled
          ? 'shadow-lg border-b border-white/15'
          : 'border-b border-white/10'
      }`}
    >
      {/* Sovereign Gold Top Accent Hairline */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#C89211] via-[#E5B842] to-[#004E54]"
      />

      {/* Main Executive Navigation Bar */}
      <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex shrink-0 items-center rounded-md bg-white px-3 py-1.5 shadow-xs transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5B842]"
          aria-label="Terra Axis Group — Home"
        >
          <BrandLogo heightClass="h-9 sm:h-10" alt="Terra Axis Group" />
        </Link>

        {/* Right-Grouped Desktop Links + Divider + Primary CTA */}
        <div className="hidden h-full items-center gap-7 lg:flex">
          <nav
            aria-label="Main navigation"
            className="flex h-full items-center gap-7"
          >
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>
            <NavLink to="/about-us" className={navLinkClass}>
              About Us
            </NavLink>

            {/* Our Businesses Dropdown */}
            <div className="relative flex h-full items-center" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setBizOpen((prev) => !prev)}
                aria-expanded={bizOpen}
                aria-haspopup="true"
                className={`relative inline-flex h-full items-center gap-1.5 whitespace-nowrap shrink-0 px-1 text-[13.5px] font-semibold tracking-[0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#E5B842] ${
                  isBusinessRoute || bizOpen
                    ? 'text-[#F3D98B] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#E5B842]'
                    : 'text-[#D7E3E3] hover:text-white after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-transparent hover:after:bg-white/30'
                }`}
              >
                <span>Our Businesses</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    bizOpen ? 'rotate-180 text-[#E5B842]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {bizOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-full mt-0 w-[360px] overflow-hidden rounded-b-lg border border-t-0 border-[#D5E2E2] bg-white shadow-xl"
                >
                  <div
                    aria-hidden="true"
                    className="h-[2px] w-full bg-[#E5B842]"
                  />
                  <div className="divide-y divide-[#EDF1F2] p-2">
                    {BUSINESS_ENTITIES.map((biz) => {
                      const isExternal = biz.route.startsWith('http');
                      const className =
                        'group block border-l-2 border-transparent px-3.5 py-3 transition-colors hover:border-[#004E54] hover:bg-[#F6F8F7] focus-visible:border-[#004E54] focus-visible:bg-[#F6F8F7] focus-visible:outline-none';
                      const inner = (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-bold text-[#172227] group-hover:text-[#004E54]">
                              {biz.displayName}
                            </span>
                            <span className="whitespace-nowrap shrink-0 text-[11px] font-bold uppercase tracking-wider text-[#946809]">
                              {biz.flagLabel}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-snug text-[#465359]">
                            {biz.oneLineDescription}
                          </p>
                        </>
                      );
                      return isExternal ? (
                        <a
                          key={biz.id}
                          href={biz.route}
                          target="_blank"
                          rel="noopener noreferrer"
                          role="menuitem"
                          onClick={() => setBizOpen(false)}
                          className={className}
                        >
                          {inner}
                        </a>
                      ) : (
                        <Link
                          key={biz.id}
                          to={biz.route}
                          role="menuitem"
                          className={className}
                        >
                          {inner}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <NavLink to="/contact-us" className={navLinkClass}>
              Contact Us
            </NavLink>
          </nav>

          <span aria-hidden="true" className="h-6 w-px bg-white/15" />

          <button
            type="button"
            onClick={() => openQuoteModal()}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-[#E5B842] px-4.5 py-2 text-sm font-bold text-[#00282C] shadow-xs transition-colors hover:bg-[#F3D98B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Request for Quote</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile / Tablet Controls */}
        <div className="flex items-center gap-3 shrink-0 lg:hidden">
          <button
            type="button"
            onClick={() => openQuoteModal()}
            className="hidden sm:inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#E5B842] px-3.5 py-2 text-xs font-bold text-[#00282C] transition-colors hover:bg-[#F3D98B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span>Request for Quote</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/20 text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5B842]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#002124] lg:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col px-4 py-4 sm:px-6"
          >
            <Link
              to="/"
              className="border-b border-white/10 py-3 text-base font-medium text-white hover:text-[#F3D98B]"
            >
              Home
            </Link>
            <Link
              to="/about-us"
              className="border-b border-white/10 py-3 text-base font-medium text-white hover:text-[#F3D98B]"
            >
              About Us
            </Link>
            <div className="border-b border-white/10 py-3">
              <Link to="/businesses" className="text-base font-semibold text-[#F3D98B]">
                Our Businesses
              </Link>
              <div className="mt-2 flex flex-col gap-1 pl-3 border-l border-[#E5B842]/40">
                {BUSINESS_ENTITIES.map((biz) =>
                  biz.route.startsWith('http') ? (
                    <a
                      key={biz.id}
                      href={biz.route}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setMobileOpen(false)}
                      className="py-2 text-sm text-[#D7E3E3] hover:text-white"
                    >
                      {biz.displayName} ({biz.flagLabel})
                    </a>
                  ) : (
                    <Link
                      key={biz.id}
                      to={biz.route}
                      className="py-2 text-sm text-[#D7E3E3] hover:text-white"
                    >
                      {biz.displayName} ({biz.flagLabel})
                    </Link>
                  )
                )}
              </div>
            </div>
            <Link
              to="/china-sourcing"
              className="border-b border-white/10 py-3 text-base font-medium text-white hover:text-[#F3D98B]"
            >
              Sourcing on Demand
            </Link>
            <Link
              to="/contact-us"
              className="border-b border-white/10 py-3 text-base font-medium text-white hover:text-[#F3D98B]"
            >
              Contact Us
            </Link>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openQuoteModal();
                }}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#E5B842] px-4 py-3 text-sm font-bold text-[#00282C] hover:bg-[#F3D98B]"
              >
                <span>Request for Quote</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href={`mailto:${COMPANY.corporateEmail}`}
                className="flex min-h-[44px] items-center justify-center rounded-md border border-white/20 px-4 py-2.5 text-sm font-medium text-[#D7E3E3] hover:text-white"
              >
                {COMPANY.corporateEmail}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
