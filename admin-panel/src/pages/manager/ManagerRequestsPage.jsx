import React, { useState } from 'react';
import {
  useGetPendingRequestsQuery,
  useUpdateRequestStatusMutation,
  useGetManagerRequestHistoryQuery,
} from '../../features/requests/requestsApi';

const ManagerRequestsPage = () => {
  const { data: pendingRequests, isLoading: isPendingLoading } = useGetPendingRequestsQuery();
  const { data: historyData, isLoading: isHistoryLoading } = useGetManagerRequestHistoryQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateRequestStatusMutation();

  const teamHistory = historyData?.teamRequests || [];
  const myHistory = historyData?.myRequests || [];

  const [showApproveModal, setShowApproveModal] = useState(false);
  const [selectedApproveReq, setSelectedApproveReq] = useState(null);
  const [approveComment, setApproveComment] = useState('');

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [selectedRejectReq, setSelectedRejectReq] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const openApproveModal = (req) => {
    setSelectedApproveReq(req);
    setApproveComment(
      `Approved by Manager for ${req.category_name} (Request #${req.request_id}). Forwarded to Reporting Manager.`
    );
    setShowApproveModal(true);
  };

  const handleApproveSubmit = async (e) => {
    e.preventDefault();
    if (!selectedApproveReq) return;

    const reqSnapshot = selectedApproveReq;
    const commentSnapshot = approveComment;

    try {
      await updateStatus({
        id: reqSnapshot.request_id,
        data: {
          status: 'Approved',
          manager_comment: commentSnapshot,
        },
      }).unwrap();

      setShowApproveModal(false);
      setSelectedApproveReq(null);
      setApproveComment('');
      alert('Request approved and forwarded to Reporting Manager!');
    } catch (err) {
      alert(err?.data?.error || 'Failed to approve');
    }
  };

  const openRejectModal = (req) => {
    setSelectedRejectReq(req);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRejectReq) return;

    try {
      await updateStatus({
        id: selectedRejectReq.request_id,
        data: {
          status: 'Rejected',
          manager_comment: rejectReason,
        },
      }).unwrap();

      alert('Request Rejected!');
      setShowRejectModal(false);
      setSelectedRejectReq(null);
      setRejectReason('');
    } catch (err) {
      alert(err?.data?.error || 'Failed to reject');
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      Pending: 'bg-yellow-100 text-yellow-700',
      Approved_By_Manager: 'bg-blue-100 text-blue-700',
      Approved_By_RM: 'bg-green-100 text-green-700',
      Rejected: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className="p-6 relative">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Team Asset Requests</h1>

      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8 border border-gray-100">
        <div className="p-4 bg-gray-50 border-b">
          <h2 className="font-bold text-gray-700">Pending Requests (Team)</h2>
        </div>
        <table className="w-full text-left">
          <thead className="bg-white border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Employee</th>
              <th className="p-4 font-semibold text-gray-600">Category</th>
              <th className="p-4 font-semibold text-gray-600">Employee Reason</th>
              <th className="p-4 font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isPendingLoading ? (
              <tr>
                <td colSpan="4" className="p-4 text-center">Loading...</td>
              </tr>
            ) : pendingRequests?.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-6 text-center text-gray-500">No pending requests.</td>
              </tr>
            ) : (
              pendingRequests?.map((req) => (
                <tr key={req.request_id} className="border-b hover:bg-gray-50">
                  <td className="p-4">{req.requester_name || req.employee_name}</td>
                  <td className="p-4">{req.category_name}</td>
                  <td className="p-4">{req.reason || '-'}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => openApproveModal(req)}
                      className="bg-green-600 text-white px-3 py-1 rounded mr-2 hover:bg-green-700"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => openRejectModal(req)}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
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

      <div className="bg-white rounded-xl shadow-md overflow-hidden mb-8 border border-gray-100">
        <div className="p-4 bg-blue-50 border-b">
          <h2 className="font-bold text-blue-800">Team Requests History</h2>
          <p className="text-xs text-blue-600 mt-1">
            Requests from your team members that you have approved or rejected.
          </p>
        </div>
        <table className="w-full text-left">
          <thead className="bg-white border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Employee</th>
              <th className="p-4 font-semibold text-gray-600">Category</th>
              <th className="p-4 font-semibold text-gray-600">Employee Reason</th>
              <th className="p-4 font-semibold text-gray-600">Status</th>
              <th className="p-4 font-semibold text-gray-600">Your Comment</th>
              <th className="p-4 font-semibold text-gray-600">RM Comment</th>
            </tr>
          </thead>
          <tbody>
            {isHistoryLoading ? (
              <tr>
                <td colSpan="6" className="p-4 text-center">Loading history...</td>
              </tr>
            ) : teamHistory.length === 0 ? (
              <tr>
                <td colSpan="6" className="p-6 text-center text-gray-500">No team request history found.</td>
              </tr>
            ) : (
              teamHistory.map((req) => (
                <tr key={req.request_id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium text-gray-800">{req.requester_name}</td>
                  <td className="p-4 text-gray-600">{req.category_name}</td>
                  <td className="p-4 text-gray-600 italic">"{req.reason || '-'}"</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusBadge(req.status)}`}>
                      {req.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-500 italic">
                    {req.manager_comment ? `"${req.manager_comment}"` : '-'}
                  </td>
                  <td className="p-4 text-sm text-gray-500 italic">
                    {req.rm_comment ? `"${req.rm_comment}"` : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        <div className="p-4 bg-purple-50 border-b">
          <h2 className="font-bold text-purple-800">My Own Requests (To RM)</h2>
          <p className="text-xs text-purple-600 mt-1">
            Requests you made for yourself to the Reporting Manager.
          </p>
        </div>
        <table className="w-full text-left">
          <thead className="bg-white border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Category</th>
              <th className="p-4 font-semibold text-gray-600">My Reason</th>
              <th className="p-4 font-semibold text-gray-600">Date</th>
              <th className="p-4 font-semibold text-gray-600">Status</th>
              <th className="p-4 font-semibold text-gray-600">RM Comment</th>
            </tr>
          </thead>
          <tbody>
            {isHistoryLoading ? (
              <tr>
                <td colSpan="5" className="p-4 text-center">Loading...</td>
              </tr>
            ) : myHistory.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-6 text-center text-gray-500">
                  You haven&apos;t made any requests for yourself yet.
                </td>
              </tr>
            ) : (
              myHistory.map((req) => (
                <tr key={req.request_id} className="border-b hover:bg-gray-50">
                  <td className="p-4 text-gray-600">{req.category_name}</td>
                  <td className="p-4 text-gray-600 italic">"{req.reason || '-'}"</td>
                  <td className="p-4 text-gray-600">{new Date(req.request_date).toLocaleDateString()}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusBadge(req.status)}`}>
                      {req.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-500 italic">
                    {req.rm_comment ? `"${req.rm_comment}"` : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showApproveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Approve Request</h2>
            <form onSubmit={handleApproveSubmit}>
              <p className="text-sm text-gray-600 mb-4">
                This request will be forwarded to the Reporting Manager for category{' '}
                <strong>{selectedApproveReq?.category_name}</strong>.
              </p>
              <label className="block text-sm font-semibold mb-2">Your Note (For RM)</label>
              <textarea
                value={approveComment}
                onChange={(e) => setApproveComment(e.target.value)}
                className="w-full p-2 border rounded-lg mb-4 h-20 focus:outline-none focus:ring-2 focus:ring-green-400"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowApproveModal(false);
                    setSelectedApproveReq(null);
                  }}
                  className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 disabled:opacity-50"
                >
                  {isUpdating ? 'Approving...' : 'Confirm Approve'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Reject Request</h2>
            <form onSubmit={handleRejectSubmit}>
              <label className="block text-sm font-semibold mb-2">Reason for Rejection</label>
              <textarea
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full p-2 border rounded-lg mb-4 h-24 focus:outline-none focus:ring-2 focus:ring-red-400"
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowRejectModal(false);
                    setSelectedRejectReq(null);
                  }}
                  className="px-4 py-2 text-gray-600 border rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 disabled:opacity-50"
                >
                  {isUpdating ? 'Rejecting...' : 'Confirm Reject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerRequestsPage;
