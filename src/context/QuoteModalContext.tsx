import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { RequestQuoteModal } from '../components/common/RequestQuoteModal';

interface QuoteModalContextValue {
  isOpen: boolean;
  initialSearch: string;
  openQuoteModal: (search?: string) => void;
  closeQuoteModal: () => void;
}

const QuoteModalContext = createContext<QuoteModalContextValue | null>(null);

export function QuoteModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialSearch, setInitialSearch] = useState('');
  const [openCount, setOpenCount] = useState(0);

  const openQuoteModal = useCallback((search = '') => {
    const normalized = search ? (search.startsWith('?') ? search : `?${search}`) : '';
    setInitialSearch(normalized);
    setOpenCount((c) => c + 1);
    setIsOpen(true);
  }, []);

  const closeQuoteModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Intercept any internal link pointing to /request-quote so all CTAs open the popup modal
  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target as Element | null;
      const anchor = target?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!anchor || anchor.target === '_blank') return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref) return;

      let url: URL;
      try {
        url = new URL(rawHref, window.location.origin);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === '/request-quote') {
        e.preventDefault();
        openQuoteModal(url.search);
      }
    }

    document.addEventListener('click', handleDocumentClick, true);
    return () => document.removeEventListener('click', handleDocumentClick, true);
  }, [openQuoteModal]);

  return (
    <QuoteModalContext.Provider
      value={{ isOpen, initialSearch, openQuoteModal, closeQuoteModal }}
    >
      {children}
      <RequestQuoteModal
        isOpen={isOpen}
        modalKey={openCount}
        initialSearch={initialSearch}
        onClose={closeQuoteModal}
      />
    </QuoteModalContext.Provider>
  );
}

export function useQuoteModal(): QuoteModalContextValue {
  const ctx = useContext(QuoteModalContext);
  if (!ctx) {
    throw new Error('useQuoteModal must be used inside QuoteModalProvider');
  }
  return ctx;
}
