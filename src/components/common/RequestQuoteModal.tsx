import { lazy, Suspense, useEffect, useRef } from 'react';
import { X } from 'lucide-react';

const RequestQuotePage = lazy(() =>
  import('../../pages/RequestQuotePage').then((m) => ({
    default: m.RequestQuotePage,
  }))
);

interface RequestQuoteModalProps {
  isOpen: boolean;
  modalKey: number;
  initialSearch: string;
  onClose: () => void;
}

export function RequestQuoteModal({
  isOpen,
  modalKey,
  initialSearch,
  onClose,
}: RequestQuoteModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#001E21]/70 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rfq-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-[#D5E2E2] bg-[#F6F8F7] shadow-2xl">
        {/* Top Accent Hairline */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full shrink-0 bg-gradient-to-r from-[#C89211] via-[#E5B842] to-[#004E54]"
        />

        {/* Sticky Modal Header */}
        <div className="no-print flex shrink-0 items-start justify-between gap-4 border-b border-[#E1E6E8] bg-white px-5 py-4 sm:px-7">
          <div>
            <p className="text-xs font-semibold text-[#946809]">
              Structured Quotation Platform
            </p>
            <h2
              id="rfq-modal-title"
              className="mt-0.5 font-display text-xl font-bold text-[#172227] sm:text-2xl"
            >
              Request for Quote
            </h2>
            <p className="mt-1 hidden max-w-[68ch] text-xs text-[#465359] sm:block">
              Select your requirement type, specify quantities or technical scope and submit directly to our UAE or Oman desk.
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close Request for Quote dialog"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E1E6E8] text-[#465359] transition-colors hover:border-[#004E54] hover:bg-[#EAF2F2] hover:text-[#004E54] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#004E54]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <Suspense
            fallback={
              <div
                className="flex min-h-[280px] items-center justify-center px-6 py-12 text-sm text-[#465359]"
                role="status"
                aria-live="polite"
              >
                Loading quotation form…
              </div>
            }
          >
            <RequestQuotePage
              key={modalKey}
              embedded
              initialSearch={initialSearch}
              onClose={onClose}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
