import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { FloatingWhatsApp } from '../common/FloatingWhatsApp';
import { CookieNotice } from '../common/CookieNotice';

const COOKIE_ACK_KEY = 'terra_axis_cookie_ack_v1';

export function MainLayout() {
  const { pathname, hash } = useLocation();
  const [cookieVisible, setCookieVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(COOKIE_ACK_KEY)) {
        setCookieVisible(true);
      }
    } catch {
      setCookieVisible(false);
    }
  }, []);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash]);

  const handleCookieAccept = () => {
    setCookieVisible(false);
    try {
      localStorage.setItem(COOKIE_ACK_KEY, '1');
    } catch {
      // Ignore storage errors in restricted contexts
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#172227]">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CookieNotice visible={cookieVisible} onAccept={handleCookieAccept} />
      <FloatingWhatsApp cookieNoticeVisible={cookieVisible} />
    </div>
  );
}
