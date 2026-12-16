import { useState, useEffect, useRef } from 'react';

export const useScrollSpy = (layoutRef: React.RefObject<HTMLDivElement>) => {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const activeSlugRef = useRef<string | null>(null);

  useEffect(() => {
    activeSlugRef.current = activeSlug;
  }, [activeSlug]);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking || !layoutRef.current) return;

      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        if (!layoutRef.current) return;

        const poems = layoutRef.current.querySelectorAll('[data-poem-slug]');
        if (poems.length === 0) return;

        let closestPoem: Element = poems[0];
        let closestDistance = Infinity;

        poems.forEach((poem) => {
          const rect = poem.getBoundingClientRect();
          const distance = Math.abs(rect.top);

          if (distance < closestDistance) {
            closestPoem = poem;
            closestDistance = distance;
          }
        });

        const slug = closestPoem.getAttribute('data-poem-slug');
        if (slug && slug !== activeSlugRef.current) {
          activeSlugRef.current = slug;
          setActiveSlug(slug);
          history.replaceState(null, '', `#${slug}`);
        }
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [layoutRef]);

  return activeSlug;
};
