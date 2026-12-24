import AppShell from './AppShell';
import {
  IconAssets,
  IconCategories,
  IconDepartments,
  IconEmployees,
  IconLocations,
  IconOverview,
  IconPalette,
  IconVendors,
} from '../ui/icons';

const LABELS = {
  dashboard: 'Overview',
  assets: 'Asset register',
  employees: 'Employees',
  departments: 'Departments',
  vendors: 'Vendors',
  categories: 'Categories',
  locations: 'Locations',
  appearance: 'Appearance',
};

const adminNav = {
  sections: [
    {
      title: 'Workspace',
      items: [
        { to: '/admin/dashboard', label: 'Overview', icon: IconOverview },
        { to: '/admin/assets', label: 'Asset register', icon: IconAssets },
        { to: '/admin/employees', label: 'Employees', icon: IconEmployees },
        { to: '/admin/departments', label: 'Departments', icon: IconDepartments },
      ],
    },
    {
      title: 'Master data',
      items: [
        { to: '/admin/vendors', label: 'Vendors', icon: IconVendors },
        { to: '/admin/categories', label: 'Categories', icon: IconCategories },
        { to: '/admin/locations', label: 'Locations', icon: IconLocations },
      ],
    },
  ],
  footerItems: [{ to: '/admin/appearance', label: 'Appearance', icon: IconPalette }],
  searchPath: '/admin/assets',
  crumbs: (pathname) => {
    const section = pathname.split('/')[2] || 'dashboard';
    return [
      { label: section === 'appearance' ? 'Settings' : 'Workspace', to: '/admin/dashboard' },
      { label: LABELS[section] || section },
    ];
  },
};

export default function AdminLayout() {
  return <AppShell nav={adminNav} />;
}
