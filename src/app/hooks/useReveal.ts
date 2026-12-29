import { useEffect } from 'react';

// Adds .is-in to every [data-reveal] element once, when enough of it is on screen: a tenth, or the share given in
// the attribute. Nothing is ever hidden while it waits, so the page reads the same if this never runs.
export function useReveal() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-in'));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const parte = Number((entry.target as HTMLElement).dataset.reveal) || 0.1;
          if (!entry.isIntersecting || entry.intersectionRatio < parte) continue;
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: [0.1, 0.5] },
    );
    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}
