import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { SeoHead } from '../components/common/SeoHead';
import { PageHeader } from '../components/shared/PageHeader';
import { BrandLogo } from '../components/common/BrandLogo';
import { FileUploadField } from '../components/forms/FileUploadField';
import {
  BUDGET_CURRENCIES,
  CERTIFICATE_PREFERENCES,
  CHINA_CATEGORIES,
  CHINA_UNITS,
  CONTACT_METHODS,
  DELIVERY_TIMELINES,
  FREIGHT_MODES,
  GRADE_OPTIONS,
  MATERIAL_SUPPLY_OPTIONS,
  MINERAL_ENTITY_CHOICES,
  OTHER_ENQUIRY_CATEGORIES,
  PREFERRED_ENTITIES_ALL,
  PROPERTY_TYPES,
  PURCHASE_FREQUENCIES,
  QUANTITY_UNITS,
  REQUIREMENT_TYPES,
  RequirementTypeId,
  TIME_SLOTS,
  UAE_EMIRATES,
  URGENCY_OPTIONS,
  WORK_TYPES,
  YES_NO_DISCUSS,
  YES_NO_UNSURE,
} from '../data/quotationOptions';
import { PRODUCTS } from '../data/products';
import { TECHNICAL_SERVICES } from '../data/services';
import { COUNTRY_OPTIONS } from '../data/countries';
import {
  getIncotermsForFreightMode,
  getPackagingOptionsForProduct,
} from '../utils/quotationRules';
import {
  generateIdempotencyKey,
  submitQuotation,
  SubmissionResponse,
} from '../api/enquiries';

interface MineralLine {
  productSlug: string;
  customProductName: string;
  grade: string;
  gradeNotes: string;
  quantity: string;
  unit: string;
  packaging: string;
  purchaseFrequency: string;
  deliveryTimeline: string;
  deliveryDate: string;
  certificates: string;
}

interface ChinaLine {
  productName: string;
  quantity: string;
  unit: string;
  preferredBrand: string;
  customisation: string;
  sampleRequired: string;
  targetBudget: string;
  currency: string;
  referenceUrl: string;
}

function createMineralLine(productSlug = 'sulphur'): MineralLine {
  const pkgOptions = getPackagingOptionsForProduct(productSlug);
  return {
    productSlug,
    customProductName: '',
    grade: 'Standard Requirement',
    gradeNotes: '',
    quantity: '100',
    unit: 'Metric Tonnes',
    packaging: pkgOptions[0] ?? 'Bulk',
    purchaseFrequency: 'One-Time',
    deliveryTimeline: 'Flexible',
    deliveryDate: '',
    certificates: 'To Be Discussed',
  };
}

function createChinaLine(): ChinaLine {
  return {
    productName: '',
    quantity: '1',
    unit: 'Containers',
    preferredBrand: '',
    customisation: 'Not Sure',
    sampleRequired: 'To Be Discussed',
    targetBudget: '',
    currency: 'USD',
    referenceUrl: '',
  };
}

const STEP_LABELS = [
  'Requirement Type',
  'Scope & Specifications',
  'Contact Details',
  'Review & Submit',
];

interface RequestQuotePageProps {
  embedded?: boolean;
  initialSearch?: string;
  onClose?: () => void;
}

export function RequestQuotePage({
  embedded = false,
  initialSearch = '',
  onClose,
}: RequestQuotePageProps = {}) {
  const [routeSearchParams] = useSearchParams();
  const searchParams = embedded ? new URLSearchParams(initialSearch) : routeSearchParams;
  const startedAtRef = useRef<number>(Date.now());
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());

  const initTypeParam = searchParams.get('type');
  const initType: RequirementTypeId =
    initTypeParam === 'minerals' ||
    initTypeParam === 'china' ||
    initTypeParam === 'technical' ||
    initTypeParam === 'other'
      ? initTypeParam
      : 'minerals';
  const hasTypePreselect = Boolean(initTypeParam);

  const initEntityParam = searchParams.get('entity');
  const initProductParam = searchParams.get('product') || 'sulphur';
  const initServiceParam = searchParams.get('service');
  const initCategoryParam = searchParams.get('category');

  const [step, setStep] = useState<number>(hasTypePreselect ? 2 : 1);
  const [requirementType, setRequirementType] = useState<RequirementTypeId>(initType);
  const [summaryOpenMobile, setSummaryOpenMobile] = useState(false);

  // Scenario A — Minerals
  const [mineralEntity, setMineralEntity] = useState<string>(
    initEntityParam === 'global-resources' || initEntityParam === 'gulf-minerals'
      ? initEntityParam
      : 'recommend'
  );
  const [mineralLines, setMineralLines] = useState<MineralLine[]>([
    createMineralLine(
      PRODUCTS.some((p) => p.slug === initProductParam) ? initProductParam : 'sulphur'
    ),
  ]);
  const [destinationCountry, setDestinationCountry] = useState('United Arab Emirates');
  const [destinationCity, setDestinationCity] = useState('');
  const [destinationPort, setDestinationPort] = useState('');
  const [preferredOrigin, setPreferredOrigin] = useState('Supplier Recommendation');
  const [preferredFreight, setPreferredFreight] = useState('Sea');
  const [preferredIncoterm, setPreferredIncoterm] = useState('To Be Discussed');
  const [namedPlace, setNamedPlace] = useState('');

  // Scenario B — China Sourcing
  const [chinaCategory, setChinaCategory] = useState<string>(
    initCategoryParam && (CHINA_CATEGORIES as readonly string[]).includes(initCategoryParam)
      ? initCategoryParam
      : CHINA_CATEGORIES[0]
  );
  const [chinaLines, setChinaLines] = useState<ChinaLine[]>([createChinaLine()]);
  const [chinaFreight, setChinaFreight] = useState('Supplier Recommendation');
  const [chinaDate, setChinaDate] = useState('');
  const [chinaFrequency, setChinaFrequency] = useState('One-Time');
  const [chinaNotes, setChinaNotes] = useState('');

  // Scenario C — Technical Services
  const [serviceSearch, setServiceSearch] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>(
    initServiceParam && TECHNICAL_SERVICES.some((s) => s.slug === initServiceParam)
      ? [initServiceParam]
      : []
  );
  const [propertyType, setPropertyType] = useState<string>(PROPERTY_TYPES[2]);
  const [emirate, setEmirate] = useState<string>('Dubai');
  const [community, setCommunity] = useState('');
  const [workType, setWorkType] = useState<string>(WORK_TYPES[0]);
  const [serviceScopes, setServiceScopes] = useState<Record<string, string>>({});
  const [preferredDate, setPreferredDate] = useState('');
  const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[0]);
  const [siteVisit, setSiteVisit] = useState<string>('Not Sure');
  const [materialSupply, setMaterialSupply] = useState<string>('To Be Discussed');
  const [urgency, setUrgency] = useState<string>('Flexible');

  // Scenario D — Other
  const [otherCategory, setOtherCategory] = useState<string>(OTHER_ENQUIRY_CATEGORIES[0]);
  const [otherEntity, setOtherEntity] = useState('group');
  const [otherSubject, setOtherSubject] = useState('');
  const [otherDescription, setOtherDescription] = useState('');
  const [otherScale, setOtherScale] = useState('');
  const [otherLocation, setOtherLocation] = useState('');
  const [otherTimeline, setOtherTimeline] = useState('');

  // Common Customer Details
  const [customerType, setCustomerType] = useState<'Business' | 'Individual'>('Business');
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [dialCode, setDialCode] = useState('+971');
  const [mobile, setMobile] = useState('');
  const [customerCountry, setCustomerCountry] = useState('United Arab Emirates');
  const [customerCity, setCustomerCity] = useState('');
  const [preferredContact, setPreferredContact] = useState<string>('Email');
  const [remarks, setRemarks] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // Honeypot
  const [files, setFiles] = useState<File[]>([]);

  const [stepError, setStepError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmissionResponse | null>(null);

  // Sync Incoterm when freight mode hides FOB/CFR/CIF
  const validIncoterms = getIncotermsForFreightMode(preferredFreight);
  useEffect(() => {
    if (!validIncoterms.includes(preferredIncoterm)) {
      setPreferredIncoterm('To Be Discussed');
    }
  }, [preferredFreight, validIncoterms, preferredIncoterm]);

  const validateCurrentStep = (targetStep: number): string | null => {
    if (targetStep === 2) {
      if (requirementType === 'minerals') {
        for (const line of mineralLines) {
          const qty = Number(line.quantity);
          if (!Number.isFinite(qty) || qty <= 0) {
            return 'Please enter a quantity greater than zero for every commodity line.';
          }
          if (line.productSlug === 'other-minerals' && !line.customProductName.trim()) {
            return 'Please specify the mineral or commodity name for Other Minerals.';
          }
        }
      }
      if (requirementType === 'china') {
        for (const line of chinaLines) {
          if (!line.productName.trim()) {
            return 'Please enter a product name for each sourcing on demand line.';
          }
          if (line.referenceUrl.trim() && !/^https?:\/\/.+/i.test(line.referenceUrl.trim())) {
            return 'Reference URLs must start with http:// or https://.';
          }
        }
      }
      if (requirementType === 'technical' && selectedServices.length === 0) {
        return 'Please select at least one technical service.';
      }
      if (
        requirementType === 'other' &&
        (otherSubject.trim().length < 2 || otherDescription.trim().length < 5)
      ) {
        return 'Please provide a requirement subject (at least 2 characters) and description (at least 5 characters).';
      }
    }

    if (targetStep === 3) {
      if (!fullName.trim() || !email.trim() || !mobile.trim()) {
        return 'Please complete your full name, email address and mobile number.';
      }
      if (fullName.trim().length < 2) {
        return 'Full name must be at least 2 characters.';
      }
      if (mobile.trim().length < 5) {
        return 'Please enter a valid mobile number (at least 5 characters).';
      }
      if (customerType === 'Business' && !companyName.trim()) {
        return 'Company name is required for Business enquiries.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return 'Please enter a valid email address.';
      }
      if (!consent) {
        return 'Please accept the Privacy Policy consent to continue.';
      }
    }
    return null;
  };

  const goNext = () => {
    const err = validateCurrentStep(step);
    if (err) {
      setStepError(err);
      return;
    }
    setStepError(null);
    setStep((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goPrev = () => {
    setStepError(null);
    setStep((s) => Math.max(1, s - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const buildPayload = () => ({
    requirementType,
    customer: {
      customerType,
      fullName: fullName.trim(),
      companyName: companyName.trim(),
      email: email.trim(),
      dialCode,
      mobile: mobile.trim(),
      country: customerCountry,
      city: customerCity.trim(),
      preferredContactMethod: preferredContact,
      remarks: remarks.trim(),
      privacyConsent: consent,
    },
    minerals:
      requirementType === 'minerals'
        ? {
            entity: mineralEntity,
            lines: mineralLines.map((l) => ({
              ...l,
              quantity: Number(l.quantity),
              productName:
                l.productSlug === 'other-minerals'
                  ? l.customProductName.trim()
                  : PRODUCTS.find((p) => p.slug === l.productSlug)?.name || l.productSlug,
            })),
            shipping: {
              destinationCountry,
              destinationCity,
              destinationPort,
              preferredOrigin,
              preferredFreight,
              preferredIncoterm,
              namedPlace,
            },
          }
        : undefined,
    china:
      requirementType === 'china'
        ? {
            category: chinaCategory,
            lines: chinaLines,
            delivery: {
              destinationCountry,
              destinationCity,
              preferredFreight: chinaFreight,
              requiredDate: chinaDate,
              purchaseFrequency: chinaFrequency,
              additionalRequirements: chinaNotes,
            },
          }
        : undefined,
    technical:
      requirementType === 'technical'
        ? {
            entity: 'technical-services',
            services: selectedServices.map((slug) => ({
              slug,
              name: TECHNICAL_SERVICES.find((s) => s.slug === slug)?.name || slug,
              scopeDetails: serviceScopes[slug] || 'I am not sure',
            })),
            property: { propertyType, emirate, community },
            workType,
            scheduling: {
              preferredDate,
              timeSlot,
              siteVisit,
              materialSupply,
              urgency,
            },
          }
        : undefined,
    other:
      requirementType === 'other'
        ? {
            category: otherCategory,
            preferredEntity: otherEntity,
            subject: otherSubject.trim(),
            description: otherDescription.trim(),
            estimatedScale: otherScale.trim(),
            location: otherLocation.trim(),
            expectedTimeline: otherTimeline.trim(),
          }
        : undefined,
    website,
    formStartedAt: startedAtRef.current,
  });

  const handleSubmit = async () => {
    const err2 = validateCurrentStep(2);
    const err3 = validateCurrentStep(3);
    if (err2 || err3) {
      setStepError(err2 || err3);
      return;
    }
    setStepError(null);
    setSubmitting(true);
    const response = await submitQuotation(
      buildPayload(),
      files,
      idempotencyKeyRef.current
    );
    setSubmitting(false);
    setResult(response);
  };

  const resetWizard = () => {
    setResult(null);
    setStep(1);
    setMineralLines([createMineralLine('sulphur')]);
    setChinaLines([createChinaLine()]);
    setSelectedServices([]);
    setServiceScopes({});
    setFullName('');
    setCompanyName('');
    setEmail('');
    setMobile('');
    setRemarks('');
    setConsent(false);
    setFiles([]);
    setStepError(null);
    startedAtRef.current = Date.now();
    idempotencyKeyRef.current = generateIdempotencyKey();
  };

  const selectedTypeMeta =
    REQUIREMENT_TYPES.find((r) => r.id === requirementType) ?? REQUIREMENT_TYPES[0];

  const filteredTechServices = TECHNICAL_SERVICES.filter((s) =>
    s.name.toLowerCase().includes(serviceSearch.trim().toLowerCase())
  );

  const resolvedEntityLabel =
    requirementType === 'technical'
      ? 'Terra Axis Technical Services (UAE)'
      : requirementType === 'minerals'
      ? MINERAL_ENTITY_CHOICES.find((c) => c.id === mineralEntity)?.label || mineralEntity
      : requirementType === 'china'
      ? 'Terra Axis Global Resources (UAE)'
      : PREFERRED_ENTITIES_ALL.find((e) => e.id === otherEntity)?.label ||
        'Terra Axis Group';

  const summaryItems = (
    <div className="space-y-3 text-xs text-[#465359]">
      <div>
        <span className="font-semibold text-[#172227]">Requirement:</span>{' '}
        {selectedTypeMeta.title}
      </div>
      <div>
        <span className="font-semibold text-[#172227]">Entity:</span>{' '}
        {resolvedEntityLabel}
      </div>
      {requirementType === 'minerals' && (
        <>
          <div>
            <span className="font-semibold text-[#172227]">Lines:</span>{' '}
            {mineralLines
              .map((l) => {
                const name =
                  l.productSlug === 'other-minerals'
                    ? l.customProductName || 'Other Minerals'
                    : PRODUCTS.find((p) => p.slug === l.productSlug)?.name || l.productSlug;
                return `${name} (${l.quantity} ${l.unit})`;
              })
              .join(', ')}
          </div>
          <div>
            <span className="font-semibold text-[#172227]">Commercial Term:</span>{' '}
            {preferredIncoterm}
          </div>
        </>
      )}
      {requirementType === 'china' && (
        <div>
          <span className="font-semibold text-[#172227]">Category:</span> {chinaCategory} (
          {chinaLines.length} item{chinaLines.length > 1 ? 's' : ''})
        </div>
      )}
      {requirementType === 'technical' && (
        <div>
          <span className="font-semibold text-[#172227]">Services:</span>{' '}
          {selectedServices.length > 0
            ? selectedServices
                .map((sl) => TECHNICAL_SERVICES.find((t) => t.slug === sl)?.shortName || sl)
                .join(', ')
            : 'None selected yet'}
        </div>
      )}
      {files.length > 0 && (
        <div>
          <span className="font-semibold text-[#172227]">Attachments:</span> {files.length} file
          {files.length > 1 ? 's' : ''}
        </div>
      )}
    </div>
  );

  // Print-only summary header
  const submissionDateLabel = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <>
      {!embedded && (
        <>
          <SeoHead
            title="Request for Quote | Terra Axis Group"
            description="Submit a structured quotation enquiry for mineral trading, commodity supply, sourcing on demand or UAE technical services."
          />

          <div className="no-print">
            <PageHeader
              kicker="Structured Quotation Platform"
              title="Request for Quote"
              description="Select your requirement type, specify quantities or technical scope and submit directly to our UAE or Oman desk. All specifications, schedules and terms remain subject to commercial confirmation."
              breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Request for Quote' }]}
            />
          </div>
        </>
      )}

      {/* Confirmation Screen (Only shown on genuine ok:true with server reference) */}
      {result?.ok === true ? (
        <section className={embedded ? 'bg-white py-8 sm:py-10' : 'bg-white py-14 sm:py-16'}>
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="print-only mb-8 border-b border-[#E1E6E8] pb-6">
              <BrandLogo heightClass="h-12" alt="Terra Axis Group" />
              <p className="mt-3 text-sm text-[#465359]">
                Enquiry Summary · {submissionDateLabel}
              </p>
            </div>

            <div className="rounded-lg border border-[#004E54]/30 bg-[#EAF2F2] p-7 sm:p-10">
              <CheckCircle2 className="h-10 w-10 text-[#004E54]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl font-bold text-[#172227]">
                Quotation Request Received
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#33454A]">
                Thank you for contacting Terra Axis Group. Your quotation request has been received successfully. Our team will review your requirements and contact you using your preferred communication method.
              </p>
              <div className="mt-5 inline-block rounded-md border border-[#D5E2E2] bg-white px-4 py-2.5">
                <span className="text-xs text-[#465359]">Reference Number</span>
                <p className="font-display text-lg font-bold tabular-nums text-[#004E54]">
                  {result.reference}
                </p>
              </div>
              {result.ackSent === false && (
                <p className="mt-4 rounded-md bg-[#FBF6E3] px-3.5 py-2.5 text-xs text-[#7D5808]">
                  Confirmation email could not be sent right now. Please retain your reference number above for future correspondence.
                </p>
              )}

              <div className="mt-6 border-t border-[#D5E2E2] pt-5">{summaryItems}</div>

              <div className="no-print mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-[#004E54] bg-white px-4 py-2 text-xs font-semibold text-[#004E54] hover:bg-[#FAFBFB]"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Print Enquiry Summary</span>
                </button>
                {embedded && onClose ? (
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#004E54] px-5 py-2 text-xs font-semibold text-white hover:bg-[#003539]"
                  >
                    Close
                  </button>
                ) : (
                  <Link
                    to="/"
                    className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-[#004E54] px-5 py-2 text-xs font-semibold text-white hover:bg-[#003539]"
                  >
                    Return to Home
                  </Link>
                )}
                <button
                  type="button"
                  onClick={resetWizard}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-[#C8CFD3] bg-white px-4 py-2 text-xs font-semibold text-[#172227] hover:border-[#004E54]"
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className={embedded ? 'no-print bg-[#F6F8F7] py-6 sm:py-7' : 'no-print bg-[#F6F8F7] py-10 sm:py-14'}>
          <div className={embedded ? 'mx-auto max-w-5xl px-4 sm:px-6' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'}>
            {/* Step Progress Indicator */}
            <ol className="mb-8 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {STEP_LABELS.map((label, idx) => {
                const num = idx + 1;
                const active = step === num;
                const completed = step > num;
                return (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => {
                        if (num < step) {
                          setStepError(null);
                          setStep(num);
                        }
                      }}
                      disabled={num > step}
                      className={`flex w-full items-center gap-2.5 rounded-md border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#004E54] bg-[#004E54] text-white'
                          : completed
                          ? 'border-[#004E54]/30 bg-[#EAF2F2] text-[#004E54]'
                          : 'border-[#E1E6E8] bg-white text-[#6A767C]'
                      }`}
                    >
                      <span className="tabular-nums">0{num}</span>
                      <span className="truncate">{label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Collapsible Mobile Summary */}
            <div className="mb-6 rounded-lg border border-[#E1E6E8] bg-white lg:hidden">
              <button
                type="button"
                onClick={() => setSummaryOpenMobile((o) => !o)}
                aria-expanded={summaryOpenMobile}
                className="flex w-full items-center justify-between px-4 py-3 text-sm font-bold text-[#172227]"
              >
                <span>Live Requirement Summary</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    summaryOpenMobile ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {summaryOpenMobile && (
                <div className="border-t border-[#E1E6E8] px-4 py-3.5">{summaryItems}</div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
              {/* Wizard Main Panel */}
              <div className="rounded-lg border border-[#E1E6E8] bg-white p-6 sm:p-8 lg:col-span-8">
                {stepError && (
                  <div
                    role="alert"
                    className="mb-6 flex items-start gap-2.5 rounded-md border border-[#F04438]/40 bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{stepError}</span>
                  </div>
                )}

                {result?.ok === false && (
                  <div
                    role="alert"
                    className="mb-6 rounded-md border border-[#F04438]/40 bg-[#FEF3F2] p-4 text-sm text-[#B42318]"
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
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-md bg-[#B42318] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#912018]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Retry Submission</span>
                    </button>
                  </div>
                )}

                {/* STEP 1 — Requirement Type */}
                {step === 1 && (
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#172227]">
                      Select Your Requirement Type
                    </h2>
                    <p className="mt-1 text-sm text-[#465359]">
                      Choose the area that best fits your enquiry. You can change this at any time.
                    </p>
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {REQUIREMENT_TYPES.map((rt) => {
                        const selected = requirementType === rt.id;
                        return (
                          <button
                            key={rt.id}
                            type="button"
                            onClick={() => setRequirementType(rt.id)}
                            aria-pressed={selected}
                            className={`flex flex-col items-start rounded-lg border p-5 text-left transition-colors ${
                              selected
                                ? 'border-[#004E54] bg-[#EAF2F2] ring-1 ring-[#004E54]'
                                : 'border-[#E1E6E8] bg-white hover:border-[#004E54]/40'
                            }`}
                          >
                            <div className="flex w-full items-center justify-between gap-2">
                              <span className="font-display text-base font-bold text-[#172227]">
                                {rt.title}
                              </span>
                              {selected && (
                                <Check className="h-4 w-4 shrink-0 text-[#004E54]" aria-hidden="true" />
                              )}
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-[#465359]">
                              {rt.description}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* STEP 2 — Scenario Details */}
                {step === 2 && requirementType === 'minerals' && (
                  <div className="space-y-7">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#172227]">
                        Minerals &amp; Commodity Trading Details
                      </h2>
                      <p className="mt-1 text-xs text-[#465359]">
                        All selections below are customer preferences only and remain subject to commercial confirmation.
                      </p>
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-[#172227]">Business entity</p>
                      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        {MINERAL_ENTITY_CHOICES.map((choice) => (
                          <button
                            key={choice.id}
                            type="button"
                            onClick={() => setMineralEntity(choice.id)}
                            className={`rounded-md border px-3.5 py-2.5 text-left text-xs font-semibold ${
                              mineralEntity === choice.id
                                ? 'border-[#004E54] bg-[#EAF2F2] text-[#004E54]'
                                : 'border-[#E1E6E8] bg-white text-[#465359] hover:border-[#004E54]/40'
                            }`}
                          >
                            {choice.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Repeatable Product Lines */}
                    <div className="space-y-5">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-base font-bold text-[#172227]">
                          Commodity Lines
                        </h3>
                        <button
                          type="button"
                          onClick={() =>
                            setMineralLines((prev) => [...prev, createMineralLine('chrome-ore')])
                          }
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#004E54] px-3 py-1.5 text-xs font-semibold text-[#004E54] hover:bg-[#EAF2F2]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add Product</span>
                        </button>
                      </div>

                      {mineralLines.map((line, idx) => {
                        const pkgOptions = getPackagingOptionsForProduct(line.productSlug);
                        return (
                          <div
                            key={idx}
                            className="rounded-lg border border-[#E1E6E8] bg-[#FAFBFB] p-5 space-y-4"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#004E54]">
                                Product Line {idx + 1}
                              </span>
                              {mineralLines.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setMineralLines((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                  className="inline-flex items-center gap-1 text-xs font-medium text-[#B42318] hover:underline"
                                >
                                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  Remove
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Commodity
                                </label>
                                <select
                                  value={line.productSlug}
                                  onChange={(e) => {
                                    const slug = e.target.value;
                                    const allowedPkg = getPackagingOptionsForProduct(slug);
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? {
                                              ...item,
                                              productSlug: slug,
                                              packaging: allowedPkg.includes(item.packaging)
                                                ? item.packaging
                                                : allowedPkg[0],
                                            }
                                          : item
                                      )
                                    );
                                  }}
                                  className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                                >
                                  {PRODUCTS.map((p) => (
                                    <option key={p.slug} value={p.slug}>
                                      {p.name}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Packaging preference
                                </label>
                                <select
                                  value={line.packaging}
                                  onChange={(e) =>
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx ? { ...item, packaging: e.target.value } : item
                                      )
                                    )
                                  }
                                  className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                                >
                                  {pkgOptions.map((pkg) => (
                                    <option key={pkg} value={pkg}>
                                      {pkg}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {line.productSlug === 'other-minerals' && (
                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Specify mineral / commodity name *
                                </label>
                                <input
                                  type="text"
                                  value={line.customProductName}
                                  onChange={(e) =>
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? { ...item, customProductName: e.target.value }
                                          : item
                                      )
                                    )
                                  }
                                  className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                                />
                              </div>
                            )}

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Quantity *
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  step="any"
                                  value={line.quantity}
                                  onChange={(e) =>
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx ? { ...item, quantity: e.target.value } : item
                                      )
                                    )
                                  }
                                  className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm tabular-nums"
                                />
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Unit
                                </label>
                                <select
                                  value={line.unit}
                                  onChange={(e) =>
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx ? { ...item, unit: e.target.value } : item
                                      )
                                    )
                                  }
                                  className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                                >
                                  {QUANTITY_UNITS.map((u) => (
                                    <option key={u} value={u}>
                                      {u}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Grade preference
                                </label>
                                <select
                                  value={line.grade}
                                  onChange={(e) =>
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx ? { ...item, grade: e.target.value } : item
                                      )
                                    )
                                  }
                                  className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                                >
                                  {GRADE_OPTIONS.map((g) => (
                                    <option key={g} value={g}>
                                      {g}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {(line.grade === 'Customer-Specified Grade' ||
                              line.grade === 'Other') && (
                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Grade specification notes
                                </label>
                                <input
                                  type="text"
                                  value={line.gradeNotes}
                                  onChange={(e) =>
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx ? { ...item, gradeNotes: e.target.value } : item
                                      )
                                    )
                                  }
                                  className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                                />
                              </div>
                            )}

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Purchase frequency
                                </label>
                                <select
                                  value={line.purchaseFrequency}
                                  onChange={(e) =>
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? { ...item, purchaseFrequency: e.target.value }
                                          : item
                                      )
                                    )
                                  }
                                  className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                                >
                                  {PURCHASE_FREQUENCIES.map((f) => (
                                    <option key={f} value={f}>
                                      {f}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Required delivery
                                </label>
                                <select
                                  value={line.deliveryTimeline}
                                  onChange={(e) =>
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx
                                          ? { ...item, deliveryTimeline: e.target.value }
                                          : item
                                      )
                                    )
                                  }
                                  className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                                >
                                  {DELIVERY_TIMELINES.map((d) => (
                                    <option key={d} value={d}>
                                      {d}
                                    </option>
                                  ))}
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Certificates
                                </label>
                                <select
                                  value={line.certificates}
                                  onChange={(e) =>
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx ? { ...item, certificates: e.target.value } : item
                                      )
                                    )
                                  }
                                  className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                                >
                                  {CERTIFICATE_PREFERENCES.map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                            {line.deliveryTimeline === 'Select Date' && (
                              <div>
                                <label className="block text-xs font-semibold text-[#172227]">
                                  Preferred delivery date
                                </label>
                                <input
                                  type="date"
                                  value={line.deliveryDate}
                                  onChange={(e) =>
                                    setMineralLines((prev) =>
                                      prev.map((item, i) =>
                                        i === idx ? { ...item, deliveryDate: e.target.value } : item
                                      )
                                    )
                                  }
                                  className="mt-1 rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                                />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Shipping & Incoterms with conditional FOB/CFR/CIF rule */}
                    <div className="border-t border-[#E1E6E8] pt-6 space-y-4">
                      <h3 className="font-display text-base font-bold text-[#172227]">
                        Shipping &amp; Commercial Preferences
                      </h3>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="rfq-dest-country" className="block text-xs font-semibold text-[#172227]">
                            Destination country
                          </label>
                          <select
                            id="rfq-dest-country"
                            value={destinationCountry}
                            onChange={(e) => setDestinationCountry(e.target.value)}
                            className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                          >
                            {COUNTRY_OPTIONS.map((c) => (
                              <option key={c.code} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="rfq-dest-city" className="block text-xs font-semibold text-[#172227]">
                            Destination city / port
                          </label>
                          <input
                            id="rfq-dest-city"
                            type="text"
                            value={destinationCity}
                            onChange={(e) => setDestinationCity(e.target.value)}
                            className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <div>
                          <label htmlFor="rfq-origin" className="block text-xs font-semibold text-[#172227]">
                            Preferred country of origin
                          </label>
                          <select
                            id="rfq-origin"
                            value={preferredOrigin}
                            onChange={(e) => setPreferredOrigin(e.target.value)}
                            className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                          >
                            <option value="Supplier Recommendation">Supplier Recommendation</option>
                            {COUNTRY_OPTIONS.map((c) => (
                              <option key={`orig-${c.code}`} value={c.name}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="rfq-freight" className="block text-xs font-semibold text-[#172227]">
                            Preferred freight mode
                          </label>
                          <select
                            id="rfq-freight"
                            value={preferredFreight}
                            onChange={(e) => setPreferredFreight(e.target.value)}
                            className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                          >
                            {FREIGHT_MODES.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor="rfq-incoterm" className="block text-xs font-semibold text-[#172227]">
                            Preferred commercial term
                          </label>
                          <select
                            id="rfq-incoterm"
                            value={preferredIncoterm}
                            onChange={(e) => setPreferredIncoterm(e.target.value)}
                            className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                          >
                            {validIncoterms.map((term) => (
                              <option key={term} value={term}>
                                {term}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="rfq-port" className="block text-xs font-semibold text-[#172227]">
                            Destination port (if sea freight)
                          </label>
                          <input
                            id="rfq-port"
                            type="text"
                            value={destinationPort}
                            onChange={(e) => setDestinationPort(e.target.value)}
                            className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        <div>
                          <label htmlFor="rfq-named-place" className="block text-xs font-semibold text-[#172227]">
                            Named place or port
                          </label>
                          <input
                            id="rfq-named-place"
                            type="text"
                            value={namedPlace}
                            onChange={(e) => setNamedPlace(e.target.value)}
                            className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && requirementType === 'china' && (
                  <div className="space-y-6">
                    <h2 className="font-display text-xl font-bold text-[#172227]">
                      Sourcing on Demand
                    </h2>
                    <div>
                      <p className="text-sm font-semibold text-[#172227]">Category</p>
                      <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {CHINA_CATEGORIES.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setChinaCategory(cat)}
                            className={`rounded-md border px-3 py-2 text-left text-xs font-medium ${
                              chinaCategory === cat
                                ? 'border-[#004E54] bg-[#EAF2F2] text-[#004E54]'
                                : 'border-[#E1E6E8] bg-white text-[#465359]'
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display text-base font-bold text-[#172227]">
                          Product Lines
                        </h3>
                        <button
                          type="button"
                          onClick={() => setChinaLines((prev) => [...prev, createChinaLine()])}
                          className="inline-flex items-center gap-1 rounded-md border border-[#004E54] px-3 py-1.5 text-xs font-semibold text-[#004E54]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add Item</span>
                        </button>
                      </div>
                      {chinaLines.map((line, idx) => (
                        <div key={idx} className="rounded-lg border border-[#E1E6E8] bg-[#FAFBFB] p-4 space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-[#004E54]">Item {idx + 1}</span>
                            {chinaLines.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setChinaLines((p) => p.filter((_, i) => i !== idx))}
                                className="text-xs text-[#B42318] hover:underline"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <input
                              type="text"
                              placeholder="Product name *"
                              value={line.productName}
                              onChange={(e) =>
                                setChinaLines((p) =>
                                  p.map((it, i) => (i === idx ? { ...it, productName: e.target.value } : it))
                                )
                              }
                              className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm sm:col-span-2"
                            />
                            <div className="flex gap-2">
                              <input
                                type="number"
                                min="1"
                                value={line.quantity}
                                onChange={(e) =>
                                  setChinaLines((p) =>
                                    p.map((it, i) => (i === idx ? { ...it, quantity: e.target.value } : it))
                                  )
                                }
                                className="w-20 rounded-md border border-[#C8CFD3] bg-white px-2.5 py-2 text-sm tabular-nums"
                              />
                              <select
                                value={line.unit}
                                onChange={(e) =>
                                  setChinaLines((p) =>
                                    p.map((it, i) => (i === idx ? { ...it, unit: e.target.value } : it))
                                  )
                                }
                                className="flex-1 min-w-0 rounded-md border border-[#C8CFD3] bg-white px-2 py-2 text-sm"
                              >
                                {CHINA_UNITS.map((u) => (
                                  <option key={u} value={u}>{u}</option>
                                ))}
                              </select>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                            <input
                              type="text"
                              placeholder="Preferred brand (optional)"
                              value={line.preferredBrand}
                              onChange={(e) =>
                                setChinaLines((p) =>
                                  p.map((it, i) => (i === idx ? { ...it, preferredBrand: e.target.value } : it))
                                )
                              }
                              className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                            />
                            <select
                              value={line.customisation}
                              onChange={(e) =>
                                setChinaLines((p) =>
                                  p.map((it, i) => (i === idx ? { ...it, customisation: e.target.value } : it))
                                )
                              }
                              className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                            >
                              {YES_NO_UNSURE.map((o) => (
                                <option key={o} value={o}>Customisation: {o}</option>
                              ))}
                            </select>
                            <select
                              value={line.sampleRequired}
                              onChange={(e) =>
                                setChinaLines((p) =>
                                  p.map((it, i) => (i === idx ? { ...it, sampleRequired: e.target.value } : it))
                                )
                              }
                              className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                            >
                              {YES_NO_DISCUSS.map((o) => (
                                <option key={o} value={o}>Sample: {o}</option>
                              ))}
                            </select>
                          </div>
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Target budget (optional)"
                                value={line.targetBudget}
                                onChange={(e) =>
                                  setChinaLines((p) =>
                                    p.map((it, i) => (i === idx ? { ...it, targetBudget: e.target.value } : it))
                                  )
                                }
                                className="flex-1 min-w-0 rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                              />
                              <select
                                value={line.currency}
                                onChange={(e) =>
                                  setChinaLines((p) =>
                                    p.map((it, i) => (i === idx ? { ...it, currency: e.target.value } : it))
                                  )
                                }
                                className="w-24 rounded-md border border-[#C8CFD3] bg-white px-2 py-2 text-sm"
                              >
                                {BUDGET_CURRENCIES.map((cur) => (
                                  <option key={cur} value={cur}>{cur}</option>
                                ))}
                              </select>
                            </div>
                            <input
                              type="url"
                              placeholder="Reference URL (https://...)"
                              value={line.referenceUrl}
                              onChange={(e) =>
                                setChinaLines((p) =>
                                  p.map((it, i) => (i === idx ? { ...it, referenceUrl: e.target.value } : it))
                                )
                              }
                              className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-[#E1E6E8] pt-5">
                      <select
                        aria-label="Destination country"
                        value={destinationCountry}
                        onChange={(e) => setDestinationCountry(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                      >
                        {COUNTRY_OPTIONS.map((c) => (
                          <option key={c.code} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Destination city"
                        value={destinationCity}
                        onChange={(e) => setDestinationCity(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                      />
                      <select
                        aria-label="Preferred shipping method"
                        value={chinaFreight}
                        onChange={(e) => setChinaFreight(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                      >
                        {FREIGHT_MODES.map((m) => (
                          <option key={m} value={m}>Freight: {m}</option>
                        ))}
                      </select>
                      <select
                        aria-label="Purchase frequency"
                        value={chinaFrequency}
                        onChange={(e) => setChinaFrequency(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                      >
                        {PURCHASE_FREQUENCIES.map((f) => (
                          <option key={f} value={f}>{f}</option>
                        ))}
                      </select>
                      <input
                        type="date"
                        value={chinaDate}
                        onChange={(e) => setChinaDate(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Additional delivery notes"
                        value={chinaNotes}
                        onChange={(e) => setChinaNotes(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}

                {step === 2 && requirementType === 'technical' && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#172227]">
                        Technical Services Scope (UAE)
                      </h2>
                      <p className="mt-1 text-xs text-[#465359]">
                        Routed directly to Terra Axis Technical Services. Schedules are subject to availability and confirmation.
                      </p>
                    </div>

                    <div>
                      <label htmlFor="svc-search" className="block text-sm font-semibold text-[#172227]">
                        Select required services *
                      </label>
                      <input
                        id="svc-search"
                        type="search"
                        placeholder="Filter services…"
                        value={serviceSearch}
                        onChange={(e) => setServiceSearch(e.target.value)}
                        className="mt-2 w-full rounded-md border border-[#C8CFD3] px-3.5 py-2 text-sm"
                      />
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 max-h-60 overflow-y-auto rounded-md border border-[#E1E6E8] p-2">
                        {filteredTechServices.map((svc) => {
                          const checked = selectedServices.includes(svc.slug);
                          return (
                            <label
                              key={svc.slug}
                              className={`flex cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium ${
                                checked
                                  ? 'bg-[#EAF2F2] text-[#004E54]'
                                  : 'text-[#465359] hover:bg-[#F6F8F7]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() =>
                                  setSelectedServices((prev) =>
                                    prev.includes(svc.slug)
                                      ? prev.filter((x) => x !== svc.slug)
                                      : [...prev, svc.slug]
                                  )
                                }
                                className="accent-[#004E54]"
                              />
                              <span>{svc.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {selectedServices.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="font-display text-sm font-bold text-[#172227]">
                          Service-Specific Notes (optional — leave blank if unsure)
                        </h3>
                        {selectedServices.map((slug) => {
                          const svc = TECHNICAL_SERVICES.find((t) => t.slug === slug);
                          return (
                            <div key={slug} className="rounded-md border border-[#E1E6E8] bg-[#FAFBFB] p-3.5">
                              <label className="block text-xs font-semibold text-[#172227]">
                                {svc?.name || slug} — quantity / area / details
                              </label>
                              <input
                                type="text"
                                placeholder="e.g., approximate units, area range, or 'I am not sure'"
                                value={serviceScopes[slug] || ''}
                                onChange={(e) =>
                                  setServiceScopes((prev) => ({
                                    ...prev,
                                    [slug]: e.target.value,
                                  }))
                                }
                                className="mt-1.5 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                              />
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-[#E1E6E8] pt-5">
                      <div>
                        <label className="block text-xs font-semibold text-[#172227]">Property type</label>
                        <select
                          value={propertyType}
                          onChange={(e) => setPropertyType(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                        >
                          {PROPERTY_TYPES.map((pt) => (
                            <option key={pt} value={pt}>{pt}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#172227]">Emirate</label>
                        <select
                          value={emirate}
                          onChange={(e) => setEmirate(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                        >
                          {UAE_EMIRATES.map((em) => (
                            <option key={em} value={em}>{em}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#172227]">Type of work</label>
                        <select
                          value={workType}
                          onChange={(e) => setWorkType(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                        >
                          {WORK_TYPES.map((w) => (
                            <option key={w} value={w}>{w}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <input
                      type="text"
                      placeholder="Community, building or area"
                      value={community}
                      onChange={(e) => setCommunity(e.target.value)}
                      className="w-full rounded-md border border-[#C8CFD3] bg-white px-3.5 py-2 text-sm"
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#172227]">Preferred date</label>
                        <input
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#172227]">Time slot</label>
                        <select
                          value={timeSlot}
                          onChange={(e) => setTimeSlot(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                        >
                          {TIME_SLOTS.map((ts) => (
                            <option key={ts} value={ts}>{ts}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#172227]">Site visit required?</label>
                        <select
                          value={siteVisit}
                          onChange={(e) => setSiteVisit(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                        >
                          {YES_NO_UNSURE.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#172227]">Material supply</label>
                        <select
                          value={materialSupply}
                          onChange={(e) => setMaterialSupply(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                        >
                          {MATERIAL_SUPPLY_OPTIONS.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#172227]">Urgency</label>
                        <select
                          value={urgency}
                          onChange={(e) => setUrgency(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                        >
                          {URGENCY_OPTIONS.map((o) => (
                            <option key={o} value={o}>{o}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {step === 2 && requirementType === 'other' && (
                  <div className="space-y-5">
                    <h2 className="font-display text-xl font-bold text-[#172227]">
                      Other Business Requirements
                    </h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-[#172227]">Enquiry category</label>
                        <select
                          value={otherCategory}
                          onChange={(e) => setOtherCategory(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                        >
                          {OTHER_ENQUIRY_CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#172227]">Preferred entity</label>
                        <select
                          value={otherEntity}
                          onChange={(e) => setOtherEntity(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] bg-white px-3 py-2 text-sm"
                        >
                          {PREFERRED_ENTITIES_ALL.map((ent) => (
                            <option key={ent.id} value={ent.id}>{ent.label}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <input
                      type="text"
                      placeholder="Requirement subject *"
                      value={otherSubject}
                      onChange={(e) => setOtherSubject(e.target.value)}
                      className="w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm"
                    />
                    <textarea
                      rows={5}
                      placeholder="Describe your requirement *"
                      value={otherDescription}
                      onChange={(e) => setOtherDescription(e.target.value)}
                      className="w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm"
                    />
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <input
                        type="text"
                        placeholder="Estimated quantity / scale"
                        value={otherScale}
                        onChange={(e) => setOtherScale(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Location"
                        value={otherLocation}
                        onChange={(e) => setOtherLocation(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] px-3 py-2 text-sm"
                      />
                      <input
                        type="text"
                        placeholder="Expected timeline"
                        value={otherTimeline}
                        onChange={(e) => setOtherTimeline(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* STEP 3 — Customer Details */}
                {step === 3 && (
                  <div className="space-y-5">
                    <h2 className="font-display text-xl font-bold text-[#172227]">
                      Your Contact Details
                    </h2>

                    {/* Honeypot */}
                    <div className="hidden" aria-hidden="true">
                      <label htmlFor="rfq-website">Leave blank</label>
                      <input
                        id="rfq-website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    <div className="inline-flex rounded-md border border-[#E1E6E8] bg-[#F6F8F7] p-1">
                      {(['Business', 'Individual'] as const).map((ct) => (
                        <button
                          key={ct}
                          type="button"
                          onClick={() => setCustomerType(ct)}
                          className={`rounded-md px-4 py-1.5 text-xs font-semibold ${
                            customerType === ct
                              ? 'bg-[#004E54] text-white'
                              : 'text-[#465359]'
                          }`}
                        >
                          {ct}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="rfq-name" className="block text-sm font-semibold text-[#172227]">
                          Full name *
                        </label>
                        <input
                          id="rfq-name"
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="rfq-company" className="block text-sm font-semibold text-[#172227]">
                          Company name {customerType === 'Business' ? '*' : '(optional)'}
                        </label>
                        <input
                          id="rfq-company"
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="rfq-email" className="block text-sm font-semibold text-[#172227]">
                          Email address *
                        </label>
                        <input
                          id="rfq-email"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="mt-1 w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label htmlFor="rfq-mobile" className="block text-sm font-semibold text-[#172227]">
                          Mobile / WhatsApp number *
                        </label>
                        <div className="mt-1 flex gap-2">
                          <select
                            aria-label="Country dial code"
                            value={dialCode}
                            onChange={(e) => setDialCode(e.target.value)}
                            className="w-28 rounded-md border border-[#C8CFD3] bg-white px-2.5 py-2.5 text-sm"
                          >
                            {COUNTRY_OPTIONS.map((c) => (
                              <option key={`${c.code}-${c.dialCode}`} value={c.dialCode}>
                                {c.code} {c.dialCode}
                              </option>
                            ))}
                          </select>
                          <input
                            id="rfq-mobile"
                            type="tel"
                            required
                            value={mobile}
                            onChange={(e) => setMobile(e.target.value)}
                            className="flex-1 min-w-0 rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                      <select
                        aria-label="Country"
                        value={customerCountry}
                        onChange={(e) => setCustomerCountry(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2.5 text-sm"
                      >
                        {COUNTRY_OPTIONS.map((c) => (
                          <option key={`cc-${c.code}`} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="City"
                        value={customerCity}
                        onChange={(e) => setCustomerCity(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm"
                      />
                      <select
                        aria-label="Preferred contact method"
                        value={preferredContact}
                        onChange={(e) => setPreferredContact(e.target.value)}
                        className="rounded-md border border-[#C8CFD3] bg-white px-3 py-2.5 text-sm"
                      >
                        {CONTACT_METHODS.map((cm) => (
                          <option key={cm} value={cm}>Prefer: {cm}</option>
                        ))}
                      </select>
                    </div>

                    <textarea
                      rows={3}
                      placeholder="Additional remarks (optional)"
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      className="w-full rounded-md border border-[#C8CFD3] px-3.5 py-2.5 text-sm"
                    />

                    <FileUploadField
                      id="rfq-files"
                      label="Specifications, photos or supporting documents"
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
                        I consent to Terra Axis Group processing this quotation request in accordance with the{' '}
                        <Link to="/privacy-policy" className="font-semibold text-[#004E54] underline">
                          Privacy Policy
                        </Link>
                        . *
                      </span>
                    </label>
                  </div>
                )}

                {/* STEP 4 — Editable Review */}
                {step === 4 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#172227]">
                        Review Your Quotation Request
                      </h2>
                      <p className="mt-1 text-sm text-[#465359]">
                        Confirm your details below or jump back to edit any section before submitting.
                      </p>
                    </div>

                    <div className="divide-y divide-[#E1E6E8] rounded-lg border border-[#E1E6E8] bg-[#FAFBFB]">
                      <div className="flex items-start justify-between gap-4 p-4">
                        <div>
                          <p className="text-xs font-semibold text-[#946809]">Requirement &amp; Entity</p>
                          <p className="mt-1 text-sm font-bold text-[#172227]">
                            {selectedTypeMeta.title}
                          </p>
                          <p className="text-xs text-[#465359]">{resolvedEntityLabel}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="text-xs font-semibold text-[#004E54] hover:underline"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="flex items-start justify-between gap-4 p-4">
                        <div className="space-y-1 text-xs text-[#465359]">
                          <p className="font-semibold text-[#946809]">Scope &amp; Preferences</p>
                          {summaryItems}
                        </div>
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="text-xs font-semibold text-[#004E54] hover:underline"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="flex items-start justify-between gap-4 p-4">
                        <div className="space-y-0.5 text-xs text-[#465359]">
                          <p className="font-semibold text-[#946809]">Contact Information</p>
                          <p className="font-bold text-[#172227]">
                            {fullName} {companyName ? `— ${companyName}` : ''}
                          </p>
                          <p>
                            {email} · {dialCode} {mobile}
                          </p>
                          <p>
                            {customerCity ? `${customerCity}, ` : ''}
                            {customerCountry} · Preferred: {preferredContact}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="text-xs font-semibold text-[#004E54] hover:underline"
                        >
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Navigation Controls */}
                <div className="mt-8 flex items-center justify-between border-t border-[#E1E6E8] pt-6">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={goPrev}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#C8CFD3] px-5 py-2 text-sm font-semibold text-[#172227] hover:border-[#004E54]"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Previous</span>
                    </button>
                  ) : (
                    <span />
                  )}

                  {step < 4 ? (
                    <button
                      type="button"
                      onClick={goNext}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#004E54] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#003539]"
                    >
                      <span>Next Step</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-md bg-[#004E54] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#003539] disabled:opacity-60"
                    >
                      <span>
                        {submitting ? 'Submitting Request…' : 'Submit Quotation Request'}
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              {/* Sticky Desktop Summary Sidebar */}
              <aside className={`hidden rounded-lg border border-[#D5E2E2] bg-[#EAF2F2] p-6 lg:sticky ${embedded ? 'lg:top-6' : 'lg:top-28'} lg:col-span-4 lg:block`}>
                <h2 className="font-display text-base font-bold text-[#004E54]">
                  Live Requirement Summary
                </h2>
                <div className="gold-rule my-3" aria-hidden="true" />
                {summaryItems}
                <p className="mt-5 border-t border-[#D5E2E2] pt-4 text-[11px] leading-relaxed text-[#33454A]">
                  All specifications, packaging formats, Incoterms and schedules remain preferences subject to commercial confirmation.
                </p>
              </aside>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
