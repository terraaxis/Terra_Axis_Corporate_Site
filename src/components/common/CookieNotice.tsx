import { Link } from 'react-router-dom';

interface CookieNoticeProps {
  visible: boolean;
  onAccept: () => void;
}

export function CookieNotice({ visible, onAccept }: CookieNoticeProps) {
  if (!visible) return null;

  return (
    <aside
      aria-label="Cookie notice"
      className="no-print fixed bottom-3 left-3 right-3 z-40 mx-auto max-w-xl rounded-lg border border-[#E1E6E8] bg-white p-3.5 shadow-lg sm:right-auto sm:bottom-5 sm:left-5 sm:p-4"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <p className="text-xs leading-snug text-[#465359]">
          Essential browser storage only for form continuity and preferences. No analytics cookies are enabled.{' '}
          <Link
            to="/privacy-policy"
            className="font-medium text-[#004E54] underline underline-offset-2 hover:text-[#003539]"
          >
            Privacy Policy
          </Link>
        </p>
        <button
          type="button"
          onClick={onAccept}
          className="shrink-0 whitespace-nowrap rounded-md bg-[#004E54] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#003539] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#004E54]"
        >
          Understood
        </button>
      </div>
    </aside>
  );
}
