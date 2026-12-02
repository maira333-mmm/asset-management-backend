import React from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useGetEmployeesQuery } from '../../features/employees/employeesApi';
import { useGetMyAssignmentsQuery } from '../../features/assignments/assignmentsApi';
import { useGetSidebarCountsQuery } from '../../features/requests/requestsApi';

const ReportingManagerDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const { data: employees } = useGetEmployeesQuery();
  const { data: myAssignments } = useGetMyAssignmentsQuery();
  const { data: counts } = useGetSidebarCountsQuery(undefined, { pollingInterval: 15000 }); // 🌟 UPDATED: 15 seconds

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const isMainDashboard = location.pathname === '/reporting-manager/dashboard' || location.pathname === '/reporting-manager';

  return (
    <div className="flex min-h-screen transition-colors duration-300" style={{ backgroundColor: 'var(--bg-color)' }}>
      
      <div className="w-64 text-white p-4 flex flex-col shadow-lg" style={{ backgroundColor: 'var(--primary-color)' }}>
        <div className="mb-8 flex justify-center items-center h-16 border-b border-white/20 pb-4">
          <div className="h-full max-h-12 w-full bg-contain bg-center bg-no-repeat" style={{ backgroundImage: 'var(--logo-url)' }}></div>
        </div>
        
        <nav className="flex flex-col gap-2 flex-1">
          <Link to="/reporting-manager/dashboard" className={`p-3 rounded-lg text-sm font-medium flex justify-between items-center ${isMainDashboard ? 'font-bold' : ''}`} style={{ backgroundColor: isMainDashboard ? 'var(--accent-color)' : 'transparent', color: isMainDashboard ? 'var(--primary-color)' : '#ffffff' }}>
            My Department
          </Link>
          
          <Link to="/reporting-manager/requests" className={`p-3 rounded-lg text-sm font-medium flex justify-between items-center ${location.pathname === '/reporting-manager/requests' ? 'font-bold' : ''}`} style={{ backgroundColor: location.pathname === '/reporting-manager/requests' ? 'var(--accent-color)' : 'transparent', color: location.pathname === '/reporting-manager/requests' ? 'var(--primary-color)' : '#ffffff' }}>
            <span>Manager Requests</span>
            {counts?.requests > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-[0_0_10px_rgba(255,0,0,0.8)] animate-pulse">
                {counts.requests}
              </span>
            )}
          </Link>

          <Link to="/reporting-manager/returns" className={`p-3 rounded-lg text-sm font-medium flex justify-between items-center ${location.pathname === '/reporting-manager/returns' ? 'font-bold' : ''}`} style={{ backgroundColor: location.pathname === '/reporting-manager/returns' ? 'var(--accent-color)' : 'transparent', color: location.pathname === '/reporting-manager/returns' ? 'var(--primary-color)' : '#ffffff' }}>
            <span>Returns & Fines</span>
            {counts?.returns > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-[0_0_10px_rgba(255,0,0,0.8)] animate-pulse">
                {counts.returns}
              </span>
            )}
          </Link>
        </nav>
        
        <button onClick={handleLogout} className="mt-auto px-4 py-2 rounded-lg font-bold hover:opacity-90" style={{ backgroundColor: 'var(--accent-color)', color: 'var(--primary-color)' }}>
          Logout
        </button>
      </div>

      <div className="flex-1 p-6">
        {isMainDashboard ? (
          <>
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Reporting Manager Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <p className="text-gray-500 font-medium mb-1">Total Managers</p>
                <h3 className="text-3xl font-bold" style={{ color: 'var(--primary-color)' }}>{employees?.filter(e => e.role_name === 'Manager').length || 0}</h3>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <p className="text-gray-500 font-medium mb-1">Total Assets Assigned to Team</p>
                <h3 className="text-3xl font-bold" style={{ color: 'var(--primary-color)' }}>{myAssignments?.length || 0}</h3>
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

export default ReportingManagerDashboard;