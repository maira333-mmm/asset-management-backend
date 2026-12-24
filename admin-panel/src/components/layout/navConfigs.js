/**
 * Sidebar menus for the Manager, Asset Admin, Employee, Procurement,
 * Finance Manager and Senior Management areas.
 * (The Super Admin menu lives in AdminLayout.jsx.)
 * `counts` are the live badge numbers.
 */
import {
  IconAssign,
  IconAssets,
  IconDashboard,
  IconRequests,
  IconReturns,
  IconTeam,
} from '../ui/icons';

const crumbsFrom = (root, home, labels) => (pathname) => {
  const section = pathname.split('/')[2] || 'dashboard';
  return [{ label: root, to: home }, { label: labels[section] || section }];
};

/* ============================ MANAGER ============================ */
export const managerNav = (counts = {}) => {
  const labels = {
    dashboard: 'My team',
    'assign-asset': 'Request from Asset Admin',
    requests: 'Team requests',
    returns: 'Return requests',
  };
  return {
    sections: [
      {
        title: 'Manager',
        items: [
          { to: '/manager/dashboard', label: 'My team', icon: IconTeam },
          { to: '/manager/assign-asset', label: 'Request from Asset Admin', icon: IconAssign },
          { to: '/manager/requests', label: 'Team requests', icon: IconRequests, badge: counts.requests },
          { to: '/manager/returns', label: 'Return requests', icon: IconReturns, badge: counts.returns },
        ],
      },
    ],
    crumbs: crumbsFrom('Manager', '/manager/dashboard', labels),
  };
};

/* ============================ ASSET ADMIN (formerly RM) ============================ */
export const assetAdminNav = (counts = {}) => {
  const labels = {
    dashboard: 'Department',
    requests: 'Requests',
    returns: 'Returns & fines',
  };
  return {
    sections: [
      {
        title: 'Asset Admin',
        items: [
          { to: '/asset-admin/dashboard', label: 'Department', icon: IconDashboard },
          { to: '/asset-admin/requests', label: 'Requests', icon: IconRequests, badge: counts.requests },
          { to: '/asset-admin/returns', label: 'Returns & fines', icon: IconReturns, badge: counts.returns },
        ],
      },
    ],
    crumbs: crumbsFrom('Asset Admin', '/asset-admin/dashboard', labels),
  };
};

// Backward compatibility (purani files jo abhi bhi rmNav call karti hain)
export const rmNav = assetAdminNav;

/* ============================ EMPLOYEE ============================ */
export const employeeNav = (counts = {}) => {
  const labels = { dashboard: 'My assets', 'my-requests': 'My requests' };
  return {
    sections: [
      {
        title: 'My workspace',
        items: [
          { to: '/employee/dashboard', label: 'My assets', icon: IconAssets },
          { to: '/employee/my-requests', label: 'My requests', icon: IconRequests, badge: counts.requests },
        ],
      },
    ],
    crumbs: crumbsFrom('My workspace', '/employee/dashboard', labels),
  };
};

/* ============================ PROCUREMENT (central) ============================ */
export const procurementNav = (counts = {}) => {
  const labels = { dashboard: 'Procurement' };
  return {
    sections: [
      {
        title: 'Procurement',
        items: [
          { to: '/procurement/dashboard', label: 'Out-of-stock requests', icon: IconRequests, badge: counts.requests },
        ],
      },
    ],
    crumbs: crumbsFrom('Procurement', '/procurement/dashboard', labels),
  };
};

/* ============================ FINANCE MANAGER (central) ============================ */
export const financeNav = (counts = {}) => {
  const labels = { dashboard: 'Finance' };
  return {
    sections: [
      {
        title: 'Finance Manager',
        items: [
          { to: '/finance/dashboard', label: 'Budget approvals', icon: IconRequests, badge: counts.requests },
        ],
      },
    ],
    crumbs: crumbsFrom('Finance Manager', '/finance/dashboard', labels),
  };
};

/* ============================ SENIOR MANAGEMENT (central) ============================ */
export const seniorNav = (counts = {}) => {
  const labels = { dashboard: 'Senior Management' };
  return {
    sections: [
      {
        title: 'Senior Management',
        items: [
          { to: '/senior-management/dashboard', label: 'High-cost approvals', icon: IconRequests, badge: counts.requests },
        ],
      },
    ],
    crumbs: crumbsFrom('Senior Management', '/senior-management/dashboard', labels),
  };
};