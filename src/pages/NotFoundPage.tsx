import { Link } from 'react-router-dom';
import { SeoHead } from '../components/common/SeoHead';

export function NotFoundPage() {
  return (
    <>
      <SeoHead
        title="Page Not Found | Terra Axis Group"
        description="The requested page could not be found on Terra Axis Group."
      />
      <section className="flex min-h-[60vh] flex-col items-center justify-center px-6 py-20 text-center">
        <p className="font-display text-sm font-bold tabular-nums text-[#946809]">404</p>
        <div className="gold-rule my-4" aria-hidden="true" />
        <h1 className="font-display text-3xl font-bold text-[#172227]">
          Page Not Found
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-[#465359]">
          The page you are looking for may have moved or does not exist. Explore our homepage or submit a quotation request.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3.5">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#004E54] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
          >
            Return to Home
          </Link>
          <Link
            to="/request-quote"
            className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-[#C8CFD3] px-6 py-2.5 text-sm font-semibold text-[#172227] hover:border-[#004E54]"
          >
            Request for Quote
          </Link>
        </div>
      </section>
    </>
  );
}
