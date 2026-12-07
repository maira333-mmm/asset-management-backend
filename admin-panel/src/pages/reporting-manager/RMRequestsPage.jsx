import React, { useState, useMemo } from 'react';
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
  useGetHistoryQuery,
  useGetFinesQuery,
  useIssueFineMutation,
} from '../../features/history/historyApi';

const getRequesterLabel = (reqItem) =>
  reqItem?.requester_name ||
  reqItem?.employee_name ||
  reqItem?.name ||
  `User #${reqItem?.employee_id || ''}`;

const getReqCategoryLabel = (reqItem, fallbackName = 'Asset') =>
  reqItem?.category_name || reqItem?.asset_name || fallbackName;

const buildFixedEmployeeMessage = (reqItem, categoryName) => {
  const catLabel = getReqCategoryLabel(reqItem, categoryName || 'Asset');
  if (reqItem) {
    return `Asset needed for ${getRequesterLabel(reqItem)} (${catLabel}). Please assign from central inventory.`;
  }
  return `Asset needed for department (${catLabel}). Please assign from central inventory.`;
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

  return asset?.category_name || asset?.asset_tag || 'Asset';
};

const RMRequestsPage = () => {
  const { data: pendingRequests, isLoading } = useGetPendingRequestsQuery(undefined, {
    pollingInterval: 3000,
  });
  const { data: requestHistory, refetch: refetchRequestHistory } = useGetHistoryQuery(
    undefined,
    { pollingInterval: 3000 }
  );
  const { data: availableAssets } = useGetAvailableAssetsQuery(undefined, {
    pollingInterval: 3000,
  });
  const { data: categories } = useGetCategoriesQuery();
  const { data: employees } = useGetEmployeesQuery(undefined, { pollingInterval: 3000 });
  const { data: departments } = useGetDepartmentsQuery(undefined, { pollingInterval: 3000 });
  const [updateStatus] = useUpdateRequestStatusMutation();

  const [sendAdminRequest] = useSendAdminRequestMutation();
  const {
    data: adminRequests,
    refetch: refetchMyAdminRequests,
  } = useGetMyAdminRequestsQuery(undefined, {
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
  const [selectedAdminTargetReqId, setSelectedAdminTargetReqId] = useState('');
  const [fixedMessage, setFixedMessage] = useState('');
  const [extraReason, setExtraReason] = useState('');
  const [sentRequestIds, setSentRequestIds] = useState([]);
  const [recentActivityMap, setRecentActivityMap] = useState({});

  const [showFineModal, setShowFineModal] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [fineAmount, setFineAmount] = useState('');
  const [fineReason, setFineReason] = useState('');

  const recordActivity = (keys, timestamp = Date.now()) => {
    setRecentActivityMap((prev) => {
      const next = { ...prev };
      keys.filter(Boolean).forEach((k) => {
        next[String(k)] = timestamp;
      });
      return next;
    });
  };

  const getItemActivityTime = (item) => {
    const keys = [
      item?.request_id,
      item?.source_request_id,
      item?.fine_id,
      item?.target_employee_id && item?.category_id
        ? `${item.target_employee_id}::${item.category_id}`
        : null,
      item?.employee_id && item?.category_id
        ? `${item.employee_id}::${item.category_id}`
        : null,
    ].filter(Boolean);

    let maxLocal = 0;
    keys.forEach((k) => {
      if (recentActivityMap[String(k)] && recentActivityMap[String(k)] > maxLocal) {
        maxLocal = recentActivityMap[String(k)];
      }
    });

    if (maxLocal > 0) return maxLocal;

    const rawDate = item?.updated_at || item?.created_at || item?.request_date || item?.issued_at;
    const parsed = rawDate ? Date.parse(rawDate) : NaN;
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const sortLatestFirst = (list) => {
    if (!Array.isArray(list)) return [];
    return [...list].sort((a, b) => getItemActivityTime(b) - getItemActivityTime(a));
  };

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

  const matchingCategoryAssets = useMemo(() => {
    if (!selectedReq?.category_id || !Array.isArray(availableAssets)) return [];
    return availableAssets.filter(
      (asset) =>
        String(asset.category_id) === String(selectedReq.category_id) &&
        String(asset.status || 'Available').trim().toLowerCase() === 'available'
    );
  }, [selectedReq, availableAssets]);

  const alreadySentMeta = useMemo(() => {
    const bySourceId = new Set(sentRequestIds.map(String));
    const byEmpAndCat = new Set();

    if (Array.isArray(adminRequests)) {
      adminRequests.forEach((ar) => {
        const st = String(ar.status || '').trim().toLowerCase();
        if (st === 'rejected' || st === 'cancelled') return;

        if (ar.source_request_id) {
          bySourceId.add(String(ar.source_request_id));
        }
        if (ar.target_employee_id && ar.category_id) {
          byEmpAndCat.add(`${String(ar.target_employee_id)}::${String(ar.category_id)}`);
        }
      });
    }

    return { bySourceId, byEmpAndCat };
  }, [adminRequests, sentRequestIds]);

  const isRequestAlreadySent = (reqItem) => {
    if (!reqItem) return false;
    if (reqItem.request_id && alreadySentMeta.bySourceId.has(String(reqItem.request_id))) {
      return true;
    }
    if (reqItem.employee_id && reqItem.category_id) {
      const key = `${String(reqItem.employee_id)}::${String(reqItem.category_id)}`;
      if (alreadySentMeta.byEmpAndCat.has(key)) {
        return true;
      }
    }
    return false;
  };

  const allUnsentPendingRequests = useMemo(() => {
    if (!Array.isArray(pendingRequests)) return [];
    return sortLatestFirst(pendingRequests.filter((r) => !isRequestAlreadySent(r)));
  }, [pendingRequests, alreadySentMeta, recentActivityMap]);

  const orderedAdminRequests = useMemo(
    () => sortLatestFirst(adminRequests),
    [adminRequests, recentActivityMap]
  );

  const orderedRequestHistory = useMemo(
    () => sortLatestFirst(Array.isArray(requestHistory) ? requestHistory : []),
    [requestHistory, recentActivityMap]
  );

  const fineLogs = useMemo(
    () =>
      sortLatestFirst(finesData).map((f) => ({
        id: f.fine_id,
        title: `Fine (Rs. ${f.amount}) for ${f.employee_name || 'Employee'} (${
          f.employee_department_name || currentUserDeptName
        }) — Issued by ${f.issued_by_name || currentManagerName}`,
        details: `Employee: ${f.employee_name || '-'} | Dept: ${
          f.employee_department_name || currentUserDeptName
        } | Amount: Rs. ${f.amount} | Reason: ${f.reason || '-'}`,
      })),
    [finesData, currentUserDeptName, currentManagerName, recentActivityMap]
  );

  const isCategoryAvailableInDept = (categoryId) => {
    if (!categoryId || !Array.isArray(availableAssets)) return false;
    return availableAssets.some(
      (asset) =>
        String(asset.category_id) === String(categoryId) &&
        String(asset.status || 'Available').trim().toLowerCase() === 'available'
    );
  };

  const applySelectedAdminTarget = (targetReq) => {
    if (!targetReq) {
      setSelectedReq(null);
      setAdminCategoryId('');
      setSelectedAdminTargetReqId('');
      setFixedMessage('');
      return;
    }

    const matchedCategory =
      categories?.find((c) => String(c.category_id) === String(targetReq.category_id)) || null;
    const catId = targetReq.category_id || matchedCategory?.category_id || '';
    const catName = matchedCategory?.category_name || targetReq.category_name || 'Asset';

    setSelectedReq(targetReq);
    setAdminCategoryId(catId);
    setSelectedAdminTargetReqId(String(targetReq.request_id));
    setFixedMessage(buildFixedEmployeeMessage(targetReq, catName));
  };

  const openAdminRequestModal = (reqItem = null) => {
    const initialTarget =
      (reqItem && !isRequestAlreadySent(reqItem) ? reqItem : null) ||
      allUnsentPendingRequests[0] ||
      null;

    applySelectedAdminTarget(initialTarget);
    setExtraReason('');
    setShowAdminModal(true);
  };

  const handleTargetRequestChange = (e) => {
    const chosenId = e.target.value;
    const foundReq =
      allUnsentPendingRequests.find((r) => String(r.request_id) === String(chosenId)) || null;
    applySelectedAdminTarget(foundReq);
  };

  const handleApprove = async (e) => {
    e.preventDefault();
    if (!selectedAssetId) {
      alert('Please select a matching asset to assign');
      return;
    }

    const chosenAsset = matchingCategoryAssets.find(
      (a) => String(a.asset_id) === String(selectedAssetId)
    );
    if (!chosenAsset) {
      alert('Selected asset does not match the requested category. Category cannot be changed.');
      return;
    }

    try {
      await updateStatus({
        id: selectedReq.request_id,
        data: { status: 'Approved', manager_comment: rmComment, asset_id: selectedAssetId },
      }).unwrap();

      recordActivity([
        selectedReq.request_id,
        selectedReq.employee_id && selectedReq.category_id
          ? `${selectedReq.employee_id}::${selectedReq.category_id}`
          : null,
      ]);

      await refetchRequestHistory();
      alert('Request Approved & Matching Asset Assigned!');
      setShowModal(false);
    } catch (err) {
      alert(err?.data?.error || 'Failed');
    }
  };

  const handleReject = async (reqRowOrId) => {
    const targetObj =
      typeof reqRowOrId === 'object' && reqRowOrId !== null
        ? reqRowOrId
        : (pendingRequests || []).find((r) => String(r.request_id) === String(reqRowOrId)) || {
            request_id: reqRowOrId,
          };

    const reason = window.prompt('Enter rejection reason (optional):');
    if (reason !== null) {
      const trimmed = reason.trim();
      const rmCommentText = trimmed
        ? `Rejected by Reporting Manager (${trimmed})`
        : 'Rejected by Reporting Manager';

      try {
        await updateStatus({
          id: targetObj.request_id,
          data: { status: 'Rejected', manager_comment: rmCommentText },
        }).unwrap();

        recordActivity([
          targetObj.request_id,
          targetObj.employee_id && targetObj.category_id
            ? `${targetObj.employee_id}::${targetObj.category_id}`
            : null,
        ]);

        await Promise.all([refetchMyAdminRequests(), refetchRequestHistory()]);
        alert('Rejected by Reporting Manager!');
      } catch (err) {
        alert(err?.data?.error || 'Failed to reject request');
      }
    }
  };

  const handleAdminRequest = async (e) => {
    e.preventDefault();
    const targetItem =
      selectedReq ||
      allUnsentPendingRequests.find(
        (r) => String(r.request_id) === String(selectedAdminTargetReqId)
      ) ||
      null;

    const effectiveCatId = adminCategoryId || targetItem?.category_id || '';
    if (!effectiveCatId) {
      alert('Please select a pending request');
      return;
    }

    if (isCategoryAvailableInDept(effectiveCatId)) {
      alert(
        'An asset in this category already exists as available in your department. You cannot request it from Admin—please select and assign it from your available department assets.'
      );
      return;
    }

    const combinedReason = extraReason.trim()
      ? `${fixedMessage} | Additional Reason: ${extraReason.trim()}`
      : fixedMessage;

    try {
      const created = await sendAdminRequest({
        category_id: effectiveCatId,
        reason: combinedReason,
        request_id: targetItem?.request_id || null,
        employee_id: targetItem?.employee_id || null,
      }).unwrap();

      if (targetItem?.request_id) {
        setSentRequestIds((prev) =>
          prev.includes(targetItem.request_id) ? prev : [...prev, targetItem.request_id]
        );
      }

      recordActivity([
        created?.data?.request_id,
        targetItem?.request_id,
        targetItem?.employee_id && effectiveCatId
          ? `${targetItem.employee_id}::${effectiveCatId}`
          : null,
      ]);

      await refetchMyAdminRequests();

      alert('Request sent to Admin!');
      setExtraReason('');
      setShowAdminModal(false);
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
      const res = await issueFine({
        employee_id: selectedEmployeeId,
        amount: Number(fineAmount),
        reason: fineReason.trim() || '-',
      }).unwrap();

      recordActivity([res?.fine_id || res?.data?.fine_id]);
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
            onClick={() => openAdminRequestModal(allUnsentPendingRequests[0] || null)}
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
                      onClick={() => handleReject(req)}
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

      {orderedAdminRequests.length > 0 && (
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
              {orderedAdminRequests.map((ar) => (
                <tr key={ar.request_id} className="border-b hover:bg-gray-50">
                  <td className="p-4">{ar.category_name}</td>
                  <td className="p-4 italic">"{ar.reason || '-'}"</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-bold ${
                        ar.status === 'Approved'
                          ? 'bg-green-100 text-green-700'
                          : ar.status === 'Rejected' || ar.status === 'Cancelled'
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

      {orderedRequestHistory.length > 0 && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 mb-6">
          <div className="p-4 bg-blue-50 border-b">
            <h2 className="font-bold text-blue-800">Processed Requests History</h2>
          </div>
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="p-4 font-semibold text-gray-600">Requester</th>
                <th className="p-4 font-semibold text-gray-600">Category</th>
                <th className="p-4 font-semibold text-gray-600">Status</th>
                <th className="p-4 font-semibold text-gray-600">RM Comment</th>
              </tr>
            </thead>
            <tbody>
              {orderedRequestHistory.map((item) => (
                <tr key={item.request_id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{item.requester_name}</td>
                  <td className="p-4">{item.category_name}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-bold ${
                        item.status === 'Approved_By_RM'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-600 italic">
                    {item.rm_comment || item.manager_comment || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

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
              <p className="text-sm"><strong>Category (Unchanged):</strong> {selectedReq?.category_name}</p>
              <p className="text-sm"><strong>Employee Reason:</strong> "{selectedReq?.reason || '-'}"</p>
            </div>
            <form onSubmit={handleApprove}>
              <label htmlFor="approveAssetSelect" className="block text-sm mb-2 font-semibold">
                Select {selectedReq?.category_name || 'Matching'} Asset to Assign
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
                <option value="">-- Choose {selectedReq?.category_name || 'Asset'} --</option>
                {matchingCategoryAssets.length === 0 && (
                  <option disabled value="">
                    No available {selectedReq?.category_name || 'category'} assets — request from Admin
                  </option>
                )}
                {matchingCategoryAssets.map((asset) => (
                  <option key={asset.asset_id} value={asset.asset_id}>
                    {getAssetDisplayName(asset)} ({asset.asset_tag || asset.asset_id})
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
              <label htmlFor="adminTargetRequestSelect" className="block text-sm font-semibold mb-2">
                Pending Requests ({allUnsentPendingRequests.length})
              </label>
              <select
                id="adminTargetRequestSelect"
                name="target_request"
                autoComplete="off"
                required
                value={selectedAdminTargetReqId}
                onChange={handleTargetRequestChange}
                className="w-full p-2 border rounded-lg mb-4"
              >
                <option value="">-- Select Request --</option>
                {allUnsentPendingRequests.map((r) => (
                  <option key={r.request_id} value={String(r.request_id)}>
                    {getRequesterLabel(r)} — {getReqCategoryLabel(r)} ("{r.reason || '-'}")
                  </option>
                ))}
              </select>

              <label htmlFor="adminCategorySelect" className="block text-sm font-semibold mb-2">
                Category (Unchanged)
              </label>
              <select
                id="adminCategorySelect"
                name="category_id"
                autoComplete="off"
                required
                disabled
                value={adminCategoryId}
                onChange={() => {}}
                className="w-full p-2 border rounded-lg mb-4 bg-gray-100 text-gray-700 cursor-not-allowed"
              >
                <option value="">-- Category Locked to Selected Request --</option>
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
                <button
                  type="submit"
                  disabled={!selectedAdminTargetReqId}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg font-bold disabled:opacity-50"
                >
                  Send Request
                </button>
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