import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { lazy, Suspense, useRef, useEffect, useLayoutEffect } from 'react';
import { PoetryGrid } from './components/PoetryGrid';
import { poetryGridStructure } from './poetryGridStructure';
import { FloatingMenu } from './components/FloatingMenu';
import { Logo } from './components/Logo';
import { useScrollSpy } from './hooks/useScrollSpy';
import { useWindowSize } from './hooks/useWindowSize';
import { BREAKPOINT_4COL, LOGO_SCROLL_STEP, MENU_OFFSET } from './constants/layout';

const Contact = lazy(() => import('./pages/Contact').then(m => ({ default: m.Contact })));

const PoetryGridPage = () => {
  const poetryGridRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const activeSlug = useScrollSpy(poetryGridRef);
  const { width } = useWindowSize();
  const isCompactLayout = width < BREAKPOINT_4COL;

  const scrollToPoem = (slug: string, behavior: ScrollBehavior = 'smooth') => {
    if (!/^[a-z0-9-]+$/.test(slug)) return;
    const poemElement = poetryGridRef.current?.querySelector(`[data-poem-slug="${slug}"]`);
    if (poemElement) {
      const elementPosition = poemElement.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - MENU_OFFSET;
      
      window.scrollTo({
        top: offsetPosition,
        behavior
      });
    }
  };

  // Resolve the original link before the scroll spy starts updating the URL.
  useLayoutEffect(() => {
    const followLink = () => {
      const slug = window.location.hash.slice(1) || window.location.pathname.split('/')[1];
      if (slug) scrollToPoem(slug, 'instant');
    };
    followLink();
    window.addEventListener('hashchange', followLink);
    return () => window.removeEventListener('hashchange', followLink);
  }, []);

  useEffect(() => {
    const handleLogoScroll = () => {
      window.scrollBy({ top: LOGO_SCROLL_STEP, behavior: 'smooth' });
    };

    const logoElement = logoRef.current;
    if (logoElement) {
      logoElement.addEventListener('click', handleLogoScroll);
    }

    return () => {
      if (logoElement) {
        logoElement.removeEventListener('click', handleLogoScroll);
      }
    };
  }, []);

  return (
    <div className="min-h-screen relative">
      <FloatingMenu onPoemSelect={scrollToPoem} activeSlug={activeSlug} />
      {!isCompactLayout && <Logo ref={logoRef} className="fixed-logo" />}
      <div ref={poetryGridRef} className="poetry-grid-container">
        <PoetryGrid structure={poetryGridStructure} isCompactLayout={isCompactLayout} />
      </div>
    </div>
  );
};

const App = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<PoetryGridPage />} />
        <Route path="/:slug" element={<PoetryGridPage />} />
        <Route path="/contact" element={<Suspense fallback={null}><Contact /></Suspense>} />
      </Routes>
    </Router>
  );
};

export default App;
