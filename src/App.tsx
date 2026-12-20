import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { MainLayout } from './components/layout/MainLayout';
import { QuoteModalProvider, useQuoteModal } from './context/QuoteModalContext';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const BusinessesPage = lazy(() =>
  import('./pages/BusinessesPage').then((m) => ({ default: m.BusinessesPage }))
);
const GlobalResourcesPage = lazy(() =>
  import('./pages/GlobalResourcesPage').then((m) => ({ default: m.GlobalResourcesPage }))
);
const GulfMineralsPage = lazy(() =>
  import('./pages/GulfMineralsPage').then((m) => ({ default: m.GulfMineralsPage }))
);
const TechnicalServicesPage = lazy(() =>
  import('./pages/TechnicalServicesPage').then((m) => ({
    default: m.TechnicalServicesPage,
  }))
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage }))
);
const ProductDetailPage = lazy(() =>
  import('./pages/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage }))
);
const ChinaSourcingPage = lazy(() =>
  import('./pages/ChinaSourcingPage').then((m) => ({ default: m.ChinaSourcingPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function RouteLoader() {
  return (
    <div
      className="flex min-h-[45vh] items-center justify-center px-6 py-16 text-sm text-[#465359]"
      role="status"
      aria-live="polite"
    >
      Loading page…
    </div>
  );
}

function QuoteModalRouteRedirect() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const { openQuoteModal } = useQuoteModal();

  useEffect(() => {
    openQuoteModal(search);
    navigate('/', { replace: true });
  }, [search, navigate, openQuoteModal]);

  return null;
}

function GulfMineralsRedirect() {
  useEffect(() => {
    window.location.href = 'https://gulfminerals.net';
  }, []);

  return (
    <div
      className="flex min-h-[45vh] items-center justify-center px-6 py-16 text-sm text-[#465359]"
      role="status"
      aria-live="polite"
    >
      Redirecting to Gulf Minerals…
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <BrowserRouter>
          <QuoteModalProvider>
            <Suspense fallback={<RouteLoader />}>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about-us" element={<AboutPage />} />
                  <Route path="/businesses" element={<BusinessesPage />} />
                  <Route path="/global-resources" element={<GlobalResourcesPage />} />
                  <Route path="/gulf-minerals" element={<GulfMineralsRedirect />} />
                  <Route path="/technical-services" element={<TechnicalServicesPage />} />
                  <Route
                    path="/technical-services/:slug"
                    element={<ServiceDetailPage />}
                  />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/china-sourcing" element={<ChinaSourcingPage />} />
                  <Route path="/contact-us" element={<ContactPage />} />
                  <Route path="/request-quote" element={<QuoteModalRouteRedirect />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms-and-conditions" element={<TermsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </QuoteModalProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </MotionConfig>
  );
}
