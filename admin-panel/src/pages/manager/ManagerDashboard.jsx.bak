import React from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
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

  const myTeam = employees || [];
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

  return (
    <div
      className="flex min-h-screen transition-colors duration-300"
      style={{ backgroundColor: 'var(--bg-color)' }}
    >
      <div
        className="w-64 text-white p-4 flex flex-col shadow-lg shrink-0"
        style={{ backgroundColor: 'var(--primary-color)' }}
      >
        <div className="mb-8 flex justify-center items-center h-16 border-b border-white/20 pb-4">
          <div
            className="h-full max-h-12 w-full bg-contain bg-center bg-no-repeat"
            style={{ backgroundImage: 'var(--logo-url)' }}
          />
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <Link
            to="/manager/dashboard"
            className={`p-3 rounded-lg text-sm font-medium transition-all flex justify-between items-center ${
              isMainDashboard ? 'font-bold' : ''
            }`}
            style={{
              backgroundColor: isMainDashboard ? 'var(--accent-color)' : 'transparent',
              color: isMainDashboard ? 'var(--primary-color)' : '#ffffff',
            }}
          >
            My Team
          </Link>

          <Link
            to="/manager/assign-asset"
            className={`p-3 rounded-lg text-sm font-medium transition-all flex justify-between items-center ${
              location.pathname === '/manager/assign-asset' ? 'font-bold' : ''
            }`}
            style={{
              backgroundColor:
                location.pathname === '/manager/assign-asset' ? 'var(--accent-color)' : 'transparent',
              color:
                location.pathname === '/manager/assign-asset'
                  ? 'var(--primary-color)'
                  : '#ffffff',
            }}
          >
            Request from RM
          </Link>

          <Link
            to="/manager/requests"
            className={`p-3 rounded-lg text-sm font-medium transition-all flex justify-between items-center ${
              location.pathname === '/manager/requests' ? 'font-bold' : ''
            }`}
            style={{
              backgroundColor:
                location.pathname === '/manager/requests' ? 'var(--accent-color)' : 'transparent',
              color:
                location.pathname === '/manager/requests' ? 'var(--primary-color)' : '#ffffff',
            }}
          >
            <span>Team Requests</span>
            {counts?.requests > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {counts.requests}
              </span>
            )}
          </Link>

          <Link
            to="/manager/returns"
            className={`p-3 rounded-lg text-sm font-medium transition-all flex justify-between items-center ${
              location.pathname === '/manager/returns' ? 'font-bold' : ''
            }`}
            style={{
              backgroundColor:
                location.pathname === '/manager/returns' ? 'var(--accent-color)' : 'transparent',
              color:
                location.pathname === '/manager/returns' ? 'var(--primary-color)' : '#ffffff',
            }}
          >
            <span>Return Requests</span>
            {counts?.returns > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {counts.returns}
              </span>
            )}
          </Link>
        </nav>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-auto px-4 py-2 rounded-lg font-bold hover:opacity-90 transition-opacity"
          style={{ backgroundColor: 'var(--accent-color)', color: 'var(--primary-color)' }}
        >
          Logout
        </button>
      </div>

      <div className="flex-1 p-6 min-w-0">
        {isMainDashboard ? (
          <>
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Manager Dashboard</h1>

            {selfFinesCount > 0 && (
              <div className="bg-red-50 border border-red-200 text-red-900 p-4 rounded-xl mb-6">
                <p className="font-bold">
                  You were fined ({selfFinesCount}{' '}
                  {selfFinesCount === 1 ? 'record' : 'records'})
                </p>
                <p className="text-sm text-red-700 mt-1">
                  There is a fine record under your name. View the details in Fine &amp; Approval
                  Records below.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-gray-500 font-medium mb-1">Total Team Members</p>
                  <h3
                    className="text-3xl font-bold"
                    style={{ color: 'var(--primary-color)' }}
                  >
                    {isTeamLoading ? '...' : myTeam.length}
                  </h3>
                </div>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-gray-500 font-medium mb-1">Assets Assigned to Team</p>
                  <h3
                    className="text-3xl font-bold"
                    style={{ color: 'var(--primary-color)' }}
                  >
                    {isAssignmentsLoading ? '...' : totalAssigned}
                  </h3>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-md mb-8 border border-gray-100 overflow-x-auto">
              <h2 className="text-lg font-bold text-gray-700 mb-4">My Team</h2>
              <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="p-4 font-semibold text-gray-600">Employee Name</th>
                    <th className="p-4 font-semibold text-gray-600">Department</th>
                    <th className="p-4 font-semibold text-gray-600">Designation</th>
                  </tr>
                </thead>
                <tbody>
                  {myTeam.map((emp) => (
                    <tr
                      key={emp.employee_id}
                      className="border-b hover:bg-gray-50 transition-colors"
                    >
                      <td className="p-4 font-medium text-gray-800">{emp.name}</td>
                      <td className="p-4 text-gray-600">
                        {departments?.find((d) => d.department_id === emp.department_id)
                          ?.department_name || 'N/A'}
                      </td>
                      <td className="p-4 text-gray-600">{emp.designation || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white rounded-xl shadow-md mb-8 border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b">
                <h2 className="text-lg font-bold text-gray-700">
                  Fine &amp; Approval Records (You &amp; Team)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-white border-b">
                    <tr>
                      <th className="p-4 font-semibold text-gray-600">Record</th>
                      <th className="p-4 font-semibold text-gray-600">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fineAndApprovalLogs.length === 0 ? (
                      <tr>
                        <td colSpan="2" className="p-6 text-center text-gray-500">
                          No fine or approval records yet.
                        </td>
                      </tr>
                    ) : (
                      fineAndApprovalLogs.map((log, index) => (
                        <tr key={log.id ?? index} className="border-b hover:bg-gray-50">
                          <td className="p-4 font-medium text-gray-800">
                            <div className="flex flex-wrap items-center gap-2">
                              <span>{log.title}</span>
                              {log.scope && (
                                <span
                                  className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                                    log.isSelfFine
                                      ? 'bg-red-100 text-red-800'
                                      : log.isAdminApproved
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-slate-100 text-slate-700'
                                  }`}
                                >
                                  {log.scope}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4 text-sm text-gray-600">{log.details}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          <Outlet />
        )}
      </div>
    </div>
  );
};

export default ManagerDashboard;