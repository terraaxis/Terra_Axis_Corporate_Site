import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

interface HighlightItem {
  target: number;
  label: string;
}

const HIGHLIGHTS: HighlightItem[] = [
  { target: 3, label: 'Business Entities' },
  { target: 4, label: 'Operational and Trading Markets' },
  { target: 6, label: 'Core Commodities' },
  { target: 3, label: 'Freight Modes' },
];

function CountUpNumber({ target, active }: { target: number; active: boolean }) {
  const prefersReducedMotion = useReducedMotion();
  const [value, setValue] = useState(prefersReducedMotion ? target : 0);

  useEffect(() => {
    if (!active) return;
    if (prefersReducedMotion) {
      setValue(target);
      return;
    }
    const duration = 550;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [active, target, prefersReducedMotion]);

  return (
    <span className="font-display text-3xl font-bold tabular-nums text-[#004E54] sm:text-4xl">
      {String(value).padStart(2, '0')}
    </span>
  );
}

export function HighlightsStrip() {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      aria-label="Group overview highlights"
      className="border-b border-[#E1E6E8] bg-[#F6F8F7]"
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4 lg:divide-x lg:divide-[#D5E2E2]">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="flex flex-col gap-1 lg:px-6 lg:first:pl-0">
              <CountUpNumber target={item.target} active={visible} />
              <span className="text-sm font-medium text-[#465359]">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
