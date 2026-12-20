import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  title: string;
  description: string;
  kicker?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
  tint?: boolean;
}

export function PageHeader({
  title,
  description,
  kicker,
  breadcrumbs,
  actions,
  tint = true,
}: PageHeaderProps) {
  return (
    <section
      className={`border-b border-[#E1E6E8] py-12 sm:py-16 ${
        tint ? 'bg-[#F6F8F7]' : 'bg-white'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#465359]">
              {breadcrumbs.map((crumb, idx) => (
                <li key={crumb.label} className="inline-flex items-center gap-1.5">
                  {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#9AA5AA]" aria-hidden="true" />}
                  {crumb.to ? (
                    <Link to={crumb.to} className="hover:text-[#004E54] hover:underline">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-[#172227]">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            {kicker && (
              <p className="text-xs font-semibold text-[#004E54]">{kicker}</p>
            )}
            <div className="gold-rule mt-3 mb-4" aria-hidden="true" />
            <h1 className="font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-tight tracking-tight text-[#172227]">
              {title}
            </h1>
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-[#465359]">
              {description}
            </p>
          </div>
          {actions && <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>}
        </div>
      </div>
    </section>
  );
}
