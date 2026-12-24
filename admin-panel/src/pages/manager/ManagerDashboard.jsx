import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell';
import { managerNav } from '../../components/layout/navConfigs';
import {
  PageHeader,
  Panel,
  StatCard,
  StatusPill,
  Table,
  IconAssets,
  IconEmployees,
  IconFine,
  IconRequests,
  IconReturns,
  IconWarning,
} from '../../components/ui';
import { useGetEmployeesQuery } from '../../features/employees/employeesApi';
import { useGetDepartmentsQuery } from '../../features/departments/departmentsApi';
import { useGetMyAssignmentsQuery } from '../../features/assignments/assignmentsApi';
import { useGetSidebarCountsQuery } from '../../features/requests/requestsApi';
import {
  useGetHistoryQuery,
  useGetFinesQuery,
} from '../../features/history/historyApi';

const ManagerDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { data: employees, isLoading: isTeamLoading } = useGetEmployeesQuery(undefined, {
    pollingInterval: 3000,
  });
  const { data: departments } = useGetDepartmentsQuery(undefined, { pollingInterval: 3000 });
  const { data: myAssignments, isLoading: isAssignmentsLoading } = useGetMyAssignmentsQuery(
    undefined,
    { pollingInterval: 3000 }
  );
  const { data: counts } = useGetSidebarCountsQuery(undefined, { pollingInterval: 3000 });
  const { data: historyData } = useGetHistoryQuery(undefined, { pollingInterval: 3000 });
  const { data: finesData } = useGetFinesQuery(undefined, { pollingInterval: 3000 });

  const historyLogs = Array.isArray(historyData)
    ? historyData
    : [
        ...(Array.isArray(historyData?.teamRequests) ? historyData.teamRequests : []),
        ...(Array.isArray(historyData?.myRequests) ? historyData.myRequests : []),
      ];

  const currentEmployeeId = localStorage.getItem('employee_id');
  const currentUser = (employees || []).find(
    (emp) => String(emp.employee_id) === String(currentEmployeeId)
  );

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('employee_id');
    localStorage.removeItem('department_id');
    navigate('/');
  };

  // Only employees who report directly to this manager (not the whole department)
  const myTeam = (employees || []).filter(
    (emp) => currentEmployeeId && String(emp.manager_id) === String(currentEmployeeId)
  );
  const totalAssigned = myAssignments?.length || 0;
  const isMainDashboard =
    location.pathname === '/manager/dashboard' || location.pathname === '/manager';

  const standaloneFineLogs = (Array.isArray(finesData) ? finesData : []).map((f) => {
    const isSelfFine =
      currentEmployeeId && String(f.employee_id) === String(currentEmployeeId);
    const fineScopeLabel = isSelfFine ? 'You Were Fined' : 'Team Member Fine';
    const recipientName = f.employee_name || currentUser?.name || 'Employee';
    const issuerName = f.issued_by_name || 'Reporting Manager';

    return {
      id: `fine-${f.fine_id}`,
      isSelfFine,
      isAdminApproved: false,
      scope: fineScopeLabel,
      title: isSelfFine
        ? `You were fined — Rs. ${f.amount} (Issued by ${issuerName})`
        : `Team member fined — ${recipientName}: Rs. ${f.amount} (Issued by ${issuerName})`,
      details: `Employee: ${recipientName} | Dept: ${
        f.employee_department_name || '-'
      } | Amount: Rs. ${f.amount} | Reason: ${f.reason || '-'}`,
    };
  });

  const selfFinesCount = standaloneFineLogs.filter((item) => item.isSelfFine).length;

  const approvalLogs = historyLogs
    .filter(
      (log) =>
        ['REQUEST_APPROVED', 'ADMIN_APPROVED', 'RM_APPROVED'].includes(log.event_type) ||
        ['Approved_By_RM', 'Approved_By_Admin', 'Assigned'].includes(log.status)
    )
    .map((log, index) => {
      const isByAdmin =
        log.event_type === 'ADMIN_APPROVED' ||
        log.event_type === 'RM_APPROVED' ||
        ['Approved_By_RM', 'Approved_By_Admin', 'Assigned'].includes(log.status);

      const reqIdText = log.request_id ? ` (Request #${log.request_id})` : '';
      const categoryText = log.category_name ? ` for ${log.category_name}` : '';
      const forWhom = log.requester_name ? ` — Employee: ${log.requester_name}` : '';

      return {
        id: log.history_id ?? log.request_id ?? `approval-${index}`,
        isSelfFine: false,
        isAdminApproved: isByAdmin,
        scope: isByAdmin ? 'Approved by Admin' : 'Approved by Manager',
        title:
          log.title ||
          (isByAdmin
            ? `Approved by Admin${categoryText}${reqIdText}${forWhom}`
            : `Approved by Manager${categoryText}${reqIdText}${forWhom}`),
        details:
          log.details ||
          log.rm_comment ||
          log.manager_comment ||
          log.reason ||
          (isByAdmin
            ? `Approved by Admin${categoryText}${reqIdText}.`
            : '-'),
      };
    });

  const fineAndApprovalLogs = [...standaloneFineLogs, ...approvalLogs];

  // Long request ids (UUIDs) are shortened for display: "#e87d325d-15d5-…" -> "#e87d325d"
  const shortIds = (text) => String(text ?? '').replace(/#([0-9a-f]{8})-[0-9a-f-]{27}/gi, '#$1');

  const assetsHeld = (Array.isArray(myAssignments) ? myAssignments : []).reduce((acc, a) => {
    acc[String(a.employee_id)] = (acc[String(a.employee_id)] || 0) + 1;
    return acc;
  }, {});

  const teamColumns = [
    {
      key: 'name',
      label: 'Employee',
      render: (emp) => (
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand/10 text-xs font-semibold text-brand">
            {String(emp.name || '?')
              .trim()
              .split(' ')
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0].toUpperCase())
              .join('')}
          </span>
          <div>
            <p className="font-semibold">{String(emp.name || '').trim()}</p>
            {emp.email && <p className="text-xs text-muted">{emp.email}</p>}
          </div>
        </div>
      ),
    },
    {
      key: 'department',
      label: 'Department',
      render: (emp) =>
        departments?.find((d) => d.department_id === emp.department_id)?.department_name || 'N/A',
    },
    { key: 'designation', label: 'Designation', render: (emp) => emp.designation || '—' },
    {
      key: 'assets',
      label: 'Assets held',
      className: 'tabular-nums',
      render: (emp) => assetsHeld[String(emp.employee_id)] || 0,
    },
    { key: 'status', label: 'Status', render: (emp) => <StatusPill status={emp.status || 'Active'} /> },
  ];

  const recordColumns = [
    {
      key: 'title',
      label: 'Record',
      render: (log) => (
        <div className="flex flex-col gap-1.5">
          <span className="font-medium">{shortIds(log.title)}</span>
          {log.scope && (
            <StatusPill tone={log.isSelfFine ? 'danger' : log.isAdminApproved ? 'success' : 'neutral'} className="self-start">
              {log.scope}
            </StatusPill>
          )}
        </div>
      ),
    },
    { key: 'details', label: 'Details', className: 'text-sm text-muted', render: (log) => shortIds(log.details) },
  ];

  return (
    <AppShell nav={managerNav(counts || {})}>
      {isMainDashboard ? (
        <div>
          <PageHeader
            eyebrow="Manager"
            title="My team"
            description="The people who report to you, the assets they hold, and the latest fines and approvals."
          />

          {selfFinesCount > 0 && (
            <div className="mb-6 flex items-start gap-3 rounded-[14px] border border-danger/25 bg-danger/8 p-4 text-danger">
              <IconWarning size={22} className="mt-0.5" />
              <div>
                <p className="font-semibold">
                  You were fined ({selfFinesCount} {selfFinesCount === 1 ? 'record' : 'records'})
                </p>
                <p className="mt-0.5 text-sm">
                  There is a fine record under your name. See the details in Fine &amp; approval records below.
                </p>
              </div>
            </div>
          )}

          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Team members" value={isTeamLoading ? '…' : myTeam.length} icon={IconEmployees} tone="brand" />
            <StatCard
              label="Assets assigned to team"
              value={isAssignmentsLoading ? '…' : totalAssigned}
              icon={IconAssets}
              tone="info"
            />
            <StatCard
              label="Team requests waiting"
              value={counts?.requests ?? 0}
              icon={IconRequests}
              tone="warning"
              onClick={() => navigate('/manager/requests')}
            />
            <StatCard
              label="Returns waiting"
              value={counts?.returns ?? 0}
              icon={IconReturns}
              tone="gold"
              onClick={() => navigate('/manager/returns')}
            />
          </div>

          <Panel
            className="mb-6"
            title="Team members"
            subtitle={isTeamLoading ? 'Loading…' : `${myTeam.length} ${myTeam.length === 1 ? 'person reports' : 'people report'} to you`}
          >
            <Table
              columns={teamColumns}
              data={myTeam}
              rowKey={(emp) => emp.employee_id}
              emptyText={isTeamLoading ? 'Loading…' : 'Nobody reports to you yet.'}
            />
          </Panel>

          <Panel
            title="Fine & approval records"
            subtitle="Fines and approved requests for you and your team."
            toolbar={
              selfFinesCount > 0 && (
                <StatusPill tone="danger" className="gap-1">
                  <IconFine size={14} /> {selfFinesCount} fine{selfFinesCount === 1 ? '' : 's'} on you
                </StatusPill>
              )
            }
          >
            <Table
              columns={recordColumns}
              data={fineAndApprovalLogs}
              rowKey={(log, index) => log.id ?? index}
              emptyText="No fine or approval records yet."
            />
          </Panel>
        </div>
      ) : (
        <Outlet />
      )}
    </AppShell>
  );
};

export default ManagerDashboard;
