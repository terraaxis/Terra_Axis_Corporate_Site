import { useState } from 'react';

const TRADING_STEPS = [
  {
    title: 'Submit Requirement',
    detail: 'Share commodity or sourcing specifications, quantities, destination and preferred terms.',
  },
  {
    title: 'Requirement Assessment',
    detail: 'Our trading team reviews technical scope, packaging preferences and delivery requirements.',
  },
  {
    title: 'Sourcing and Availability Review',
    detail: 'Supply channels and commercial feasibility are evaluated across relevant markets.',
  },
  {
    title: 'Commercial Quotation',
    detail: 'A structured quotation is prepared covering confirmed terms and documentation options.',
  },
  {
    title: 'Order Confirmation',
    detail: 'Commercial terms and schedules are finalised by both parties.',
  },
  {
    title: 'Order Completion & Handover',
    detail: 'Confirmed orders and documentation are coordinated through to agreed completion.',
  },
];

const TECHNICAL_STEPS = [
  {
    title: 'Submit Service Request',
    detail: 'Select the required MEP, finishing or cleaning services along with property location.',
  },
  {
    title: 'Scope Assessment',
    detail: 'Work type, approximate quantities, access details and material requirements are reviewed.',
  },
  {
    title: 'Site Inspection if Required',
    detail: 'A site visit is scheduled where needed to confirm site measurements and conditions.',
  },
  {
    title: 'Quotation and Approval',
    detail: 'A clear commercial quotation and proposed schedule are shared for customer approval.',
  },
  {
    title: 'Service Execution',
    detail: 'Coordinated installation, maintenance, finishing or cleaning works are carried out.',
  },
  {
    title: 'Completion and Handover',
    detail: 'Completed works are reviewed with the client and formally handed over.',
  },
];

export function HowWeWorkTabs() {
  const [tab, setTab] = useState<'trading' | 'technical'>('trading');
  const steps = tab === 'trading' ? TRADING_STEPS : TECHNICAL_STEPS;

  return (
    <section className="border-b border-[#E1E6E8] bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="gold-rule mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#172227] sm:text-3xl">
              How We Work
            </h2>
            <p className="mt-2 max-w-[58ch] text-base text-[#465359]">
              A transparent, structured workflow from initial enquiry through final delivery or handover.
            </p>
          </div>

          <div
            className="inline-flex rounded-lg border border-[#E1E6E8] bg-[#F6F8F7] p-1"
            role="tablist"
            aria-label="Engagement workflow"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'trading'}
              onClick={() => setTab('trading')}
              className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                tab === 'trading'
                  ? 'bg-[#004E54] text-white'
                  : 'text-[#465359] hover:text-[#004E54]'
              }`}
            >
              Trading and Procurement
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'technical'}
              onClick={() => setTab('technical')}
              className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                tab === 'technical'
                  ? 'bg-[#004E54] text-white'
                  : 'text-[#465359] hover:text-[#004E54]'
              }`}
            >
              Technical Services
            </button>
          </div>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {steps.map((step, idx) => (
            <li
              key={step.title}
              className="border-t-2 border-[#004E54] bg-[#F6F8F7] p-6"
            >
              <span className="font-display text-sm font-bold tabular-nums text-[#946809]">
                Step {String(idx + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-2 font-display text-lg font-bold text-[#172227]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#465359]">{step.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
