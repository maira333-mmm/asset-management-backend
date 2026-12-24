import { useGetSettingsQuery } from '../../features/settings/settingsApi';
import { loadAppearance } from '../../theme/appearance';

/**
 * The Tech Avenue logo (uploaded on the Appearance page and stored in the server settings),
 * shown on a white plate so its red and blue colours stay readable on the dark sidebar.
 * Falls back to a letter mark if no logo has been uploaded.
 */
export default function Brand({ compact = false, showTagline = true, className = '' }) {
  const { data: settings } = useGetSettingsQuery();
  const { brandName, tagline } = loadAppearance();
  const logo = settings?.logo_url;

  return (
    <div className={className}>
      <div
        className={`flex items-center justify-center rounded-xl bg-white shadow-[0_1px_2px_rgba(0,0,0,0.12)] ${
          compact ? 'h-12 px-3' : 'h-16 px-4'
        }`}
      >
        {logo ? (
          <img src={logo} alt={`${brandName} logo`} className="max-h-full w-full object-contain py-2" />
        ) : (
          <span className="font-heading text-xl text-sidebar">{brandName}</span>
        )}
      </div>
      {showTagline && tagline && (
        <p className="mt-2 text-center text-[11.5px] font-semibold uppercase tracking-[0.14em] text-sidebar-ink/60">
          {tagline}
        </p>
      )}
    </div>
  );
}
