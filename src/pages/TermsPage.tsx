import { SeoHead } from '../components/common/SeoHead';
import { PageHeader } from '../components/shared/PageHeader';
import { COMPANY } from '../config/company';

export function TermsPage() {
  return (
    <>
      <SeoHead
        title="Terms and Conditions | Terra Axis Group"
        description="Draft website terms and conditions governing the use of the Terra Axis Group corporate website and quotation enquiry forms."
      />
      <PageHeader
        kicker="Legal Draft — For Business Review"
        title="Terms and Conditions"
        description="This editable draft outlines general terms for using the Terra Axis Group website. Have this document reviewed by a qualified legal adviser prior to commercial reliance."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Terms and Conditions' }]}
      />

      <section className="bg-white py-14">
        <div className="mx-auto max-w-4xl space-y-8 px-4 text-sm leading-relaxed text-[#465359] sm:px-6 lg:px-8">
          <div>
            <h2 className="font-display text-lg font-bold text-[#172227]">1. General Information Only</h2>
            <p className="mt-2">
              Content on this website provides general corporate information about Terra Axis Group, Gulf Minerals International Trading LLC and Terra Axis Technical Services. Nothing published here constitutes a binding offer, quotation, availability commitment or guarantee of delivery.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#172227]">2. Enquiries &amp; Commercial Terms</h2>
            <p className="mt-2">
              All commodity grades, specifications, packaging options, origins, certificates, Incoterms, site visit schedules and technical service scopes submitted via our forms are preferences only and remain strictly subject to formal commercial confirmation.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#172227]">3. Third-Party Links</h2>
            <p className="mt-2">
              Where external links (such as Google Maps search results or WhatsApp) are provided, Terra Axis Group is not responsible for third-party website availability or terms.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#172227]">4. Contact Details</h2>
            <p className="mt-2">
              Questions regarding these terms may be sent to{' '}
              <a
                href={`mailto:${COMPANY.corporateEmail}`}
                className="font-medium text-[#004E54] underline"
              >
                {COMPANY.corporateEmail}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
