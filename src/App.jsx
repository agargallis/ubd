import React, { Suspense, useCallback, useState, useEffect } from 'react';
import { Helmet, HelmetProvider } from 'react-helmet-async';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CookieBanner from '@/components/CookieBanner';
import BackToTopButton from '@/components/BackToTopButton';
import PrivacyPage from '@/components/legal/PrivacyPage';
import TermsPage from '@/components/legal/TermsPage';
import CookiesPage from '@/components/legal/CookiesPage';
import HomePage from '@/pages/HomePage';
import NotFoundPage from '@/pages/NotFoundPage';
import IntroLoader from '@/components/IntroLoader';
import CustomCursor from '@/components/CustomCursor';
import { ScrollProgress, PointerAura } from '@/components/lux/Lux';

// The UBD admin lives at a secret path set only in the hosting env (VITE_ADMIN_PATH), never in
// the repo. Without it there is no admin route at all. Its code loads only on that path.
const ADMIN_PATH = (import.meta.env.VITE_ADMIN_PATH || '').replace(/\/+$/, '');
const AdminApp = React.lazy(() => import('@/admin/AdminApp'));
const isAdminPath = () =>
  ADMIN_PATH.length > 8 && typeof window !== 'undefined' &&
  (window.location.pathname === ADMIN_PATH || window.location.pathname.startsWith(`${ADMIN_PATH}/`));

const ScrollToSection = () => {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView();
        }, 100);
      }
    }
  }, [hash]);

  return null;
};

function App() {
  return isAdminPath() ? (
    <div className="adm-root">
      <Suspense fallback={null}>
        <AdminApp />
      </Suspense>
    </div>
  ) : (
    <Site />
  );
}

function Site() {
  const APP_TRANSLATIONS = {
    el: {
      description: 'Η UBD ειδικεύεται στη μετατροπή παραδοσιακών επιχειρήσεων σε ψηφιακές δυναμικές ομάδες.',
    },
    en: {
      description: 'UBD specializes in transforming traditional businesses into dynamic digital teams.',
    },
  };

  // Light by day, dark by night (real sunrise/sunset in Athens), decided in index.html.
  const getCurrentTheme = () => {
    if (typeof window !== 'undefined' && typeof window.__ubdTheme === 'function') {
      return window.__ubdTheme();
    }
    return 'light';
  };

  const getInitialLanguage = () => {
    if (typeof window !== 'undefined' && window.localStorage) {
      const storedLanguage = window.localStorage.getItem('language');
      if (storedLanguage === 'en' || storedLanguage === 'el') {
        return storedLanguage;
      }
    }
    return 'el';
  };

  const [theme, setTheme] = useState(getCurrentTheme);
  const [language, setLanguage] = useState(getInitialLanguage);
  const [isIntroComplete, setIsIntroComplete] = useState(false);
  const appText = APP_TRANSLATIONS[language] || APP_TRANSLATIONS.el;

  const handleIntroComplete = useCallback(() => {
    setIsIntroComplete(true);
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'dark' ? 'light' : 'dark');
    root.classList.add(theme);
    root.setAttribute('data-theme', theme);
    root.style.background = '';

    const themeColor = theme === 'dark' ? '#060c17' : '#f1f8ff';
    const themeColorMeta = window.document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', themeColor);
    }
  }, [theme]);

  // Follow sunrise and sunset while the page stays open.
  useEffect(() => {
    const id = window.setInterval(() => setTheme(getCurrentTheme()), 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  return (
    <HelmetProvider>
      <Router>
        <ScrollToSection />
        <CustomCursor />
        <ScrollProgress />
        <div className="relative isolate min-h-screen min-h-[100dvh] text-foreground transition-colors duration-300 lux-app flex flex-col">
          <IntroLoader theme={theme} onComplete={handleIntroComplete} />
          <div className="site-ambience" aria-hidden="true">
            <div className="ambient-orb ambient-orb-cyan" />
            <div className="ambient-orb ambient-orb-gold" />
            <div className="ambient-orb ambient-orb-blue" />
            <div className="ambient-halo" />
            <PointerAura />
          </div>
          <div className="lux-grain" aria-hidden="true" />
          <Helmet>
            <title>UBD</title>
            <meta name="description" content={appText.description} />
            <link rel="icon" type="image/png" href="https://i.imgur.com/ESL8NlL.png" />
          </Helmet>

          <Header theme={theme} language={language} setLanguage={setLanguage} />

          <main className="relative z-10 pt-24 flex-1">
            <Routes>
              <Route path="/" element={<HomePage language={language} />} />
              <Route path="/privacy" element={<PrivacyPage language={language} />} />
              <Route path="/terms" element={<TermsPage language={language} />} />
              <Route path="/cookies" element={<CookiesPage language={language} />} />
              <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
              <Route path="*" element={<NotFoundPage language={language} />} />
            </Routes>
          </main>

          <Footer language={language} />
          <BackToTopButton language={language} />
          <CookieBanner language={language} isEnabled={isIntroComplete} />
        </div>
      </Router>
    </HelmetProvider>
  );
}

export default App;
