import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { apiSlice } from '../../api/apiSlice';
import { clearSession } from '../../utils/session';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

/**
 * Page frame shared by every role: dark sidebar on the left, top bar + page on the right.
 *   nav: { sections, footerItems, crumbs(pathname) -> [{label,to}], searchPath? }
 *   children: page content (defaults to the nested route's <Outlet />)
 */
export default function AppShell({ nav, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleLogout = () => {
    clearSession();
    dispatch(apiSlice.util.resetApiState());
    navigate('/');
  };

  const sidebarProps = {
    sections: nav.sections,
    footerItems: nav.footerItems,
    onLogout: handleLogout,
  };

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop sidebar */}
      <div className="sticky top-0 hidden h-screen shrink-0 lg:block">
        <Sidebar {...sidebarProps} />
      </div>

      {/* Mobile sidebar (slides over the page) */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-sidebar/50"
            onClick={() => setMenuOpen(false)}
          />
          <Sidebar {...sidebarProps} onNavigate={() => setMenuOpen(false)} className="relative shadow-2xl" />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar crumbs={nav.crumbs ? nav.crumbs(pathname) : []} searchPath={nav.searchPath} onMenu={() => setMenuOpen(true)} />
        <main className="flex-1 px-4 pt-8 pb-12 md:px-10">{children ?? <Outlet />}</main>
      </div>
    </div>
  );
}
