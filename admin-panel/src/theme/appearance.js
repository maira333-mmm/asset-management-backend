/**
 * Font settings (the colours live in colors.js; the logo comes from the server settings).
 * Saved in this browser's localStorage and applied when the app loads.
 * Ported from the original Ledgerline design.
 */
export const APPEARANCE_STORAGE_KEY = 'ledgerline.appearance';

const SERIF_FALLBACK = 'Georgia, "Times New Roman", serif';
const SANS_FALLBACK = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

/** Google Fonts the user can pick from. `query` is what goes into the Google Fonts URL. */
export const headingFontOptions = [
  { family: 'DM Serif Display', query: 'DM+Serif+Display', fallback: SERIF_FALLBACK, note: 'Serif · default' },
  { family: 'Newsreader', query: 'Newsreader:opsz,wght@6..72,400;6..72,500', fallback: SERIF_FALLBACK, note: 'Serif' },
  { family: 'Playfair Display', query: 'Playfair+Display:wght@400;500;600', fallback: SERIF_FALLBACK, note: 'Serif' },
  { family: 'Lora', query: 'Lora:wght@400;500;600', fallback: SERIF_FALLBACK, note: 'Serif' },
  { family: 'Merriweather', query: 'Merriweather:wght@400;700', fallback: SERIF_FALLBACK, note: 'Serif' },
  { family: 'Inter', query: 'Inter:wght@400;500;600;700', fallback: SANS_FALLBACK, note: 'Sans-serif' },
  { family: 'Poppins', query: 'Poppins:wght@400;500;600;700', fallback: SANS_FALLBACK, note: 'Sans-serif' },
  { family: 'Montserrat', query: 'Montserrat:wght@400;500;600;700', fallback: SANS_FALLBACK, note: 'Sans-serif' },
];

export const bodyFontOptions = [
  { family: 'Poppins', query: 'Poppins:wght@400;500;600;700', fallback: SANS_FALLBACK, note: 'Default' },
  { family: 'Inter', query: 'Inter:wght@400;500;600;700', fallback: SANS_FALLBACK },
  { family: 'Roboto', query: 'Roboto:wght@400;500;700', fallback: SANS_FALLBACK },
  { family: 'Open Sans', query: 'Open+Sans:wght@400;500;600;700', fallback: SANS_FALLBACK },
  { family: 'Lato', query: 'Lato:wght@400;700', fallback: SANS_FALLBACK },
  { family: 'Nunito Sans', query: 'Nunito+Sans:wght@400;600;700', fallback: SANS_FALLBACK },
  { family: 'Source Sans 3', query: 'Source+Sans+3:wght@400;500;600;700', fallback: SANS_FALLBACK },
];

export const defaultAppearance = {
  brandName: 'Tech Avenue',
  tagline: 'Asset management',
  headingFont: 'DM Serif Display',
  bodyFont: 'Poppins',
};

const findFont = (options, family) => options.find((f) => f.family === family);

export const loadAppearance = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(APPEARANCE_STORAGE_KEY) || '{}');
    return {
      brandName: defaultAppearance.brandName,
      tagline: typeof saved.tagline === 'string' ? saved.tagline : defaultAppearance.tagline,
      headingFont: findFont(headingFontOptions, saved.headingFont) ? saved.headingFont : defaultAppearance.headingFont,
      bodyFont: findFont(bodyFontOptions, saved.bodyFont) ? saved.bodyFont : defaultAppearance.bodyFont,
    };
  } catch {
    return { ...defaultAppearance };
  }
};

/** Throws if the browser refuses to store it (e.g. storage full). */
export const saveAppearance = (appearance) =>
  localStorage.setItem(
    APPEARANCE_STORAGE_KEY,
    JSON.stringify({ tagline: appearance.tagline, headingFont: appearance.headingFont, bodyFont: appearance.bodyFont }),
  );

export const resetAppearance = () => localStorage.removeItem(APPEARANCE_STORAGE_KEY);

/** CSS font-family value for a heading or body font name. */
export const headingStack = (family) => {
  const font = findFont(headingFontOptions, family) ?? headingFontOptions[0];
  return `"${font.family}", ${font.fallback}`;
};

export const bodyStack = (family) => {
  const font = findFont(bodyFontOptions, family) ?? bodyFontOptions[0];
  return `"${font.family}", ${font.fallback}`;
};

/** Adds a Google Fonts <link> for the given font names (once per set). */
export const loadFonts = (families) => {
  const queries = [
    ...new Set(
      families
        .map((family) => (findFont(headingFontOptions, family) ?? findFont(bodyFontOptions, family))?.query)
        .filter(Boolean),
    ),
  ];
  if (queries.length === 0) return;
  const href = `https://fonts.googleapis.com/css2?${queries.map((q) => `family=${q}`).join('&')}&display=swap`;
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
};
