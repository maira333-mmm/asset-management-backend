import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  // 1. Not logged in → redirect to login
  if (!token || !role) {
    return <Navigate to="/" replace />;
  }

  // 2. Role not allowed for this route → redirect to their own dashboard
  if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    const roleRoutes = {
      'Super Admin': '/admin/dashboard',
      Admin: '/admin/dashboard',
      'Asset Admin': '/asset-admin/dashboard',
      'Reporting Manager': '/asset-admin/dashboard',
      Manager: '/manager/dashboard',
      Employee: '/employee/dashboard',
      Procurement: '/procurement/dashboard',
      'Finance Manager': '/finance/dashboard',
      'Senior Management': '/senior-management/dashboard',
    };
    return <Navigate to={roleRoutes[role] || '/'} replace />;
  }

  // 3. Authorized
  return children;
}