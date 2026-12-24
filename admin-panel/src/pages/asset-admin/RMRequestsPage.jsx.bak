import React, { useState } from 'react';
import {
  useGetPendingRequestsQuery,
  useUpdateRequestStatusMutation,
} from '../../features/requests/requestsApi';
import { useGetAvailableAssetsQuery } from '../../features/assignments/assignmentsApi';
import { useGetCategoriesQuery } from '../../features/categories/categoriesApi';
import { useGetEmployeesQuery } from '../../features/employees/employeesApi';
import { useGetDepartmentsQuery } from '../../features/departments/departmentsApi';
import {
  useSendAdminRequestMutation,
  useGetMyAdminRequestsQuery,
} from '../../features/adminRequests/adminRequestsApi';
import {
  useGetFinesQuery,
  useIssueFineMutation,
} from '../../features/history/historyApi';

const buildFixedEmployeeMessage = (reqItem, categoryName, pendingList = []) => {
  const targetReq = reqItem || pendingList[0] || null;
  const empName =
    targetReq?.requester_name ||
    targetReq?.employee_name ||
    targetReq?.name ||
    'Employee';
  const catLabel = categoryName || targetReq?.category_name || 'Asset';

  return `Asset needed for employee: ${empName} (${catLabel}). Please assign from central inventory.`;
};

const getAssetDisplayName = (asset) => {
  const tag = String(asset?.asset_tag || '').toUpperCase();
  const cat = String(asset?.category_name || '').trim().toLowerCase();

  if (tag.includes('MACBOOK')) return 'MacBook';
  if (tag.includes('LAP') || cat.includes('laptop')) return 'Laptop';
  if (tag.includes('PROJ') || cat.includes('projector')) return 'Projector';
  if (tag.includes('MON') || cat.includes('monitor')) return 'Monitor';
  if (tag.includes('CHAIR') || cat === 'chairs') return 'Chair';
  if (tag.includes('DESK') || cat === 'desks') return 'Desk';
  if (cat === 'furniture') return 'Furniture';
  if (cat === 'electronics') return 'Electronics';

  return asset?.category_name || asset?.asset_tag || 'Laptop';
};

const RMRequestsPage = () => {
  const { data: pendingRequests, isLoading } = useGetPendingRequestsQuery(undefined, {
    pollingInterval: 3000,
  });
  const { data: availableAssets } = useGetAvailableAssetsQuery(undefined, {
    pollingInterval: 3000,
  });
  const { data: categories } = useGetCategoriesQuery();
  const { data: employees } = useGetEmployeesQuery(undefined, { pollingInterval: 3000 });
  const { data: departments } = useGetDepartmentsQuery(undefined, { pollingInterval: 3000 });
  const [updateStatus] = useUpdateRequestStatusMutation();

  const [sendAdminRequest] = useSendAdminRequestMutation();
  const { data: adminRequests } = useGetMyAdminRequestsQuery(undefined, {
    pollingInterval: 3000,
  });

  const { data: finesData } = useGetFinesQuery(undefined, {
    pollingInterval: 3000,
  });
  const [issueFine, { isLoading: isIssuingFine }] = useIssueFineMutation();

  const [showModal, setShowModal] = useState(false);
  const [selectedReq, setSelectedReq] = useState(null);
  const [selectedAssetId, setSelectedAssetId] = useState('');
  const [rmComment, setRmComment] = useState('');

  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminCategoryId, setAdminCategoryId] = useState('');
  const [fixedMessage, setFixedMessage] = useState('');
  const [extraReason, setExtraReason] = useState('');

  const [showFineModal, setShowFineModal] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [fineAmount, setFineAmount] = useState('');
  const [fineReason, setFineReason] = useState('');

  const currentEmployeeId = localStorage.getItem('employee_id');
  const currentUser = (employees || []).find(
    (e) => String(e.employee_id) === String(currentEmployeeId)
  );
  const rmDepartmentId = currentUser?.department_id || localStorage.getItem('department_id') || '';

  const deptMap = new Map(
    (departments || []).map((d) => [String(d.department_id), d.department_name || ''])
  );

  const getEmpDeptName = (emp) =>
    emp?.department_name || deptMap.get(String(emp?.department_id)) || 'General';

  const currentUserDeptName =
    currentUser?.department_name ||
    deptMap.get(String(rmDepartmentId)) ||
    'Not Assigned';

  const currentManagerName =
    currentUser?.name || localStorage.getItem('name') || 'Reporting Manager';

  const departmentEmployees = (employees || []).filter(
    (emp) => rmDepartmentId && String(emp.department_id) === String(rmDepartmentId)
  );

  const fineLogs = (Array.isArray(finesData) ? finesData : []).map((f) => ({
    id: f.fine_id,
    title: `Fine (Rs. ${f.amount}) for ${f.employee_name || 'Employee'} (${
      f.employee_department_name || currentUserDeptName
    }) — Issued by ${f.issued_by_name || currentManagerName}`,
    details: `Employee: ${f.employee_name || '-'} | Dept: ${
      f.employee_department_name || currentUserDeptName
    } | Amount: Rs. ${f.amount} | Reason: ${f.reason || '-'}`,
  }));

  const isCategoryAvailableInDept = (categoryId) => {
    if (!categoryId || !Array.isArray(availableAssets)) return false;
    return availableAssets.some(
      (asset) =>
        String(asset.category_id) === String(categoryId) &&
        String(asset.status || 'Available').trim().toLowerCase() === 'available'
    );
  };

  const openAdminRequestModal = (reqItem = null) => {
    const baseReq = reqItem || pendingRequests?.[0] || null;
    const matchedCategory =
      categories?.find((c) => String(c.category_id) === String(baseReq?.category_id)) ||
      categories?.[0] ||
      null;

    const initialCatId = baseReq?.category_id || matchedCategory?.category_id || '';
    const initialCatName = matchedCategory?.category_name || baseReq?.category_name || 'Asset';

    setSelectedReq(baseReq);
    setAdminCategoryId(initialCatId);
    setFixedMessage(buildFixedEmployeeMessage(baseReq, initialCatName, pendingRequests));
    setExtraReason('');
    setShowAdminModal(true);
  };

  const handleAdminCategoryChange = (e) => {
    const nextCatId = e.target.value;
    setAdminCategoryId(nextCatId);
    const matchedCategory = categories?.find((c) => String(c.category_id) === String(nextCatId));
    setFixedMessage(
      buildFixedEmployeeMessage(selectedReq, matchedCategory?.category_name, pendingRequests)
    );
  };

  const handleApprove = async (e) => {
    e.preventDefault();
    if (!selectedAssetId) {
      alert('Please select an asset to assign');
      return;
    }
    try {
      await updateStatus({
        id: selectedReq.request_id,
        data: { status: 'Approved', manager_comment: rmComment, asset_id: selectedAssetId },
      }).unwrap();

      alert('Request Approved & Asset Assigned!');
      setShowModal(false);
    } catch (err) {
      alert(err?.data?.error || 'Failed');
    }
  };

  const handleReject = async (id) => {
    const reason = window.prompt('Enter rejection reason:');
    if (reason !== null) {
      try {
        await updateStatus({
          id,
          data: { status: 'Rejected', manager_comment: reason },
        }).unwrap();
        alert('Rejected!');
      } catch (err) {
        alert(err?.data?.error || 'Failed to reject request');
      }
    }
  };

  const handleAdminRequest = async (e) => {
    e.preventDefault();
    if (!adminCategoryId) {
      alert('Please select a category');
      return;
    }

    if (isCategoryAvailableInDept(adminCategoryId)) {
      alert(
        'An asset in this category already exists as available in your department. You cannot request it from Admin—please select and assign it from your available department assets.'
      );
      return;
    }

    const combinedReason = extraReason.trim()
      ? `${fixedMessage} | Additional Reason: ${extraReason.trim()}`
      : fixedMessage;

    try {
      await sendAdminRequest({
        category_id: adminCategoryId,
        reason: combinedReason,
        request_id: selectedReq?.request_id || null,
        employee_id: selectedReq?.employee_id || null,
      }).unwrap();

      alert('Request sent to Admin!');
      setShowAdminModal(false);
      setExtraReason('');
    } catch (err) {
      alert(err?.data?.error || 'Failed');
    }
  };

  const handleIssueFine = async (e) => {
    e.preventDefault();
    if (!selectedEmployeeId || !fineAmount) {
      alert('Please select a department member and enter fine amount');
      return;
    }

    try {
      await issueFine({
        employee_id: selectedEmployeeId,
        amount: Number(fineAmount),
        reason: fineReason.trim() || '-',
      }).unwrap();

      setSelectedEmployeeId('');
      setFineAmount('');
      setFineReason('');
      setShowFineModal(false);
      alert('Fine issued and saved.');
    } catch (err) {
      alert(err?.data?.error || 'Failed to issue fine');
    }
  };

  return (
    <div className="p-6 relative">
      <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Manager Requests</h1>
          <p className="text-sm text-gray-500">
            Department: <strong>{currentUserDeptName}</strong>
          </p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              setSelectedEmployeeId('');
              setShowFineModal(true);
            }}
            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 font-semibold"
          >
            + Issue Fine
          </button>
          <button
            type="button"
            onClick={() => openAdminRequestModal(pendingRequests?.[0] || null)}
            className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 font-semibold"
          >
            + Request Asset from Admin
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 mb-6">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Requester</th>
              <th className="p-4 font-semibold text-gray-600">Category</th>
              <th className="p-4 font-semibold text-gray-600">Employee Reason</th>
              <th className="p-4 font-semibold text-gray-600">Manager Comment</th>
              <th className="p-4 font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan="5" className="p-4 text-center">Loading...</td></tr>
            ) : pendingRequests?.length === 0 ? (
              <tr><td colSpan="5" className="p-6 text-center text-gray-500">No pending requests.</td></tr>
            ) : (
              pendingRequests?.map((req) => (
                <tr key={req.request_id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{req.requester_name}</td>
                  <td className="p-4">{req.category_name}</td>
                  <td className="p-4 italic">"{req.reason || '-'}"</td>
                  <td className="p-4 text-sm text-gray-500 italic">{req.manager_comment ? `"${req.manager_comment}"` : '-'}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedReq(req);
                        setSelectedAssetId('');
                        setRmComment('Approved by Reporting Manager');
                        setShowModal(true);
                      }}
                      className="bg-green-600 text-white px-3 py-1 rounded mr-2"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(req.request_id)}
                      className="bg-red-600 text-white px-3 py-1 rounded"
                    >
                      Reject
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* My Admin Requests */}
      {adminRequests?.length > 0 && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 mb-6">
          <div className="p-4 bg-orange-50 border-b">
            <h2 className="font-bold text-orange-800">My Requests to Admin</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-4 font-semibold text-gray-600">Category</th>
                <th className="p-4 font-semibold text-gray-600">Reason</th>
                <th className="p-4 font-semibold text-gray-600">Status</th>
                <th className="p-4 font-semibold text-gray-600">Admin Comment</th>
              </tr>
            </thead>
            <tbody>
              {adminRequests.map((ar) => (
                <tr key={ar.request_id} className="border-b hover:bg-gray-50">
                  <td className="p-4">{ar.category_name}</td>
                  <td className="p-4 italic">"{ar.reason || '-'}"</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-bold ${
                        ar.status === 'Approved'
                          ? 'bg-green-100 text-green-700'
                          : ar.status === 'Rejected'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {ar.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-500 italic">{ar.admin_comment ? `"${ar.admin_comment}"` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Fine Updates & History */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 mb-6">
        <div className="p-4 bg-red-50 border-b">
          <h2 className="font-bold text-red-800">Fine Updates &amp; History</h2>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Fine Update</th>
              <th className="p-4 font-semibold text-gray-600">Details</th>
            </tr>
          </thead>
          <tbody>
            {fineLogs.length === 0 ? (
              <tr>
                <td colSpan="2" className="p-6 text-center text-gray-500">
                  No fine updates yet.
                </td>
              </tr>
            ) : (
              fineLogs.map((fineItem, index) => (
                <tr key={fineItem.id ?? index} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{fineItem.title}</td>
                  <td className="p-4 text-sm text-gray-600">{fineItem.details || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* APPROVE MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Approve & Assign Asset</h2>
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm"><strong>For:</strong> {selectedReq?.requester_name}</p>
              <p className="text-sm"><strong>Category:</strong> {selectedReq?.category_name}</p>
              <p className="text-sm"><strong>Employee Reason:</strong> "{selectedReq?.reason || '-'}"</p>
            </div>
            <form onSubmit={handleApprove}>
              <label htmlFor="approveAssetSelect" className="block text-sm mb-2 font-semibold">
                Select Asset to Assign
              </label>
              <select
                id="approveAssetSelect"
                name="asset_id"
                autoComplete="off"
                required
                value={selectedAssetId}
                onChange={(e) => setSelectedAssetId(e.target.value)}
                className="w-full p-2 border rounded-lg mb-4"
              >
                <option value="">-- Choose Asset --</option>
                {availableAssets?.length === 0 && (
                  <option disabled value="">No assets available in your department — request from Admin</option>
                )}
                {availableAssets?.map((asset) => (
                  <option key={asset.asset_id} value={asset.asset_id}>
                    {getAssetDisplayName(asset)}
                  </option>
                ))}
              </select>

              <label htmlFor="rmCommentTextarea" className="block text-sm mb-2 font-semibold">
                Your Comment (RM)
              </label>
              <textarea
                id="rmCommentTextarea"
                name="manager_comment"
                autoComplete="off"
                value={rmComment}
                onChange={(e) => setRmComment(e.target.value)}
                className="w-full p-2 border rounded-lg mb-4 h-20"
              />

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold">Confirm Approve</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN REQUEST MODAL */}
      {showAdminModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Request Asset from Admin</h2>
            <p className="text-sm text-gray-600 mb-4">Admin will assign an asset from central inventory to your department.</p>
            <form onSubmit={handleAdminRequest}>
              <label htmlFor="adminCategorySelect" className="block text-sm font-semibold mb-2">
                Category
              </label>
              <select
                id="adminCategorySelect"
                name="category_id"
                autoComplete="off"
                required
                value={adminCategoryId}
                onChange={handleAdminCategoryChange}
                className="w-full p-2 border rounded-lg mb-4"
              >
                <option value="">-- Select Category --</option>
                {categories?.map((c) => (
                  <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
                ))}
              </select>

              <label htmlFor="adminFixedMessageInput" className="block text-sm font-semibold mb-2">
                Auto Message (Unchanged)
              </label>
              <input
                id="adminFixedMessageInput"
                name="fixed_message"
                autoComplete="off"
                type="text"
                readOnly
                value={fixedMessage}
                className="w-full p-2 rounded-lg mb-4 border bg-gray-100 text-gray-700 text-sm"
              />

              <label htmlFor="adminExtraReasonTextarea" className="block text-sm font-semibold mb-2">
                Extra Reason (Optional)
              </label>
              <textarea
                id="adminExtraReasonTextarea"
                name="extra_reason"
                autoComplete="off"
                value={extraReason}
                onChange={(e) => setExtraReason(e.target.value)}
                className="w-full p-2 rounded-lg mb-4 h-20 border"
                placeholder="Write any additional reason below..."
              />

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowAdminModal(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-orange-600 text-white rounded-lg font-bold">Send Request</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ISSUE FINE MODAL */}
      {showFineModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-1">Issue Fine</h2>
            <p className="text-xs text-gray-500 mb-4">
              Department: <strong>{currentUserDeptName}</strong>
            </p>
            <form onSubmit={handleIssueFine}>
              <label htmlFor="finedEmployeeSelect" className="block text-sm font-semibold mb-2">
                {currentUserDeptName} Members
              </label>
              <select
                id="finedEmployeeSelect"
                name="employee_id"
                autoComplete="off"
                required
                value={selectedEmployeeId}
                onChange={(e) => setSelectedEmployeeId(e.target.value)}
                className="w-full p-2 border rounded-lg mb-3"
              >
                <option value="">-- Select Member --</option>
                {departmentEmployees.map((emp) => (
                  <option key={emp.employee_id} value={emp.employee_id}>
                    {emp.name} ({getEmpDeptName(emp)})
                    {emp.designation ? ` — ${emp.designation}` : ''}
                  </option>
                ))}
              </select>

              <label htmlFor="fineAmountInput" className="block text-sm font-semibold mb-2">
                Fine Amount
              </label>
              <input
                id="fineAmountInput"
                name="fineAmount"
                autoComplete="off"
                type="number"
                required
                value={fineAmount}
                onChange={(e) => setFineAmount(e.target.value)}
                className="w-full p-2 border rounded-lg mb-3"
                placeholder="Enter amount"
              />

              <label htmlFor="fineReasonTextarea" className="block text-sm font-semibold mb-2">
                Reason
              </label>
              <textarea
                id="fineReasonTextarea"
                name="fineReason"
                autoComplete="off"
                value={fineReason}
                onChange={(e) => setFineReason(e.target.value)}
                className="w-full p-2 border rounded-lg mb-4 h-20"
                placeholder="Reason for fine..."
              />

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowFineModal(false)}
                  className="px-4 py-2 border rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isIssuingFine}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold disabled:opacity-50"
                >
                  {isIssuingFine ? 'Submitting...' : 'Submit Fine'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RMRequestsPage;