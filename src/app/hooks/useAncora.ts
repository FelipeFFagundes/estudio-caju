import { useLayoutEffect } from 'react';

// The sections only exist after React draws them, so the browser cannot follow a link such as /#projetos by itself.
// Reloading and going back are left alone: there the browser restores the position the visitor was at.
export function useAncora() {
  useLayoutEffect(() => {
    // The address without a project's name stands for the list, a section of the home page
    if (/^\/projetos\/?$/.test(location.pathname)) history.replaceState(null, '', '/#projetos');
    const [entrada] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (!location.hash || entrada?.type !== 'navigate') return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, []);
}
