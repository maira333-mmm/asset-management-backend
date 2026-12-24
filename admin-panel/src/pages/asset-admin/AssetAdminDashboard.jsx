import React, { useMemo } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useGetEmployeesQuery } from '../../features/employees/employeesApi';
import { useGetMyAssignmentsQuery, useGetAvailableAssetsQuery } from '../../features/assignments/assignmentsApi';
import { useGetSidebarCountsQuery } from '../../features/requests/requestsApi';
import { useGetCategoriesQuery } from '../../features/categories/categoriesApi';
import AppShell from '../../components/layout/AppShell';
import { assetAdminNav } from '../../components/layout/navConfigs';
import { ChartCard, DonutChart, SERIES } from '../../components/charts/ChartKit';
import { SingleBarChart } from '../overview/OverviewCharts';
import { ROLE_COLORS, ROLES } from '../overview/overviewData';
import {
  PageHeader, Panel, StatCard, StatusPill, Table,
  IconAssets, IconCheckCircle, IconEmployees, IconRequests, IconReturns, IconTeam,
} from '../../components/ui';

const AssetAdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { data: employees, isLoading: isPeopleLoading } = useGetEmployeesQuery();
  const { data: myAssignments } = useGetMyAssignmentsQuery();
  const { data: availableAssets } = useGetAvailableAssetsQuery();
  const { data: categories } = useGetCategoriesQuery();
  const { data: counts } = useGetSidebarCountsQuery(undefined, { pollingInterval: 15000 });

  const isMainDashboard =
    location.pathname === '/asset-admin/dashboard' || location.pathname === '/asset-admin';

  const people = Array.isArray(employees) ? employees : [];
  const available = Array.isArray(availableAssets) ? availableAssets : [];
  const managers = people.filter((e) => e.role_name === 'Manager').length;

  const roleCounts = useMemo(
    () =>
      ROLES.map((r) => ({
        key: r,
        name: r,
        value: people.filter((e) => (ROLES.includes(e.role_name) ? e.role_name : 'Employee') === r).length,
        color: ROLE_COLORS[r],
      })),
    [people]
  );

  const availableByCategory = useMemo(() => {
    const names = new Map((categories || []).map((c) => [String(c.category_id), c.category_name]));
    const tally = available.reduce((acc, a) => {
      const name = names.get(String(a.category_id)) || 'Other';
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(tally).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [available, categories]);

  const peopleColumns = [
    {
      key: 'name',
      label: 'Name',
      render: (e) => (
        <div>
          <p className="font-semibold">{String(e.name || '').trim()}</p>
          {e.designation && <p className="text-xs text-muted">{e.designation}</p>}
        </div>
      ),
    },
    {
      key: 'role_name',
      label: 'Role',
      render: (e) => (
        <StatusPill tone={e.role_name === 'Manager' ? 'info' : e.role_name === 'Asset Admin' ? 'brand' : 'neutral'}>
          {e.role_name || 'Employee'}
        </StatusPill>
      ),
    },
    { key: 'manager_name', label: 'Manager', render: (e) => e.manager_name || '—' },
    { key: 'email', label: 'Email', render: (e) => e.email || '—', className: 'text-muted' },
    { key: 'status', label: 'Status', render: (e) => <StatusPill status={e.status || 'Active'} /> },
  ];

  return (
    <AppShell nav={assetAdminNav(counts || {})}>
      {isMainDashboard ? (
        <div>
          <PageHeader
            eyebrow="Asset Admin"
            title="My department"
            description="Your department's people and spare assets, plus what is waiting for your decision."
          />

          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Managers" value={managers} icon={IconTeam} tone="brand" />
            <StatCard label="People in department" value={people.length} icon={IconEmployees} tone="info" />
            <StatCard label="Spare assets (available)" value={available.length} icon={IconCheckCircle} tone="success" hint="Ready to assign to your team" />
            <StatCard label="Assets you assigned" value={myAssignments?.length || 0} icon={IconAssets} tone="gold" />
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <StatCard
              label="Requests waiting for you"
              value={counts?.requests ?? 0}
              icon={IconRequests}
              tone="warning"
              hint="Approved by managers, waiting for your decision"
              onClick={() => navigate('/asset-admin/requests')}
            />
            <StatCard
              label="Returns waiting for you"
              value={counts?.returns ?? 0}
              icon={IconReturns}
              tone="danger"
              hint="Waiting for condition check"
              onClick={() => navigate('/asset-admin/returns')}
            />
          </div>

          <div className="mb-6 grid gap-5 lg:grid-cols-2">
            <ChartCard title="People by role" subtitle="Everyone in your department.">
              <DonutChart data={roleCounts} centerLabel="people" />
            </ChartCard>
            <ChartCard title="Spare assets by category" subtitle="Available in your department right now.">
              <SingleBarChart data={availableByCategory} color={SERIES[7]} seriesName="Available" />
            </ChartCard>
          </div>

          <Panel title="Department people" subtitle={isPeopleLoading ? 'Loading…' : `${people.length} people`}>
            <Table
              columns={peopleColumns}
              data={[...people].sort((a, b) => String(a.name).trim().localeCompare(String(b.name).trim()))}
              rowKey={(e) => e.employee_id}
              emptyText={isPeopleLoading ? 'Loading…' : 'No people found in your department.'}
            />
          </Panel>
        </div>
      ) : (
        <Outlet />
      )}
    </AppShell>
  );
};

export default AssetAdminDashboard;