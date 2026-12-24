/**
 * Turns the saved colours and fonts into CSS variables on <html>.
 * Every redesigned component reads these variables (through Tailwind classes
 * like bg-brand, text-ink, bg-sidebar), so calling applyTheme() recolours the app instantly.
 */
import { loadColors } from './colors';
import { bodyStack, headingStack, loadAppearance, loadFonts } from './appearance';

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** White text on dark colours, near-black text on light ones. */
export const readableOn = (hex) => {
  const contrastWithWhite = 1.05 / (luminance(hex) + 0.05);
  return contrastWithWhite >= 3 ? '#FFFFFF' : '#141414';
};

export const applyColors = (colors = loadColors(), target = document.documentElement) => {
  const s = target.style;
  s.setProperty('--ll-primary', colors.primary);
  s.setProperty('--ll-primary-ink', readableOn(colors.primary));
  s.setProperty('--ll-sidebar', colors.sidebar);
  s.setProperty('--ll-sidebar-ink', readableOn(colors.sidebar));
  s.setProperty('--ll-accent', colors.accent);
  s.setProperty('--ll-accent-ink', readableOn(colors.accent));
  s.setProperty('--ll-bg', colors.background);
  s.setProperty('--ll-surface', colors.surface);
  s.setProperty('--ll-text', colors.text);
};

export const applyFonts = (appearance = loadAppearance(), target = document.documentElement) => {
  loadFonts([appearance.headingFont, appearance.bodyFont]);
  target.style.setProperty('--ll-font-heading', headingStack(appearance.headingFont));
  target.style.setProperty('--ll-font-body', bodyStack(appearance.bodyFont));
};

/** Call once before the app renders. */
export const applyTheme = () => {
  applyColors();
  const appearance = loadAppearance();
  applyFonts(appearance);
  document.title = `${appearance.brandName} · ${appearance.tagline || 'Asset management'}`;
};
