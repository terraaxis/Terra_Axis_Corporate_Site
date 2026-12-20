import { SeoHead } from '../components/common/SeoHead';
import { PageHeader } from '../components/shared/PageHeader';
import { COMPANY } from '../config/company';

export function PrivacyPolicyPage() {
  return (
    <>
      <SeoHead
        title="Privacy Policy | Terra Axis Group"
        description="Draft Privacy Policy explaining how Terra Axis Group handles enquiry, quotation and communication information."
      />
      <PageHeader
        kicker="Legal Draft — For Business Review"
        title="Privacy Policy"
        description="This editable draft outlines how Terra Axis Group collects, uses and protects information submitted through this website. Have this document reviewed by a qualified legal adviser before publishing."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Privacy Policy' }]}
      />

      <section className="bg-white py-14">
        <div className="mx-auto max-w-4xl space-y-8 px-4 text-sm leading-relaxed text-[#465359] sm:px-6 lg:px-8">
          <div>
            <h2 className="font-display text-lg font-bold text-[#172227]">1. Information We Collect</h2>
            <p className="mt-2">
              When you submit a quotation request or contact enquiry, we may collect your name, company name, email address, telephone or WhatsApp number, country, city, business requirements and any supporting files you choose to upload.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#172227]">2. How We Use Information</h2>
            <p className="mt-2">
              Submitted details are used solely to assess your enquiry, route your request to the appropriate Terra Axis Group entity (in the UAE or Oman), prepare commercial quotations and communicate with you via your preferred method.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#172227]">3. Uploaded Files &amp; Security</h2>
            <p className="mt-2">
              Documents attached to forms are validated for type and size, transmitted over secure connections, used to handle your enquiry and are not published publicly. We apply technical and organisational safeguards to prevent unauthorised access.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#172227]">4. Cookies &amp; Browser Storage</h2>
            <p className="mt-2">
              This website uses essential browser storage only (such as remembering cookie notice acknowledgement and temporary quotation draft continuity within your browser session). Analytics and advertising cookies are not enabled by default.
            </p>
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-[#172227]">5. Contact for Privacy Enquiries</h2>
            <p className="mt-2">
              For questions about your personal information or to request correction or deletion, contact{' '}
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
