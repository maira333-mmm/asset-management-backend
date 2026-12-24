/**
 * App colours. These six colours are the ONLY colours the design is built from,
 * so changing them here (or on the Appearance page) recolours the whole app.
 * Ported from the original Ledgerline design.
 */
export const COLOR_STORAGE_KEY = 'ledgerline.colors';

export const defaultColors = {
  primary: '#198094', // buttons, links, active states
  sidebar: '#1F3049', // left navigation + login panel
  accent: '#C9A15B', // highlights, eyebrow labels, active dot
  background: '#F4F5F7', // page background
  surface: '#FFFFFF', // cards and inputs
  text: '#1A2233', // main text colour
};

export const colorFields = [
  { key: 'primary', label: 'Primary', help: 'Buttons, links and active states' },
  { key: 'sidebar', label: 'Sidebar', help: 'Navigation panel and sign-in panel' },
  { key: 'accent', label: 'Accent', help: 'Eyebrow labels and highlights' },
  { key: 'background', label: 'Page background', help: 'Behind all cards' },
  { key: 'surface', label: 'Cards & inputs', help: 'Panels, tables and form fields' },
  { key: 'text', label: 'Text', help: 'Headings and body text' },
];

export const presets = [
  { name: 'Tech Avenue teal', colors: defaultColors },
  {
    name: 'Ledgerline navy',
    colors: { primary: '#1F3049', sidebar: '#1F3049', accent: '#C9A15B', background: '#F4F5F7', surface: '#FFFFFF', text: '#1A2233' },
  },
  {
    name: 'Evergreen',
    colors: { primary: '#1E4636', sidebar: '#173A2C', accent: '#D2A24C', background: '#F3F5F2', surface: '#FFFFFF', text: '#1B2620' },
  },
  {
    name: 'Plum',
    colors: { primary: '#4A2545', sidebar: '#3B1D37', accent: '#E0A458', background: '#F6F3F5', surface: '#FFFFFF', text: '#2A1A28' },
  },
  {
    name: 'Graphite',
    colors: { primary: '#2B2D33', sidebar: '#1E2025', accent: '#4F8CC9', background: '#F4F4F5', surface: '#FFFFFF', text: '#1C1D21' },
  },
];

export const isHexColor = (value) => /^#[0-9a-f]{6}$/i.test(value ?? '');

export const loadColors = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(COLOR_STORAGE_KEY) || '{}');
    return Object.fromEntries(
      Object.entries(defaultColors).map(([key, fallback]) => [key, isHexColor(saved[key]) ? saved[key] : fallback]),
    );
  } catch {
    return { ...defaultColors };
  }
};

export const saveColors = (colors) => localStorage.setItem(COLOR_STORAGE_KEY, JSON.stringify(colors));

export const resetColors = () => localStorage.removeItem(COLOR_STORAGE_KEY);

/** True when this browser has its own saved colours (they win over the shared server colours). */
export const hasSavedColors = () => {
  try {
    return Boolean(localStorage.getItem(COLOR_STORAGE_KEY));
  } catch {
    return false;
  }
};

/**
 * Colours to use when the browser has none saved: the defaults, with the three colours
 * the server stores (primary, accent, background) laid on top so everyone shares them.
 */
export const colorsFromServer = (settings) => ({
  ...defaultColors,
  ...(isHexColor(settings?.primary_color) ? { primary: settings.primary_color } : {}),
  ...(isHexColor(settings?.accent_color) ? { accent: settings.accent_color } : {}),
  ...(isHexColor(settings?.bg_color) ? { background: settings.bg_color } : {}),
});
