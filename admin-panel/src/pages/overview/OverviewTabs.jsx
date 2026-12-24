import { ChartCard, DonutChart, SERIES, STATUS_COLORS, STATUS_ORDER } from '../../components/charts/ChartKit';
import { StatCard } from '../../components/ui';
import {
  IconAssets,
  IconBlock,
  IconCategories,
  IconCheckCircle,
  IconDepartments,
  IconDevices,
  IconEmployees,
  IconHistory,
  IconPeople,
  IconRequests,
  IconTeam,
  IconWrench,
} from '../../components/ui/icons';
import { formatDate } from '../../utils/format';
import { MultiBarChart, SingleBarChart, YearTrendChart } from './OverviewCharts';
import { ROLE_COLORS, ROLES } from './overviewData';

const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}% of all assets` : undefined);
const Grid = ({ children, cols = 'lg:grid-cols-2' }) => <div className={`grid gap-5 ${cols}`}>{children}</div>;
const Stats = ({ children }) => <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{children}</div>;

const STATUS_SERIES = STATUS_ORDER.map((s) => ({ key: s, name: s, color: STATUS_COLORS[s] }));
const ROLE_SERIES = ROLES.map((r) => ({ key: r, name: r, color: ROLE_COLORS[r] }));

export function AssetsTab({ data, go }) {
  const a = data.assets;
  const toAssets = (query) => go(`/admin/assets${query ? `?${query}` : ''}`);
  return (
    <>
      <Stats>
        <StatCard label="Total assets" value={a.total} icon={IconAssets} tone="brand" hint="Everything in the register" onClick={() => toAssets()} />
        <StatCard label="Available" value={a.available} icon={IconCheckCircle} tone="success" hint={pct(a.available, a.total)} onClick={() => toAssets('status=Available')} />
        <StatCard label="Assigned" value={a.assigned} icon={IconPeople} tone="info" hint={pct(a.assigned, a.total)} onClick={() => toAssets('status=Assigned')} />
        <StatCard label="Under maintenance" value={a.maintenance} icon={IconWrench} tone="warning" hint={a.retired ? `${a.retired} retired` : pct(a.maintenance, a.total)} onClick={() => toAssets('status=Under%20Maintenance')} />
      </Stats>

      <Grid>
        <ChartCard title="Assets by status" subtitle="Click a status to open those assets.">
          <DonutChart
            data={a.statusCounts}
            centerLabel="assets"
            onSliceClick={(row) => row?.key && row.key !== 'Other' && toAssets(`status=${encodeURIComponent(row.key)}`)}
          />
        </ChartCard>
        <ChartCard title="Assets by category" subtitle="Click a bar to see that category.">
          <SingleBarChart
            data={a.byCategory}
            seriesName="Assets"
            onBarClick={(row) => row?.id && !row.isOther && toAssets(`category=${row.id}`)}
          />
        </ChartCard>
      </Grid>

      <ChartCard
        className="mt-5"
        height={320}
        title="Assets per department, by status"
        subtitle="Click a bar to open that department's assets. Click the legend to hide a status."
      >
        <MultiBarChart data={a.deptStatus} series={STATUS_SERIES} onBarClick={(row) => row?.id && toAssets(`dept=${row.id}`)} />
      </ChartCard>

      <Grid cols="lg:grid-cols-5">
        <ChartCard className="mt-5 lg:col-span-3" title="Assets purchased per year" subtitle="Based on each asset's purchase date.">
          <YearTrendChart data={a.purchasesPerYear} seriesName="Assets purchased" />
        </ChartCard>
        <ChartCard className="mt-5 lg:col-span-2" title="Assets by vendor" subtitle="Where the register was bought from.">
          <SingleBarChart data={a.byVendor} horizontal color={SERIES[2]} seriesName="Assets" />
        </ChartCard>
      </Grid>
    </>
  );
}

export function DepartmentsTab({ data, go }) {
  const d = data.departments;
  return (
    <>
      <Stats>
        <StatCard label="Departments" value={d.total} icon={IconDepartments} tone="brand" onClick={() => go('/admin/departments')} />
        <StatCard label="Employees" value={d.employees} icon={IconEmployees} tone="info" onClick={() => go('/admin/employees')} />
        <StatCard label="Assets" value={d.assets} icon={IconAssets} tone="gold" onClick={() => go('/admin/assets')} />
        <StatCard label="Assets per employee" value={d.perEmployee} icon={IconDevices} tone="success" hint="Average across the company" />
      </Stats>
      <ChartCard
        height={320}
        title="People and assets per department"
        subtitle="Click a department to open its assets. Click the legend to hide a series."
      >
        <MultiBarChart
          stacked={false}
          data={d.deptPeople}
          series={[
            { key: 'employees', name: 'Employees', color: SERIES[0] },
            { key: 'assets', name: 'Assets', color: SERIES[1] },
          ]}
          onBarClick={(row) => row?.id && go(`/admin/assets?dept=${row.id}`)}
        />
      </ChartCard>
      <ChartCard className="mt-5" height={300} title="Share of assets in use" subtitle="Assigned assets as a percentage of each department's assets.">
        <SingleBarChart
          horizontal
          unit="%"
          seriesName="In use"
          data={d.deptPeople.filter((r) => r.assets > 0).map((r) => ({ id: r.id, name: r.name, value: r.utilisation }))}
          onBarClick={(row) => row?.id && go(`/admin/assets?dept=${row.id}&status=Assigned`)}
        />
      </ChartCard>
    </>
  );
}

export function PeopleTab({ data, go }) {
  const p = data.people;
  return (
    <>
      <Stats>
        <StatCard label="People" value={p.total} icon={IconEmployees} tone="brand" onClick={() => go('/admin/employees')} />
        <StatCard label="Active" value={p.active} icon={IconCheckCircle} tone="success" hint="Can sign in" />
        <StatCard label="Suspended" value={p.suspended} icon={IconBlock} tone="danger" hint="Cannot sign in" />
        <StatCard label="Managers & RMs" value={p.managers} icon={IconTeam} tone="gold" />
      </Stats>
      <Grid>
        <ChartCard title="People by role" subtitle="Click a role to list those people.">
          <DonutChart
            data={p.roleCounts}
            centerLabel="people"
            onSliceClick={(row) => row?.key && go(`/admin/employees?role=${encodeURIComponent(row.key)}`)}
          />
        </ChartCard>
        <ChartCard title="People joined per year" subtitle="Based on each employee's joining date.">
          <YearTrendChart data={p.joinedPerYear} color={SERIES[1]} seriesName="People joined" />
        </ChartCard>
      </Grid>
      <ChartCard
        className="mt-5"
        height={320}
        title="Roles in each department"
        subtitle="Click a department to list its people. Click the legend to hide a role."
      >
        <MultiBarChart data={p.roleByDept} series={ROLE_SERIES} onBarClick={(row) => row?.id && go(`/admin/employees?dept=${row.id}`)} />
      </ChartCard>
    </>
  );
}

export function RequestsTab({ data }) {
  const r = data.requests;
  return (
    <>
      <Stats>
        <StatCard label="Waiting for you" value={r.pending} icon={IconRequests} tone="warning" hint="Requests from Reporting Managers" />
        <StatCard label="Departments waiting" value={r.departments} icon={IconDepartments} tone="info" />
        <StatCard label="Categories requested" value={r.categories} icon={IconCategories} tone="brand" />
        <StatCard
          label="Oldest request"
          value={r.oldestPending ? formatDate(r.oldestPending) : '—'}
          icon={IconHistory}
          tone="gold"
          hint={r.oldestPending ? 'Still waiting since this date' : 'Nothing waiting'}
        />
      </Stats>
      <Grid>
        <ChartCard title="Waiting requests by category" subtitle="What Reporting Managers are asking for.">
          <SingleBarChart data={r.pendingByCategory} color={SERIES[3]} seriesName="Requests" />
        </ChartCard>
        <ChartCard title="Waiting requests by department" subtitle="Which departments are waiting.">
          <SingleBarChart data={r.pendingByDept} horizontal color={SERIES[5]} seriesName="Requests" />
        </ChartCard>
      </Grid>
    </>
  );
}
