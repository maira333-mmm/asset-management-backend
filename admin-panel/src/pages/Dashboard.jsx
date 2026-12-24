import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetEmployeesQuery } from '../features/employees/employeesApi';
import { useGetCategoriesQuery } from '../features/categories/categoriesApi';
import { useGetAssetsQuery } from '../features/assets/assetsApi';
import { useGetDepartmentsQuery } from '../features/departments/departmentsApi';
import { useGetVendorsQuery } from '../features/vendors/vendorsApi';
import { PageHeader } from '../components/ui';
import { buildOverview } from './overview/overviewData';
import { AssetsTab, DepartmentsTab, PeopleTab, RequestsTab } from './overview/OverviewTabs';

const TABS = [
  { value: 'assets', label: 'Assets' },
  { value: 'departments', label: 'Departments' },
  { value: 'people', label: 'People' },
  { value: 'requests', label: 'Requests' },
];

const Dashboard = () => {
  const navigate = useNavigate();

  const { data: employees } = useGetEmployeesQuery(undefined, { pollingInterval: 3000 });
  const { data: assets } = useGetAssetsQuery(undefined, { pollingInterval: 3000 });
  const { data: departments } = useGetDepartmentsQuery(undefined, { pollingInterval: 3000 });
  const { data: vendors } = useGetVendorsQuery(undefined, { pollingInterval: 3000 });
  const { data: categories } = useGetCategoriesQuery();

  const [tab, setTab] = useState('assets');

  const overview = useMemo(
    () =>
      buildOverview({
        assets,
        employees,
        departments,
        categories,
        vendors,
        pending: [],
      }),
    [assets, employees, departments, categories, vendors]
  );

  const tabCounts = {
    assets: overview.assets.total,
    departments: overview.departments.total,
    people: overview.people.total,
    requests: overview.requests.pending,
  };

  return (
    <div>
      <PageHeader
        title="Overview"
        description="A live picture of your assets, departments and people. Click any chart to open the matching list."
      />

      {/* Tab bar with a counter on each tab */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-line" role="tablist">
        {TABS.map((t) => {
          const active = tab === t.value;
          return (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.value)}
              className={`-mb-px flex items-center gap-2.5 border-b-2 px-4 py-3 text-[15px] font-medium transition-colors ${
                active ? 'border-brand text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {t.label}
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${
                  active
                    ? 'bg-brand text-brand-ink'
                    : t.value === 'requests' && tabCounts.requests > 0
                      ? 'bg-gold text-gold-ink'
                      : 'bg-ink/8 text-muted'
                }`}
              >
                {tabCounts[t.value]}
              </span>
            </button>
          );
        })}
      </div>

      {tab === 'assets' && <AssetsTab data={overview} go={navigate} />}
      {tab === 'departments' && <DepartmentsTab data={overview} go={navigate} />}
      {tab === 'people' && <PeopleTab data={overview} go={navigate} />}
      {tab === 'requests' && <RequestsTab data={overview} go={navigate} />}
    </div>
  );
};

export default Dashboard;