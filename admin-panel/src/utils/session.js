/**
 * Who is signed in, read from the saved login token (no extra API call).
 * The token is created by the backend at login and contains email + role.
 */
const AUTH_KEYS = ['token', 'role', 'employee_id', 'department_id', 'manager_id', 'name'];

const decodeToken = (token) => {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(payload))));
  } catch {
    return {};
  }
};

/** "it.head@techavenue.com" -> "It Head" */
export const nameFromEmail = (email = '') =>
  email
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || '?';

export const getSession = () => {
  const token = localStorage.getItem('token') || '';
  const claims = token ? decodeToken(token) : {};
  const email = claims.email || '';
  const role = localStorage.getItem('role') || claims.role || '';
  const name = localStorage.getItem('name') || nameFromEmail(email) || role || 'User';
  return { email, role, name, initials: initials(name), employeeId: localStorage.getItem('employee_id') };
};

/** Removes only the login details, so colour/font choices survive a sign-out. */
export const clearSession = () => AUTH_KEYS.forEach((key) => localStorage.removeItem(key));
