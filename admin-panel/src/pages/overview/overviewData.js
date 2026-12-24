/**
 * Turns the raw lists (assets, employees, departments ...) into the numbers and
 * chart rows the Overview page shows. Pure functions: no API calls here.
 */
import { OTHER_COLOR, SERIES, STATUS_COLORS, STATUS_ORDER, topN } from '../../components/charts/ChartKit';

const list = (x) => (Array.isArray(x) ? x : []);
const key = (x) => String(x ?? '');

export const ROLES = ['Admin', 'Reporting Manager', 'Manager', 'Employee'];
export const ROLE_COLORS = Object.fromEntries(ROLES.map((r, i) => [r, SERIES[i]]));

export const normStatus = (status) => {
  const v = String(status || '').trim().toLowerCase();
  return STATUS_ORDER.find((s) => s.toLowerCase() === v) || 'Other';
};

const yearOf = (date) => {
  const y = Number(String(date || '').slice(0, 4));
  return Number.isFinite(y) && y > 1900 ? y : null;
};

/** Counts per year, with empty years in between filled with 0 so the line does not jump. */
const perYear = (items, dateKey) => {
  const counts = {};
  items.forEach((it) => {
    const y = yearOf(it[dateKey]);
    if (y) counts[y] = (counts[y] || 0) + 1;
  });
  const years = Object.keys(counts).map(Number);
  if (years.length === 0) return [];
  const rows = [];
  for (let y = Math.min(...years); y <= Math.max(...years); y += 1) rows.push({ year: String(y), value: counts[y] || 0 });
  return rows;
};

export function buildOverview({ assets, employees, departments, categories, vendors, pending }) {
  const A = list(assets);
  const E = list(employees);
  const D = list(departments);
  const P = list(pending);

  const deptName = new Map(D.map((d) => [key(d.department_id), d.department_name]));
  const catName = new Map(list(categories).map((c) => [key(c.category_id), c.category_name]));
  const vendorName = new Map(list(vendors).map((v) => [key(v.vendor_id), v.vendor_name]));

  /* ---------- Assets ---------- */
  const statusCounts = STATUS_ORDER.map((s) => ({
    key: s,
    name: s,
    value: A.filter((a) => normStatus(a.status) === s).length,
    color: STATUS_COLORS[s],
  }));
  const otherStatus = A.filter((a) => normStatus(a.status) === 'Other').length;
  if (otherStatus) statusCounts.push({ key: 'Other', name: 'Other', value: otherStatus, color: OTHER_COLOR });
  const statusOf = (s) => statusCounts.find((x) => x.key === s)?.value || 0;

  const countBy = (items, getKey) =>
    items.reduce((acc, it) => {
      const k = getKey(it);
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {});

  const byCategory = topN(
    Object.entries(countBy(A, (a) => key(a.category_id))).map(([id, value]) => ({
      id,
      name: catName.get(id) || 'Uncategorised',
      value,
    })),
    8
  );

  const byVendor = topN(
    Object.entries(countBy(A, (a) => key(a.vendor_id))).map(([id, value]) => ({
      id,
      name: vendorName.get(id) || 'No vendor',
      value,
    })),
    6
  );

  const deptStatus = D.map((d) => {
    const mine = A.filter((a) => key(a.dept_id) === key(d.department_id));
    const row = { id: key(d.department_id), name: d.department_name, total: mine.length };
    STATUS_ORDER.forEach((s) => {
      row[s] = mine.filter((a) => normStatus(a.status) === s).length;
    });
    return row;
  })
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total);

  const purchasesPerYear = perYear(A, 'purchase_date');

  /* ---------- Departments ---------- */
  const deptPeople = D.map((d) => {
    const id = key(d.department_id);
    const deptAssets = A.filter((a) => key(a.dept_id) === id);
    const inUse = deptAssets.filter((a) => normStatus(a.status) === 'Assigned').length;
    return {
      id,
      name: d.department_name,
      employees: E.filter((e) => key(e.department_id) === id).length,
      assets: deptAssets.length,
      inUse,
      utilisation: deptAssets.length ? Math.round((inUse / deptAssets.length) * 100) : 0,
    };
  }).sort((a, b) => b.assets + b.employees - (a.assets + a.employees));

  /* ---------- People ---------- */
  const roleOf = (e) => (ROLES.includes(e.role_name) ? e.role_name : 'Employee');
  const roleCounts = ROLES.map((r) => ({
    key: r,
    name: r,
    value: E.filter((e) => roleOf(e) === r).length,
    color: ROLE_COLORS[r],
  }));
  const suspended = E.filter((e) => e.status === 'Suspended').length;
  const roleByDept = D.map((d) => {
    const mine = E.filter((e) => key(e.department_id) === key(d.department_id));
    const row = { id: key(d.department_id), name: d.department_name, total: mine.length };
    ROLES.forEach((r) => {
      row[r] = mine.filter((e) => roleOf(e) === r).length;
    });
    return row;
  })
    .filter((r) => r.total > 0)
    .sort((a, b) => b.total - a.total);
  const joinedPerYear = perYear(E, 'joining_date');

  /* ---------- Requests (sent by Reporting Managers to Admin, still waiting) ---------- */
  const pendingByCategory = Object.entries(countBy(P, (r) => r.category_name || 'Unknown'))
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
  const pendingByDept = Object.entries(countBy(P, (r) => key(r.dept_id)))
    .map(([id, value]) => ({ id, name: deptName.get(id) || 'Unknown', value }))
    .sort((a, b) => b.value - a.value);
  const oldestPending = P.map((r) => String(r.request_date || '').slice(0, 10))
    .filter(Boolean)
    .sort()[0];

  return {
    assets: {
      total: A.length,
      available: statusOf('Available'),
      assigned: statusOf('Assigned'),
      maintenance: statusOf('Under Maintenance'),
      retired: statusOf('Retired'),
      statusCounts,
      byCategory,
      byVendor,
      deptStatus,
      purchasesPerYear,
    },
    departments: {
      total: D.length,
      deptPeople,
      employees: E.length,
      assets: A.length,
      perEmployee: E.length ? (A.length / E.length).toFixed(1) : '0',
    },
    people: {
      total: E.length,
      active: E.length - suspended,
      suspended,
      managers: roleCounts.filter((r) => r.key === 'Manager' || r.key === 'Reporting Manager').reduce((s, r) => s + r.value, 0),
      roleCounts,
      roleByDept,
      joinedPerYear,
    },
    requests: {
      pending: P.length,
      departments: pendingByDept.length,
      categories: pendingByCategory.length,
      oldestPending,
      pendingByCategory,
      pendingByDept,
    },
  };
}
