import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetEmployeesQuery } from '../features/employees/employeesApi';
import {
  useGetAssetsQuery,
  useCreateAssetMutation,
} from '../features/assets/assetsApi';
import { useGetDepartmentsQuery } from '../features/departments/departmentsApi';
import { useGetVendorsQuery } from '../features/vendors/vendorsApi';
import {
  useGetPendingAdminRequestsQuery,
  useUpdateAdminRequestStatusMutation,
} from '../features/adminRequests/adminRequestsApi';
import { useGetHistoryQuery } from '../features/history/historyApi';

const isAvailableStatus = (status) =>
  String(status || '').trim().toLowerCase() === 'available';

const buildAutoAssetTag = (reqItem, deptName, deptId, existingAssets = []) => {
  const deptCode =
    String(deptName || deptId || 'GEN')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 3)
      .toUpperCase() || 'GEN';

  const catCode =
    String(reqItem?.category_name || 'AST')
      .replace(/[^a-zA-Z0-9]/g, '')
      .slice(0, 3)
      .toUpperCase() || 'AST';

  const prefix = `${deptCode}-${catCode}-`;

  let maxNum = 0;
  if (Array.isArray(existingAssets)) {
    existingAssets.forEach((a) => {
      const tag = String(a.asset_tag || '').toUpperCase();
      if (tag.startsWith(prefix)) {
        const rest = tag.slice(prefix.length);
        const match = rest.match(/(\d+)/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (!Number.isNaN(num) && num > maxNum) {
            maxNum = num;
          }
        }
      }
    });
  }

  const nextNum = String(maxNum + 1).padStart(3, '0');
  return `${prefix}${nextNum}`;
};

const Dashboard = () => {
  const { data: employees } = useGetEmployeesQuery(undefined, { pollingInterval: 3000 });
  const {
    data: assets,
    refetch: refetchAssets,
  } = useGetAssetsQuery(undefined, { pollingInterval: 3000 });
  const { data: departments } = useGetDepartmentsQuery(undefined, { pollingInterval: 3000 });
  const { data: vendors } = useGetVendorsQuery(undefined, { pollingInterval: 3000 });

  const {
    data: pendingAdminRequests = [],
    isLoading: isLoadingAdminReqs,
    refetch: refetchAdminRequests,
  } = useGetPendingAdminRequestsQuery(undefined, { pollingInterval: 3000 });

  const [updateAdminRequestStatus, { isLoading: isUpdatingReq }] =
    useUpdateAdminRequestStatusMutation();
  const [createAsset, { isLoading: isCreatingAsset }] = useCreateAssetMutation();

  const { data: historyData } = useGetHistoryQuery(undefined, { pollingInterval: 3000 });
  const historyLogs = Array.isArray(historyData) ? historyData : [];

  const [activeAdminReq, setActiveAdminReq] = useState(null);
  const [selectedAssetId, setSelectedAssetId] = useState('');
  const [newlyCreatedAsset, setNewlyCreatedAsset] = useState(null);
  const [seenRequestIds, setSeenRequestIds] = useState([]);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newAsset, setNewAsset] = useState({
    asset_tag: '',
    serial_number: '',
  });

  const totalUsers = employees?.length || 0;
  const totalManagers =
    employees?.filter((emp) => emp.designation?.toLowerCase().includes('manager')).length || 0;
  const totalEmployees = totalUsers - totalManagers;
  const totalAssets = assets?.length || 0;
  const totalVendors = vendors?.length || 0;
  const totalDepartments = departments?.length || 0;

  const resolveDeptIdForRequest = (item) => {
    if (!item) return '';
    const reqEmp = Array.isArray(employees)
      ? employees.find((e) => {
          const targetEmpId =
            item.rm_employee_id ||
            item.employee_id ||
            item.requester_id ||
            item.rm_id ||
            item.reporting_manager_id;
          if (targetEmpId && String(e.employee_id) === String(targetEmpId)) {
            return true;
          }
          if (item.rm_name) {
            return e.name?.toLowerCase() === String(item.rm_name).toLowerCase();
          }
          return false;
        })
      : null;

    return item?.dept_id || item?.department_id || reqEmp?.department_id || '';
  };

  const resolveDeptName = (deptId) => {
    if (!deptId || !Array.isArray(departments)) return 'Department not specified';
    return (
      departments.find((d) => String(d.department_id) === String(deptId))
        ?.department_name || deptId
    );
  };

  const getMatchingAvailableAssetsForRequest = (item, deptId, assetList, extraCreatedAsset = null) => {
    if (!item) return [];
    const combined = Array.isArray(assetList) ? [...assetList] : [];

    if (extraCreatedAsset && extraCreatedAsset.asset_id) {
      const exists = combined.some(
        (a) => String(a.asset_id) === String(extraCreatedAsset.asset_id)
      );
      if (!exists) {
        combined.unshift({
          ...extraCreatedAsset,
          status: extraCreatedAsset.status || 'Available',
          category_name: extraCreatedAsset.category_name || item.category_name,
        });
      }
    }

    return combined.filter((a) => {
      if (!isAvailableStatus(a.status)) return false;

      const deptMatches = !deptId || String(a.dept_id) === String(deptId);
      if (!deptMatches) return false;

      if (item.category_id && a.category_id) {
        return String(a.category_id) === String(item.category_id);
      }

      return (
        item.category_name &&
        a.category_name &&
        a.category_name.trim().toLowerCase() ===
          String(item.category_name).trim().toLowerCase()
      );
    });
  };

  const activeRequester = useMemo(() => {
    if (!activeAdminReq || !Array.isArray(employees)) return null;
    const targetEmpId =
      activeAdminReq.rm_employee_id ||
      activeAdminReq.employee_id ||
      activeAdminReq.requester_id ||
      activeAdminReq.rm_id ||
      activeAdminReq.reporting_manager_id;
    if (targetEmpId) {
      const byId = employees.find((e) => String(e.employee_id) === String(targetEmpId));
      if (byId) return byId;
    }
    if (activeAdminReq.rm_name) {
      return employees.find(
        (e) => e.name?.toLowerCase() === String(activeAdminReq.rm_name).toLowerCase()
      );
    }
    return null;
  }, [activeAdminReq, employees]);

  const targetDeptId =
    activeAdminReq?.dept_id ||
    activeAdminReq?.department_id ||
    activeRequester?.department_id ||
    '';

  const targetDeptName = useMemo(
    () => resolveDeptName(targetDeptId),
    [targetDeptId, departments]
  );

  const matchingAvailableAssets = useMemo(
    () =>
      getMatchingAvailableAssetsForRequest(
        activeAdminReq,
        targetDeptId,
        assets,
        newlyCreatedAsset
      ),
    [activeAdminReq, assets, targetDeptId, newlyCreatedAsset]
  );

  const isItemGlowing = (item) => {
    if (seenRequestIds.includes(item.request_id)) return false;
    const reqTag = String(item.request_id || '');
    return historyLogs.some(
      (h) =>
        h.is_glowing &&
        (String(h.details || '').includes(reqTag) ||
          String(h.title || '').includes(reqTag))
    );
  };

  const handleOpenAdminRequest = (item) => {
    setActiveAdminReq(item);
    setNewlyCreatedAsset(null);
    setSeenRequestIds((prev) =>
      prev.includes(item.request_id) ? prev : [...prev, item.request_id]
    );

    const deptId = resolveDeptIdForRequest(item);
    const deptLabel = resolveDeptName(deptId);
    const autoTag = buildAutoAssetTag(item, deptLabel, deptId, assets);
    setNewAsset({ asset_tag: autoTag, serial_number: '' });

    const existingMatches = getMatchingAvailableAssetsForRequest(item, deptId, assets);
    if (existingMatches.length > 0) {
      setSelectedAssetId(existingMatches[0].asset_id);
      setShowCreateForm(false);
    } else {
      setSelectedAssetId('');
      setShowCreateForm(true);
    }
  };

  const handleToggleCreateForm = () => {
    setShowCreateForm((prev) => {
      const next = !prev;
      if (next && !newAsset.asset_tag) {
        setNewAsset((curr) => ({
          ...curr,
          asset_tag: buildAutoAssetTag(
            activeAdminReq,
            targetDeptName,
            targetDeptId,
            assets
          ),
        }));
      }
      return next;
    });
  };

  const handleCreateAssetForRequest = async (e) => {
    e.preventDefault();
    if (!activeAdminReq) return;

    if (!targetDeptId) {
      alert('Cannot determine department for this request. Please assign department first.');
      return;
    }
    if (!activeAdminReq.category_id) {
      alert('Request is missing category_id; please create the asset from Add Asset page.');
      return;
    }

    const finalTag =
      newAsset.asset_tag.trim() ||
      buildAutoAssetTag(activeAdminReq, targetDeptName, targetDeptId, assets);

    try {
      const createdRes = await createAsset({
        asset_tag: finalTag,
        serial_number: newAsset.serial_number.trim() || null,
        category_id: activeAdminReq.category_id,
        dept_id: targetDeptId,
        status: 'Available',
      }).unwrap();

      const createdRecord = createdRes?.data || createdRes || {};
      const createdId = createdRecord?.asset_id || createdRecord?.id || '';

      const normalizedAsset = {
        ...createdRecord,
        asset_id: createdId,
        asset_tag: createdRecord?.asset_tag || finalTag,
        serial_number:
          createdRecord?.serial_number ?? (newAsset.serial_number.trim() || null),
        category_id: createdRecord?.category_id || activeAdminReq.category_id,
        category_name: createdRecord?.category_name || activeAdminReq.category_name,
        dept_id: createdRecord?.dept_id || targetDeptId,
        status: 'Available',
      };

      if (createdId) {
        setNewlyCreatedAsset(normalizedAsset);
        setSelectedAssetId(createdId);
      }

      setShowCreateForm(false);
      setNewAsset({
        asset_tag: buildAutoAssetTag(
          activeAdminReq,
          targetDeptName,
          targetDeptId,
          [...(Array.isArray(assets) ? assets : []), normalizedAsset]
        ),
        serial_number: '',
      });

      await refetchAssets();
      alert(`Asset (${finalTag}) created and selected! Click Approve & Assign to assign it.`);
    } catch (err) {
      alert(err?.data?.error || 'Failed to create asset');
    }
  };

  const handleApproveAndAssign = async (item, assetIdToAssign) => {
    const effectiveAssetId =
      assetIdToAssign || selectedAssetId || newlyCreatedAsset?.asset_id || '';

    if (!effectiveAssetId) {
      alert(
        'Please select an Available asset from this department or create one first before assigning.'
      );
      return;
    }

    try {
      await updateAdminRequestStatus({
        id: item.request_id,
        data: {
          status: 'Approved',
          admin_comment: 'Approved and assigned by Admin',
          asset_id: effectiveAssetId,
        },
      }).unwrap();

      await Promise.all([refetchAssets(), refetchAdminRequests()]);
      setActiveAdminReq(null);
      setSelectedAssetId('');
      setNewlyCreatedAsset(null);
      alert('Request approved and asset assigned successfully!');
    } catch (err) {
      alert(err?.data?.error || 'Failed to approve and assign asset');
    }
  };

  const handleAdminRequestAction = async (item, status) => {
    if (status === 'Approved') {
      handleOpenAdminRequest(item);
      return;
    }

    try {
      await updateAdminRequestStatus({
        id: item.request_id,
        data: {
          status,
          admin_comment: 'Rejected by Admin',
        },
      }).unwrap();

      await refetchAdminRequests();
      if (activeAdminReq?.request_id === item.request_id) {
        setActiveAdminReq(null);
      }
      alert(`Admin request ${status}`);
    } catch (err) {
      alert(err?.data?.error || 'Failed to update admin request');
    }
  };

  const isBusy = isUpdatingReq || isCreatingAsset;

  return (
    <div className="p-6 min-h-screen" style={{ backgroundColor: 'var(--bg-color)' }}>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">System Overview</h1>

      {/* Top Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div
          className="bg-white p-6 rounded-xl shadow-sm flex flex-col justify-center border-l-4"
          style={{ borderColor: 'var(--primary-color)' }}
        >
          <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Total Users</span>
          <span className="text-4xl font-bold mt-2" style={{ color: 'var(--primary-color)' }}>{totalUsers}</span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500 flex flex-col justify-center">
          <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Managers</span>
          <span className="text-4xl font-bold text-blue-600 mt-2">{totalManagers}</span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500 flex flex-col justify-center">
          <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Employees</span>
          <span className="text-4xl font-bold text-green-600 mt-2">{totalEmployees}</span>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-orange-500 flex flex-col justify-center">
          <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Total Assets</span>
          <span className="text-4xl font-bold text-orange-600 mt-2">{totalAssets}</span>
        </div>
      </div>

      {/* Second Row Analytics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-gray-500">Registered Vendors</span>
            <span className="block text-3xl font-bold text-gray-800 mt-1">{totalVendors}</span>
          </div>
          <Link to="/admin/vendors" className="text-sm font-bold hover:underline" style={{ color: 'var(--primary-color)' }}>View All →</Link>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-sm font-semibold text-gray-500">Active Departments</span>
            <span className="block text-3xl font-bold text-gray-800 mt-1">{totalDepartments}</span>
          </div>
          <Link to="/admin/departments" className="text-sm font-bold hover:underline" style={{ color: 'var(--primary-color)' }}>View All →</Link>
        </div>
      </div>

      {/* Quick Actions */}
      <h2 className="text-lg font-bold text-gray-800 mb-4 mt-10">Quick Actions</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link to="/admin/employees" className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 text-center transition-all hover:shadow-md group">
          <span className="block font-bold text-gray-700 group-hover:opacity-80">Add Employee</span>
        </Link>
        <Link to="/admin/assets" className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 text-center transition-all hover:shadow-md group">
          <span className="block font-bold text-gray-700 group-hover:opacity-80">Add Asset</span>
        </Link>
        <Link to="/admin/vendors" className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 text-center transition-all hover:shadow-md group">
          <span className="block font-bold text-gray-700 group-hover:opacity-80">Add Vendor</span>
        </Link>
        <Link to="/admin/categories" className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 text-center transition-all hover:shadow-md group">
          <span className="block font-bold text-gray-700 group-hover:opacity-80">Add Category</span>
        </Link>
      </div>

      {/* Pending Reporting Manager Requests */}
      <h2 className="text-lg font-bold text-gray-800 mb-4 mt-10">
        Pending Reporting Manager Requests ({pendingAdminRequests.length})
      </h2>
      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Reporting Manager</th>
              <th className="p-4 font-semibold text-gray-600">Category</th>
              <th className="p-4 font-semibold text-gray-600">Reason</th>
              <th className="p-4 font-semibold text-gray-600">Status</th>
              <th className="p-4 font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoadingAdminReqs ? (
              <tr>
                <td colSpan="5" className="p-4 text-center">Loading...</td>
              </tr>
            ) : pendingAdminRequests.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-6 text-center text-gray-500">
                  No pending requests from Reporting Managers.
                </td>
              </tr>
            ) : (
              pendingAdminRequests.map((item) => {
                const glowing = isItemGlowing(item);
                return (
                  <tr
                    key={item.request_id}
                    onClick={() => handleOpenAdminRequest(item)}
                    className={`border-b cursor-pointer transition-all ${
                      glowing ? 'bg-orange-50 glow-alert' : 'hover:bg-gray-50'
                    }`}
                  >
                    <td className="p-4 font-medium">
                      <span className="inline-flex items-center gap-2">
                        {item.rm_name || activeRequester?.name || 'Reporting Manager'}
                        {glowing && (
                          <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-orange-600 text-white glow-badge">
                            NEW
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="p-4">{item.category_name}</td>
                    <td className="p-4 italic">"{item.reason || '-'}"</td>
                    <td className="p-4">{item.status}</td>
                    <td className="p-4" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleOpenAdminRequest(item)}
                        className="bg-blue-600 text-white px-3 py-1 rounded mr-2"
                      >
                        Open & Assign
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdminRequestAction(item, 'Rejected')}
                        className="bg-red-600 text-white px-3 py-1 rounded"
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Specific Request Open + Check Available + Create If Missing + Assign Modal */}
      {activeAdminReq && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-lg shadow-lg">
            <h3 className="text-xl font-bold mb-3">Admin Request Review & Assignment</h3>
            <p className="text-sm mb-1">
              <strong>Requester / RM:</strong>{' '}
              {activeAdminReq.rm_name || activeRequester?.name || 'Reporting Manager'}
            </p>
            <p className="text-sm mb-1">
              <strong>Department:</strong> {targetDeptName}
            </p>
            <p className="text-sm mb-1">
              <strong>Category:</strong> {activeAdminReq.category_name}
            </p>
            <p className="text-sm mb-4">
              <strong>Reason:</strong> "{activeAdminReq.reason || '-'}"
            </p>

            {/* Available assets check for this Department + Category */}
            <div className="mb-4 p-3 rounded-lg bg-gray-50 border">
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="assignAssetSelect"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Available {activeAdminReq.category_name} in {targetDeptName} (
                  {matchingAvailableAssets.length})
                </label>
                <button
                  type="button"
                  onClick={handleToggleCreateForm}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  {showCreateForm ? 'Hide Create Form' : '+ Create Asset in Dept'}
                </button>
              </div>

              {matchingAvailableAssets.length > 0 ? (
                <select
                  id="assignAssetSelect"
                  value={selectedAssetId}
                  onChange={(e) => setSelectedAssetId(e.target.value)}
                  className="w-full p-2 border rounded-lg bg-white text-sm"
                >
                  <option value="">-- Select Available Asset --</option>
                  {matchingAvailableAssets.map((a) => (
                    <option key={a.asset_id} value={a.asset_id}>
                      {a.asset_tag} ({a.serial_number || 'No SN'})
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-xs text-amber-700 bg-amber-50 p-2 rounded border border-amber-200">
                  No available <strong>{activeAdminReq.category_name}</strong> found in{' '}
                  <strong>{targetDeptName}</strong>. Create one below first, then assign it.
                </p>
              )}

              {showCreateForm && (
                <form
                  onSubmit={handleCreateAssetForRequest}
                  className="mt-3 pt-3 border-t space-y-2"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-gray-700">
                    <span>
                      Auto-Generated Tag for {activeAdminReq.category_name} ({targetDeptName})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setNewAsset((curr) => ({
                          ...curr,
                          asset_tag: buildAutoAssetTag(
                            activeAdminReq,
                            targetDeptName,
                            targetDeptId,
                            assets
                          ),
                        }))
                      }
                      className="text-blue-600 hover:underline"
                    >
                      Regenerate Tag
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Auto Tag (e.g. FIN-MON-001)"
                      value={newAsset.asset_tag}
                      onChange={(e) =>
                        setNewAsset({ ...newAsset, asset_tag: e.target.value })
                      }
                      className="p-2 border rounded text-sm bg-white"
                    />
                    <input
                      type="text"
                      placeholder="Serial Number (optional)"
                      value={newAsset.serial_number}
                      onChange={(e) =>
                        setNewAsset({ ...newAsset, serial_number: e.target.value })
                      }
                      className="p-2 border rounded text-sm bg-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isCreatingAsset}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded text-xs font-bold disabled:opacity-50"
                  >
                    {isCreatingAsset ? 'Creating...' : 'Create Asset'}
                  </button>
                </form>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveAdminReq(null);
                  setNewlyCreatedAsset(null);
                }}
                className="px-4 py-2 border rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                disabled={isBusy || !(selectedAssetId || newlyCreatedAsset?.asset_id)}
                onClick={() =>
                  handleApproveAndAssign(
                    activeAdminReq,
                    selectedAssetId || newlyCreatedAsset?.asset_id
                  )
                }
                className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold disabled:opacity-50"
              >
                {isUpdatingReq ? 'Assigning...' : 'Approve & Assign'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;