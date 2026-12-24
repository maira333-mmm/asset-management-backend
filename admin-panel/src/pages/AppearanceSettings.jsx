import React, { useEffect, useMemo, useState } from 'react';
import { useGetSettingsQuery, useUpdateSettingsMutation } from '../features/settings/settingsApi';
import {
  colorFields,
  colorsFromServer,
  defaultColors,
  hasSavedColors,
  isHexColor,
  loadColors,
  presets,
  resetColors,
  saveColors,
} from '../theme/colors';
import {
  bodyFontOptions,
  bodyStack,
  defaultAppearance,
  headingFontOptions,
  headingStack,
  loadAppearance,
  loadFonts,
  resetAppearance,
  saveAppearance,
} from '../theme/appearance';
import { applyColors, applyFonts, readableOn } from '../theme/applyTheme';
import { Button, Card, Input, Modal, PageHeader, Select, StatusPill, IconTrash, IconUpload } from '../components/ui';
import { notify } from '../components/ui/notify';

const MAX_LOGO_BYTES = 1024 * 1024;
const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp'];

const Section = ({ title, description, children }) => (
  <Card>
    <h2 className="text-[1.2rem] leading-tight">{title}</h2>
    {description && <p className="mt-1 mb-5 text-sm text-muted">{description}</p>}
    {children}
  </Card>
);

/** CSS variables for the preview box, so it shows unsaved colours/fonts without touching the app. */
const previewVars = (c, f) => ({
  '--ll-primary': c.primary,
  '--ll-primary-ink': readableOn(c.primary),
  '--ll-sidebar': c.sidebar,
  '--ll-sidebar-ink': readableOn(c.sidebar),
  '--ll-accent': c.accent,
  '--ll-accent-ink': readableOn(c.accent),
  '--ll-bg': c.background,
  '--ll-surface': c.surface,
  '--ll-text': c.text,
  '--ll-font-heading': headingStack(f.headingFont),
  '--ll-font-body': bodyStack(f.bodyFont),
  fontFamily: bodyStack(f.bodyFont),
});

const AppearanceSettings = () => {
  const { data: dbSettings, isLoading } = useGetSettingsQuery();
  const [updateSettings, { isLoading: isUpdating }] = useUpdateSettingsMutation();

  const [colors, setColors] = useState(loadColors);
  const [fonts, setFonts] = useState(loadAppearance);
  const [logo, setLogo] = useState(null);
  const [logoError, setLogoError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  // Start from what the server has (logo, and colours if this browser saved none).
  useEffect(() => {
    if (dbSettings) {
      setLogo(dbSettings.logo_url || null);
      if (!hasSavedColors()) setColors(colorsFromServer(dbSettings));
    }
  }, [dbSettings]);

  // Make sure every font in the lists can be previewed.
  useEffect(() => {
    loadFonts([...headingFontOptions, ...bodyFontOptions].map((f) => f.family));
  }, []);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) {
      setLogoError('Please choose a PNG, JPG, SVG or WebP image.');
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError(`That image is ${Math.round(file.size / 1024)} KB. Please use one under 1 MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoError('');
      setLogo(reader.result);
    };
    reader.onerror = () => setLogoError('That file could not be read. Please try another image.');
    reader.readAsDataURL(file);
  };

  const allValid = colorFields.every((f) => isHexColor(colors[f.key]));

  const pushToServer = (c, logoUrl) =>
    updateSettings({
      primary_color: c.primary,
      accent_color: c.accent,
      bg_color: c.background,
      logo_url: logoUrl,
    }).unwrap();

  const keepOlderPagesInStep = (c) => {
    const role = (localStorage.getItem('role') || 'admin').toLowerCase();
    localStorage.setItem(`${role}_theme_primary`, c.primary);
    localStorage.setItem(`${role}_theme_accent`, c.accent);
    localStorage.setItem(`${role}_theme_bg`, c.background);
    document.documentElement.style.setProperty('--primary-color', c.primary);
    document.documentElement.style.setProperty('--accent-color', c.accent);
    document.documentElement.style.setProperty('--bg-color', c.background);
  };

  const handleSave = async () => {
    if (!allValid) {
      notify.warning('Please fix the colours marked in red (use the #RRGGBB format).');
      return;
    }
    try {
      // 1. Shared settings (everyone): primary, accent, background and the logo
      await pushToServer(colors, logo);
      // 2. This browser: all six colours and the fonts
      saveColors(colors);
      saveAppearance(fonts);
      // 3. Apply straight away, no reload needed
      applyColors(colors);
      applyFonts(fonts);
      keepOlderPagesInStep(colors);
      notify.success('Settings saved successfully!');
    } catch {
      notify.error('Failed to save. Check backend.');
    }
  };

  const handleReset = async () => {
    setConfirmReset(false);
    resetColors();
    resetAppearance();
    setColors({ ...defaultColors });
    setFonts({ ...defaultAppearance });
    applyColors(defaultColors);
    applyFonts(defaultAppearance);
    keepOlderPagesInStep(defaultColors);
    try {
      // The logo is kept; only colours and fonts go back to the defaults.
      await pushToServer(defaultColors, logo);
      notify.success('Colours and fonts reset to default.');
    } catch {
      notify.error('Reset applied here, but the server could not be updated.');
    }
  };

  const activePreset = useMemo(
    () =>
      presets.find((p) =>
        colorFields.every((f) => p.colors[f.key].toLowerCase() === String(colors[f.key]).toLowerCase())
      )?.name,
    [colors]
  );

  if (isLoading) return <p className="text-muted">Loading settings…</p>;

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title="Appearance"
        description="Change the logo, fonts and colours. The logo, primary, accent and background colours are shared with everyone; fonts and the other colours are saved in this browser."
        actions={
          <>
            <Button variant="secondary" size="lg" onClick={() => setConfirmReset(true)}>
              Reset to default
            </Button>
            <Button size="lg" onClick={handleSave} disabled={isUpdating}>
              {isUpdating ? 'Saving…' : 'Save changes'}
            </Button>
          </>
        }
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-6">
          {/* Logo */}
          <Section title="Logo" description="Shown in the sidebar and on the sign-in page, on a white plate so it stays readable.">
            <div className="flex flex-wrap items-center gap-5">
              <div className="flex h-20 w-64 items-center justify-center rounded-xl border border-line bg-white px-4">
                {logo ? (
                  <img src={logo} alt="Current logo" className="max-h-16 w-full object-contain" />
                ) : (
                  <span className="text-sm text-muted">No logo uploaded</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-brand px-4 text-sm font-semibold text-brand hover:bg-brand/8">
                  <IconUpload size={18} />
                  {logo ? 'Replace logo image' : 'Upload logo image'}
                  <input type="file" hidden accept={LOGO_TYPES.join(',')} onChange={handleLogoUpload} />
                </label>
                {logo && (
                  <Button variant="danger-ghost" icon={IconTrash} onClick={() => setLogo(null)}>
                    Remove
                  </Button>
                )}
              </div>
            </div>
            <p className="mt-3 text-sm text-muted">PNG, JPG, SVG or WebP, up to 1 MB. A wide logo works best.</p>
            {logoError && <p className="mt-2 text-sm text-danger">{logoError}</p>}
            <div className="mt-4 max-w-sm">
              <Input
                label="Tagline"
                value={fonts.tagline}
                maxLength={40}
                onChange={(e) => setFonts({ ...fonts, tagline: e.target.value })}
                hint="Small text under the logo in the sidebar (optional)"
              />
            </div>
          </Section>

          {/* Fonts */}
          <Section title="Fonts" description="Choose one font for headings and one for everything else.">
            <div className="grid gap-x-4 sm:grid-cols-2">
              <Select
                label="Heading font"
                value={fonts.headingFont}
                onChange={(e) => setFonts({ ...fonts, headingFont: e.target.value })}
                hint="Page titles, card titles and big numbers"
                style={{ fontFamily: headingStack(fonts.headingFont) }}
              >
                {headingFontOptions.map((f) => (
                  <option key={f.family} value={f.family} style={{ fontFamily: headingStack(f.family) }}>
                    {f.family} {f.note ? `· ${f.note}` : ''}
                  </option>
                ))}
              </Select>
              <Select
                label="Body font"
                value={fonts.bodyFont}
                onChange={(e) => setFonts({ ...fonts, bodyFont: e.target.value })}
                hint="Tables, forms, buttons and menus"
                style={{ fontFamily: bodyStack(fonts.bodyFont) }}
              >
                {bodyFontOptions.map((f) => (
                  <option key={f.family} value={f.family} style={{ fontFamily: bodyStack(f.family) }}>
                    {f.family} {f.note ? `· ${f.note}` : ''}
                  </option>
                ))}
              </Select>
            </div>
            <div className="mt-2 rounded-xl bg-canvas p-5">
              <p className="text-[1.7rem] leading-tight" style={{ fontFamily: headingStack(fonts.headingFont) }}>
                Know where every asset is
              </p>
              <p className="mt-1 text-sm text-muted" style={{ fontFamily: bodyStack(fonts.bodyFont) }}>
                Register and review assets using their tag, serial number, lifecycle status and master-data references.
                0123456789
              </p>
            </div>
          </Section>

          {/* Colours */}
          <Section title="Colours" description="Start from a preset or pick each colour yourself.">
            <div className="mb-6 flex flex-wrap gap-2.5">
              {presets.map((p) => {
                const active = activePreset === p.name;
                return (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => setColors({ ...p.colors })}
                    className={`flex items-center gap-3 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      active ? 'border-brand bg-brand/8 text-ink' : 'border-field text-ink hover:bg-canvas'
                    }`}
                  >
                    <span className="flex gap-1">
                      {['sidebar', 'primary', 'accent', 'background'].map((k) => (
                        <span
                          key={k}
                          className="h-4.5 w-4.5 rounded border border-black/10"
                          style={{ background: p.colors[k] }}
                        />
                      ))}
                    </span>
                    {p.name}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-x-6 gap-y-4 md:grid-cols-2">
              {colorFields.map((field) => {
                const value = colors[field.key];
                const valid = isHexColor(value);
                const shared = ['primary', 'accent', 'background'].includes(field.key);
                return (
                  <div key={field.key} className="flex items-start gap-3">
                    <label className="relative mt-6 h-11 w-12 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-field">
                      <span className="absolute inset-0" style={{ background: valid ? value : '#ffffff' }} />
                      <input
                        type="color"
                        value={valid ? value : '#ffffff'}
                        onChange={(e) => setColors({ ...colors, [field.key]: e.target.value.toUpperCase() })}
                        className="absolute inset-0 cursor-pointer opacity-0"
                        aria-label={`${field.label} colour picker`}
                      />
                    </label>
                    <div className="min-w-0 flex-1">
                      <div className="mb-1.5 flex items-center gap-2">
                        <span className="text-sm font-medium">{field.label}</span>
                        {shared && <StatusPill tone="brand">Shared</StatusPill>}
                      </div>
                      <input
                        value={value}
                        onChange={(e) => setColors({ ...colors, [field.key]: e.target.value.trim() })}
                        className={`h-11 w-full rounded-lg border bg-surface px-3.5 font-mono text-sm uppercase focus:outline-none focus:ring-2 ${
                          valid ? 'border-field focus:border-brand focus:ring-brand/20' : 'border-danger focus:ring-danger/20'
                        }`}
                        aria-label={`${field.label} hex value`}
                      />
                      <p className={`mt-1 text-xs ${valid ? 'text-muted' : 'text-danger'}`}>
                        {valid ? field.help : 'Use the format #RRGGBB'}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Section>
        </div>

        {/* Live preview */}
        <div className="xl:sticky xl:top-23.5">
          <Card>
            <h2 className="mb-4 text-[1.2rem]">Preview</h2>
            <div
              className="overflow-hidden rounded-xl border border-line"
              style={allValid ? previewVars(colors, fonts) : previewVars(defaultColors, fonts)}
            >
              <div className="flex min-h-85 bg-canvas text-ink">
                <div className="w-35 shrink-0 bg-sidebar p-3 text-sidebar-ink">
                  <div className="flex h-10 items-center justify-center rounded-lg bg-white px-2">
                    {logo ? (
                      <img src={logo} alt="" className="max-h-8 w-full object-contain" />
                    ) : (
                      <span className="text-xs font-semibold text-[#1F3049]">Tech Avenue</span>
                    )}
                  </div>
                  <p className="mt-4 mb-1 px-2 text-[9px] font-bold uppercase tracking-wider opacity-55">Workspace</p>
                  {['Overview', 'Asset register', 'Employees'].map((item, i) => (
                    <div
                      key={item}
                      className={`mb-0.5 flex items-center justify-between rounded-md px-2 py-1.5 text-[12px] ${
                        i === 1 ? 'bg-sidebar-ink/10 font-semibold' : 'opacity-80'
                      }`}
                    >
                      {item}
                      {i === 1 && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
                    </div>
                  ))}
                </div>
                <div className="min-w-0 flex-1 p-4">
                  <p className="text-[10px] font-semibold text-gold-dark">Workspace</p>
                  <p className="font-heading text-[22px] leading-tight">Asset register</p>
                  <p className="mt-1 text-[11px] text-muted">Register and review assets.</p>
                  <div className="mt-3 rounded-lg border border-line bg-surface p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold">DELL-LAP-100</p>
                        <p className="truncate text-[10px] text-muted">Laptop · IT</p>
                      </div>
                      <span className="rounded bg-success/12 px-1.5 py-0.5 text-[10px] font-semibold text-success">
                        Available
                      </span>
                    </div>
                  </div>
                  <span className="mt-3 inline-flex rounded-md bg-brand px-3 py-1.5 text-[11px] font-semibold text-brand-ink">
                    Create asset
                  </span>
                </div>
              </div>
            </div>
            <p className="mt-3 text-sm text-muted">This is how the app will look after you save.</p>
          </Card>
        </div>
      </div>

      <Modal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        size="sm"
        title="Reset appearance?"
        description="Colours and fonts go back to the Tech Avenue defaults for everyone. Your logo stays."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmReset(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleReset}>
              Reset
            </Button>
          </>
        }
      />
    </div>
  );
};

export default AppearanceSettings;