import { useEffect } from 'react';
import { useGetSettingsQuery } from './features/settings/settingsApi';
import { applyColors } from './theme/applyTheme';
import { colorsFromServer, hasSavedColors } from './theme/colors';

/**
 * Keeps the colours in step with the shared server settings.
 * - Redesigned pages: if this browser has no colours of its own (saved on the Appearance page),
 *   use the server's primary / accent / background so every user sees the same scheme.
 * - Older pages (not redesigned yet) still read --primary-color / --accent-color / --bg-color.
 */
const ThemeProvider = ({ children }) => {
  const { data: settings, isSuccess } = useGetSettingsQuery();

  useEffect(() => {
    if (isSuccess && settings) {
      if (!hasSavedColors()) applyColors(colorsFromServer(settings));
      document.documentElement.style.setProperty('--primary-color', settings.primary_color || '#1F3049');
      document.documentElement.style.setProperty('--accent-color', settings.accent_color || '#C9A15B');
      document.documentElement.style.setProperty('--bg-color', settings.bg_color || '#F4F5F7');
    } else {
      const role = (localStorage.getItem('role') || 'admin').toLowerCase();
      const localPrimary = localStorage.getItem(`${role}_theme_primary`);
      const localAccent = localStorage.getItem(`${role}_theme_accent`);
      const localBg = localStorage.getItem(`${role}_theme_bg`);

      if (localPrimary) document.documentElement.style.setProperty('--primary-color', localPrimary);
      if (localAccent) document.documentElement.style.setProperty('--accent-color', localAccent);
      if (localBg) document.documentElement.style.setProperty('--bg-color', localBg);
    }
  }, [settings, isSuccess]);

  return <>{children}</>;
};

export default ThemeProvider;
