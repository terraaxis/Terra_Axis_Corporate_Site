import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { GENERATED_MEDIA } from '../../config/company';

interface HeroSlide {
  id: string;
  chapterLabel: string;
  kicker: string;
  title: string;
  description: string;
  primaryCta: { label: string; to: string };
  secondaryCta: { label: string; to: string };
  imageSrc: string;
  imageAlt: string;
  imageSlot: string;
}

const SLIDES: HeroSlide[] = [
  {
    id: 'trading',
    chapterLabel: 'Mineral Trading',
    kicker: 'Terra Axis Global Resources · Gulf Minerals',
    title: 'Global Resources. Connected Markets.',
    description:
      'Connecting businesses with essential minerals, industrial commodities and international sourcing opportunities across global markets.',
    primaryCta: { label: 'Explore Global Resources', to: '/global-resources' },
    secondaryCta: { label: 'Request a Quote', to: '/request-quote?type=minerals' },
    imageSrc: GENERATED_MEDIA.heroTrading,
    imageAlt: 'Bulk mineral trading port operations at sunrise',
    imageSlot: 'images/hero/trading',
  },
  {
    id: 'technical',
    chapterLabel: 'Technical Services',
    kicker: 'Terra Axis Technical Services · UAE',
    title: 'Technical Expertise. Reliable Execution.',
    description:
      'Professional installation, maintenance and interior finishing solutions for residential, commercial and industrial requirements.',
    primaryCta: { label: 'Explore Technical Services', to: '/technical-services' },
    secondaryCta: { label: 'Request a Service Quote', to: '/request-quote?type=technical' },
    imageSrc: GENERATED_MEDIA.heroTechnical,
    imageAlt: 'Commercial atrium interior finishing and HVAC work in Dubai',
    imageSlot: 'images/hero/technical',
  },
  {
    id: 'china',
    chapterLabel: 'Sourcing on Demand',
    kicker: 'Global Procurement · Sourcing on Demand',
    title: 'Tailored Sourcing on Demand.',
    description:
      'Customised product sourcing and procurement solutions connecting your business requirements with international supply opportunities.',
    primaryCta: { label: 'Explore Sourcing on Demand', to: '/china-sourcing' },
    secondaryCta: { label: 'Submit Your Requirement', to: '/request-quote?type=china' },
    imageSrc: GENERATED_MEDIA.heroChina,
    imageAlt: 'Modern container terminal supporting international sourcing on demand',
    imageSlot: 'images/hero/china',
  },
];

const SLIDE_DURATION_MS = 7000;

export function HeroCarousel() {
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const nextSlide = useCallback(() => {
    setIndex((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const timer = window.setInterval(nextSlide, SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, nextSlide, index]);

  const current = SLIDES[index];

  return (
    <section
      aria-label="Featured business capabilities"
      className="relative w-full overflow-hidden bg-[#002B2F] text-white"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        if (Math.abs(deltaX) > 48) {
          if (deltaX < 0) nextSlide();
          else prevSlide();
        }
        touchStartX.current = null;
      }}
    >
      {/* Full-Bleed Panoramic Background Photography */}
      <div className="relative flex min-h-[500px] flex-col justify-between sm:min-h-[560px] lg:min-h-[600px]">
        <AnimatePresence mode="sync">
          <motion.img
            key={current.imageSrc}
            src={current.imageSrc}
            alt={current.imageAlt}
            data-media-slot={current.imageSlot}
            referrerPolicy="no-referrer"
            loading={index === 0 ? 'eager' : 'lazy'}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </AnimatePresence>

        {/* Measured directional teal scrim ensuring high contrast on both mobile and desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#002226]/95 via-[#002D31]/86 to-[#00262A]/68 md:from-[#00262A]/92 md:via-[#003438]/74 md:to-[#00262A]/22"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#001E21]/85 via-[#001E21]/35 to-transparent"
        />

        {/* Main Editorial Overlay Content */}
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 py-10 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center gap-3">
                  <span className="h-[2px] w-9 bg-[#E5B842]" aria-hidden="true" />
                  <p className="text-xs font-semibold tracking-wide text-[#F3D98B]">
                    {current.kicker}
                  </p>
                </div>

                <h1 className="mt-5 font-display text-[clamp(2.25rem,4.4vw,3.6rem)] font-bold leading-[1.06] tracking-tight text-white">
                  {current.title}
                </h1>

                <p className="mt-5 max-w-[50ch] text-base leading-relaxed text-[#E3ECEC] sm:text-lg">
                  {current.description}
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    to={current.primaryCta.to}
                    className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-md bg-white px-6 py-2.5 text-sm font-bold text-[#003539] shadow-sm transition-colors hover:bg-[#EAF2F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5B842]"
                  >
                    <span>{current.primaryCta.label}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to={current.secondaryCta.to}
                    className="inline-flex min-h-[46px] items-center justify-center whitespace-nowrap rounded-md border border-white/55 bg-[#002B2F]/45 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-[#002B2F]/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5B842]"
                  >
                    {current.secondaryCta.label}
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Bottom Architectural Chapter Navigation Bar */}
        <div className="relative z-10 border-t border-white/15 bg-[#002124]/80">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 sm:px-6 md:flex-row md:items-stretch md:justify-between lg:px-8">
            <div
              className="grid flex-1 grid-cols-1 sm:grid-cols-3"
              role="tablist"
              aria-label="Select featured business pillar"
            >
              {SLIDES.map((slide, i) => {
                const active = i === index;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setIndex(i)}
                    className={`group relative flex items-center gap-2.5 px-3 py-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E5B842] sm:px-4 sm:py-4 ${
                      active
                        ? 'text-white'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    <span
                      className={`font-display text-xs font-bold tabular-nums ${
                        active ? 'text-[#E5B842]' : 'text-white/45 group-hover:text-white/75'
                      }`}
                    >
                      0{i + 1}
                    </span>
                    <span className="truncate font-display text-xs font-semibold sm:text-sm">
                      {slide.chapterLabel}
                    </span>

                    {/* Live Animated Bottom Progress Bar */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-[3px] bg-white/10"
                    />
                    {active && (
                      <motion.span
                        key={`${slide.id}-${index}`}
                        aria-hidden="true"
                        initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{
                          duration: prefersReducedMotion ? 0 : SLIDE_DURATION_MS / 1000,
                          ease: 'linear',
                        }}
                        style={{ transformOrigin: 'left' }}
                        className="absolute inset-x-0 bottom-0 h-[3px] bg-[#E5B842]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}
