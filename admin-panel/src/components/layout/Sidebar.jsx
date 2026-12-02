import { NavLink, useNavigate } from 'react-router-dom';
import { useGetSettingsQuery } from '../../features/settings/settingsApi';
import { useGetSidebarCountsQuery } from '../../features/requests/requestsApi';
import { useGetHistoryQuery } from '../../features/history/historyApi';

const Sidebar = () => {
  const navigate = useNavigate();
  const role = localStorage.getItem('role');
  const canFetchHistory = role === 'Manager' || role === 'Reporting Manager';

  const { data: settings } = useGetSettingsQuery();
  const { data: counts } = useGetSidebarCountsQuery(undefined, { pollingInterval: 3000 });
  const { data: historyData } = useGetHistoryQuery(undefined, {
    pollingInterval: 3000,
    skip: !canFetchHistory,
  });

  const savedLogo = settings?.logo_url;
  const historyLogs = Array.isArray(historyData)
    ? historyData
    : [
        ...(Array.isArray(historyData?.teamRequests) ? historyData.teamRequests : []),
        ...(Array.isArray(historyData?.myRequests) ? historyData.myRequests : []),
      ];

  const unreadHistoryCount = historyLogs.filter((item) => item.is_glowing).length;

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const getMenuItems = () => {
    if (role === 'Reporting Manager' || role === 'Manager') {
      const prefix = role === 'Reporting Manager' ? 'reporting-manager' : 'manager';
      return [
        {
          name: 'Dashboard',
          path: `/${prefix}/dashboard`,
          badge: unreadHistoryCount,
        },
        {
          name: 'Requests',
          path: `/${prefix}/requests`,
          badge: counts?.requests,
        },
        {
          name: 'Returns & Fines',
          path: `/${prefix}/returns`,
          badge: counts?.returns,
        },
      ];
    }
    return [
      { name: 'Dashboard', path: '/admin/dashboard' },
      { name: 'Assets', path: '/admin/assets' },
      { name: 'Employees', path: '/admin/employees' },
      { name: 'Departments', path: '/admin/departments' },
      { name: 'Vendors', path: '/admin/vendors' },
      { name: 'Categories', path: '/admin/categories' },
      { name: 'Locations', path: '/admin/locations' },
      { name: 'Appearance', path: '/admin/appearance' },
    ];
  };

  const menuItems = getMenuItems();

  return (
    <div
      className="w-64 text-white min-h-screen p-4 flex flex-col shadow-lg transition-colors duration-300"
      style={{ backgroundColor: 'var(--primary-color)' }}
    >
      <div className="mb-8 flex justify-center items-center h-16 border-b border-white/20 pb-4">
        {savedLogo ? (
          <img src={savedLogo} alt="Brand Logo" className="h-full object-contain" />
        ) : (
          <div
            className="h-full max-h-12 w-full bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: 'var(--logo-url)' }}
          />
        )}
      </div>

      <nav className="flex flex-col gap-2 flex-1">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `px-4 py-2.5 rounded-lg text-sm font-medium transition-all flex justify-between items-center ${
                isActive ? 'font-bold' : ''
              }`
            }
            style={({ isActive }) => ({
              backgroundColor: isActive ? 'var(--accent-color)' : 'transparent',
              color: isActive ? 'var(--primary-color)' : '#ffffff',
            })}
          >
            <span>{item.name}</span>

            {item.badge > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-full shadow-[0_0_10px_rgba(255,0,0,0.85)] animate-pulse">
                {item.badge}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={handleLogout}
        className="mt-4 px-4 py-2 rounded-lg font-bold transition-all hover:opacity-90"
        style={{ backgroundColor: 'var(--accent-color)', color: 'var(--primary-color)' }}
      >
        Logout
      </button>
    </div>
  );
};

export default Sidebar;