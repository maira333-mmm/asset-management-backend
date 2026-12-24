import { NavLink } from 'react-router-dom';
import Brand from '../brand/Brand';
import { IconLogout } from '../ui/icons';
import { getSession } from '../../utils/session';

/**
 * Dark navigation panel (same for every role; each role passes its own menu).
 *   sections: [{ title, items: [{ to, label, icon, badge?, end? }] }]
 *   footerItems: items pinned above the user block (e.g. Appearance)
 */
function NavItem({ to, label, icon: Icon, badge, end, onNavigate }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onNavigate}
      className={({ isActive }) =>
        `group mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14.5px] transition-colors ${
          isActive
            ? 'bg-sidebar-ink/10 font-semibold text-sidebar-ink'
            : 'font-medium text-sidebar-ink/80 hover:bg-sidebar-ink/7 hover:text-sidebar-ink'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {Icon && <Icon size={19} />}
          <span className="flex-1 truncate">{label}</span>
          {badge > 0 && (
            <span className="min-w-5 rounded-full bg-gold px-1.5 text-center text-[11px] font-bold leading-5 text-gold-ink">
              {badge}
            </span>
          )}
          {isActive && !(badge > 0) && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
        </>
      )}
    </NavLink>
  );
}

function UserBlock({ onLogout }) {
  const user = getSession();
  return (
    <div className="mt-2 flex items-center gap-2.5 border-t border-sidebar-ink/15 px-1 pt-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold text-sm font-semibold text-gold-ink">
        {user.initials}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{user.name}</p>
        <p className="truncate text-xs text-sidebar-ink/65">{user.email || user.role}</p>
      </div>
      <button
        type="button"
        onClick={onLogout}
        title="Sign out"
        aria-label="Sign out"
        className="rounded-lg p-1.5 text-sidebar-ink/75 hover:bg-sidebar-ink/10 hover:text-sidebar-ink"
      >
        <IconLogout size={19} />
      </button>
    </div>
  );
}

export default function Sidebar({ sections = [], footerItems = [], onLogout, onNavigate, className = '' }) {
  return (
    <aside
      className={`flex h-screen w-[248px] shrink-0 flex-col overflow-y-auto bg-sidebar px-2.5 py-5 text-sidebar-ink ${className}`}
    >
      <Brand className="px-1.5" />

      {sections.map((section) => (
        <div key={section.title || 'menu'}>
          {section.title && (
            <p className="mt-6 mb-1.5 px-3 text-[11.5px] font-bold uppercase tracking-[0.08em] text-sidebar-ink/55">
              {section.title}
            </p>
          )}
          {section.items.map((item) => (
            <NavItem key={item.to} {...item} onNavigate={onNavigate} />
          ))}
        </div>
      ))}

      <div className="flex-1" />
      {footerItems.map((item) => (
        <NavItem key={item.to} {...item} onNavigate={onNavigate} />
      ))}
      <UserBlock onLogout={onLogout} />
    </aside>
  );
}
