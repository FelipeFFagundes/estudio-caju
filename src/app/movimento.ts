// The visitor asked the system for less movement. The CSS half of this lives at the end of site.css.
export const semMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
