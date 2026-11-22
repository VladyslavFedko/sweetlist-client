/** Link-shaped buttons (react-router <Link>) share the Button look. */
const base =
  'inline-flex h-12 items-center justify-center gap-2 rounded-r12 px-5 text-base font-bold transition-colors';

export const linkButton = {
  primary: `${base} bg-accent text-ink-onAccent hover:bg-accent-pressed`,
  secondary: `${base} bg-warm text-ink hover:bg-accent-tint`,
  ghost: `${base} bg-transparent text-accent-pressed hover:bg-accent-tint`,
};
