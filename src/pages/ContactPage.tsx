import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/common/WhatsAppIcon';
import { SeoHead } from '../components/common/SeoHead';
import { PageHeader } from '../components/shared/PageHeader';
import { FileUploadField } from '../components/forms/FileUploadField';
import { COMPANY } from '../config/company';
import { COUNTRY_OPTIONS } from '../data/countries';
import {
  CONTACT_ENQUIRY_TYPES,
  PREFERRED_ENTITIES_ALL,
} from '../data/quotationOptions';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import {
  generateIdempotencyKey,
  submitContact,
  SubmissionResponse,
} from '../api/enquiries';

export function ContactPage() {
  const startedAtRef = useRef<number>(Date.now());
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [dialCode, setDialCode] = useState('+971');
  const [mobile, setMobile] = useState('');
  const [country, setCountry] = useState('United Arab Emirates');
  const [businessEntity, setBusinessEntity] = useState('group');
  const [enquiryType, setEnquiryType] = useState<string>(CONTACT_ENQUIRY_TYPES[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // Honeypot
  const [files, setFiles] = useState<File[]>([]);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!fullName.trim() || !email.trim() || !mobile.trim() || !subject.trim() || !message.trim()) {
      setValidationError('Please complete all required fields marked with *.');
      return;
    }
    if (fullName.trim().length < 2) {
      setValidationError('Full name must be at least 2 characters.');
      return;
    }
    if (mobile.trim().length < 5) {
      setValidationError('Please enter a valid mobile or telephone number (at least 5 characters).');
      return;
    }
    if (subject.trim().length < 2) {
      setValidationError('Subject must be at least 2 characters.');
      return;
    }
    if (message.trim().length < 5) {
      setValidationError('Message must be at least 5 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setValidationError('Please enter a valid email address.');
      return;
    }
    if (!consent) {
      setValidationError('Please confirm your consent to the Privacy Policy before submitting.');
      return;
    }

    setSubmitting(true);
    const payload = {
      fullName: fullName.trim(),
      companyName: companyName.trim(),
      email: email.trim(),
      dialCode,
      mobile: mobile.trim(),
      country,
      businessEntity,
      enquiryType,
      subject: subject.trim(),
      message: message.trim(),
      privacyConsent: consent,
      website, // Honeypot
      formStartedAt: startedAtRef.current,
    };

    const response = await submitContact(payload, files, idempotencyKeyRef.current);
    setSubmitting(false);
    setResult(response);
  };

  const resetForm = () => {
    setFullName('');
    setCompanyName('');
    setEmail('');
    setMobile('');
    setSubject('');
    setMessage('');
    setConsent(false);
    setFiles([]);
    setResult(null);
    setValidationError(null);
    startedAtRef.current = Date.now();
    idempotencyKeyRef.current = generateIdempotencyKey();
  };

  const uae = COMPANY.offices.uae;
  const oman = COMPANY.offices.oman;

  return (
    <>
      <SeoHead
        title="Contact Us | Terra Axis Group"
        description="Connect with Terra Axis Group in Dubai (UAE) and Gulf Minerals International Trading LLC in Sohar (Oman)."
      />
      <PageHeader
        kicker="Direct Communication"
        title="Let’s Connect"
        description="Connect with Terra Axis Group for international commodity trading, global procurement, mineral supply and professional technical services. Our teams in the UAE and Oman are ready to assist with your business requirements."
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Contact Us' }]}
      />

      {/* Office Cards */}
      <section className="border-b border-[#E1E6E8] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* UAE Corporate Office */}
            <article className="flex flex-col justify-between rounded-lg border border-[#E1E6E8] bg-[#FAFBFB] p-7">
              <div>
                <p className="text-xs font-semibold text-[#946809]">United Arab Emirates</p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#172227]">
                  {uae.label}
                </h2>
                <address className="mt-4 not-italic space-y-2.5 text-sm text-[#465359]">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#004E54]" aria-hidden="true" />
                    <span>{uae.fullAddress}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 shrink-0 text-[#004E54]" aria-hidden="true" />
                    <a href={uae.phoneHref} className="tabular-nums font-semibold text-[#004E54] hover:underline">
                      {uae.phoneDisplay}
                    </a>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#004E54]" aria-hidden="true" />
                    <a href={`mailto:${uae.email}`} className="font-semibold text-[#004E54] hover:underline">
                      {uae.email}
                    </a>
                  </p>
                </address>
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#E1E6E8] pt-5">
                <a
                  href={uae.phoneHref}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#004E54] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#003539]"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={`mailto:${uae.email}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#C8CFD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send Email</span>
                </a>
                <a
                  href={buildWhatsAppUrl('general')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#C8CFD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  <span>WhatsApp</span>
                </a>
                <a
                  href={uae.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#C8CFD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  <span>View Location</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  to="/request-quote"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#004E54]/40 bg-[#EAF2F2] px-3.5 py-2 text-xs font-semibold text-[#004E54] hover:border-[#004E54]"
                >
                  <span>Enquire Now</span>
                </Link>
              </div>
            </article>

            {/* Oman Office (Strictly NO Phone, NO WhatsApp) */}
            <article className="flex flex-col justify-between rounded-lg border border-[#E1E6E8] bg-[#FAFBFB] p-7">
              <div>
                <p className="text-xs font-semibold text-[#946809]">Sultanate of Oman</p>
                <h2 className="mt-1 font-display text-xl font-bold text-[#172227]">
                  {oman.label}
                </h2>
                <address className="mt-4 not-italic space-y-2.5 text-sm text-[#465359]">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#004E54]" aria-hidden="true" />
                    <span>{oman.fullAddress}</span>
                  </p>
                  <p className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 shrink-0 text-[#004E54]" aria-hidden="true" />
                    <a href={`mailto:${oman.email}`} className="font-semibold text-[#004E54] hover:underline">
                      {oman.email}
                    </a>
                  </p>
                </address>
              </div>
              <div className="mt-6 flex flex-wrap gap-2.5 border-t border-[#E1E6E8] pt-5">
                <a
                  href={`mailto:${oman.email}`}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#004E54] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#003539]"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send Email</span>
                </a>
                <a
                  href={oman.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#C8CFD3] bg-white px-3.5 py-2 text-xs font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  <span>View Location</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  to="/request-quote?type=minerals&entity=gulf-minerals"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#004E54]/40 bg-[#EAF2F2] px-3.5 py-2 text-xs font-semibold text-[#004E54] hover:border-[#004E54]"
                >
                  <span>Enquire Now</span>
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Contact Form + RFQ Redirect Panel */}
      <section className="bg-[#F6F8F7] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="rounded-lg border border-[#E1E6E8] bg-white p-6 sm:p-8 lg:col-span-8">
              <h2 className="font-display text-2xl font-bold text-[#172227]">
                Send an Enquiry
              </h2>
              <p className="mt-1 text-sm text-[#465359]">
                For general questions, partnerships or order correspondence. Fields marked * are required.
              </p>

              {result?.ok === true ? (
                <div className="mt-6 rounded-lg border border-[#004E54]/30 bg-[#EAF2F2] p-6">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#004E54]" aria-hidden="true" />
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#172227]">
                        Enquiry Received
                      </h3>
                      <p className="mt-2 text-sm text-[#33454A]">
                        Thank you for contacting Terra Axis Group. Our team will review your message and respond using your preferred communication details.
                      </p>
                      <p className="mt-3 text-sm font-bold text-[#004E54] tabular-nums">
                        Reference: {result.reference}
                      </p>
                      {result.ackSent === false && (
                        <p className="mt-2 text-xs text-[#7D5808]">
                          Note: The automated confirmation email could not be delivered right now. Please retain your reference number above for future correspondence.
                        </p>
                      )}
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={resetForm}
                          className="rounded-md bg-[#004E54] px-4 py-2 text-xs font-semibold text-white hover:bg-[#003539]"
                        >
                          Send Another Enquiry
                        </button>
                        <Link
                          to="/"
                          className="rounded-md border border-[#C8CFD3] bg-white px-4 py-2 text-xs font-semibold text-[#172227]"
                        >
                          Return to Home
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
                  {/* Honeypot field */}
                  <div className="hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Leave blank</label>
                    <input
                      id="contact-website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>

                  {validationError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-md border border-[#F04438]/40 bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{validationError}</span>
                    </div>
                  )}

                  {result?.ok === false && (
                    <div
                      role="alert"
                      className="rounded-md border border-[#F04438]/40 bg-[#FEF3F2] p-4 text-sm text-[#B42318]"
                    >
                      <p className="font-semibold">Submission failed ({result.code})</p>
                      <p className="mt-1">{result.message}</p>
                      {result.fieldErrors && Object.keys(result.fieldErrors).length > 0 && (
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs">
                          {Object.entries(result.fieldErrors).map(([field, msg]) => (
                            <li key={field}>{msg}</li>
                          ))}
                        </ul>
                      )}
                      <button
                        type="submit"
                        disabled={submitting}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-[#B42318] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#912018]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Retry Submission</span>
                      </button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-name" className="block text-sm font-semibold text-[#172227]">
                        Full name *
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm focus:border-[#004E54] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-company" className="block text-sm font-semibold text-[#172227]">
                        Company name
                      </label>
                      <input
                        id="c-company"
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm focus:border-[#004E54] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-email" className="block text-sm font-semibold text-[#172227]">
                        Email address *
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm focus:border-[#004E54] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-mobile" className="block text-sm font-semibold text-[#172227]">
                        Mobile / telephone *
                      </label>
                      <div className="mt-1.5 flex gap-2">
                        <select
                          aria-label="Country dial code"
                          value={dialCode}
                          onChange={(e) => setDialCode(e.target.value)}
                          className="w-28 rounded-md border border-[#C8CFD3] bg-white px-2.5 py-2.5 text-sm focus:border-[#004E54] focus:outline-none"
                        >
                          {COUNTRY_OPTIONS.map((c) => (
                            <option key={`${c.code}-${c.dialCode}`} value={c.dialCode}>
                              {c.code} {c.dialCode}
                            </option>
                          ))}
                        </select>
                        <input
                          id="c-mobile"
                          type="tel"
                          required
                          value={mobile}
                          onChange={(e) => setMobile(e.target.value)}
                          className="flex-1 min-w-0 rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm focus:border-[#004E54] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
                    <div>
                      <label htmlFor="c-country" className="block text-sm font-semibold text-[#172227]">
                        Country
                      </label>
                      <select
                        id="c-country"
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2.5 text-sm focus:border-[#004E54] focus:outline-none"
                      >
                        {COUNTRY_OPTIONS.map((c) => (
                          <option key={c.code} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="c-entity" className="block text-sm font-semibold text-[#172227]">
                        Business entity
                      </label>
                      <select
                        id="c-entity"
                        value={businessEntity}
                        onChange={(e) => setBusinessEntity(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2.5 text-sm focus:border-[#004E54] focus:outline-none"
                      >
                        {PREFERRED_ENTITIES_ALL.map((ent) => (
                          <option key={ent.id} value={ent.id}>
                            {ent.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="c-type" className="block text-sm font-semibold text-[#172227]">
                        Enquiry type
                      </label>
                      <select
                        id="c-type"
                        value={enquiryType}
                        onChange={(e) => setEnquiryType(e.target.value)}
                        className="mt-1.5 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2.5 text-sm focus:border-[#004E54] focus:outline-none"
                      >
                        {CONTACT_ENQUIRY_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c-subject" className="block text-sm font-semibold text-[#172227]">
                      Subject *
                    </label>
                    <input
                      id="c-subject"
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm focus:border-[#004E54] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="c-message" className="block text-sm font-semibold text-[#172227]">
                      Message *
                    </label>
                    <textarea
                      id="c-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm focus:border-[#004E54] focus:outline-none"
                    />
                  </div>

                  <FileUploadField
                    id="contact-files"
                    label="Supporting attachment"
                    files={files}
                    onChange={setFiles}
                  />

                  <label className="flex items-start gap-2.5 text-xs text-[#465359]">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#004E54]"
                    />
                    <span>
                      I agree to the handling of my enquiry details in accordance with the{' '}
                      <Link
                        to="/privacy-policy"
                        className="font-semibold text-[#004E54] underline"
                      >
                        Privacy Policy
                      </Link>
                      . *
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#004E54] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#003539] disabled:opacity-60"
                  >
                    <span>{submitting ? 'Submitting Enquiry…' : 'Submit Enquiry'}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>

            {/* Dedicated RFQ Redirect Panel */}
            <aside className="rounded-lg border border-[#D5E2E2] bg-[#EAF2F2] p-7 lg:col-span-4">
              <div className="gold-rule mb-4" aria-hidden="true" />
              <h2 className="font-display text-xl font-bold text-[#172227]">
                Submitting a Detailed Requirement?
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#33454A]">
                For multi-product commodity trading, sourcing on demand specifications or UAE technical service schedules, use our structured Request for Quote wizard to share packaging, quantity and site details.
              </p>
              <Link
                to="/request-quote"
                className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md bg-[#004E54] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
              >
                <span>Open Quotation Wizard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
