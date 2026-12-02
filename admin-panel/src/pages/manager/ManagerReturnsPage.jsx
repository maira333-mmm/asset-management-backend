import React, { useState } from 'react';
import {
  useGetPendingReturnsQuery,
  useGetTeamReturnsQuery,
  useUpdateReturnStatusMutation,
} from '../../features/returns/returnsApi';

const ManagerReturnsPage = () => {
  const { data: pendingReturns, isLoading } = useGetPendingReturnsQuery();
  const { data: teamReturns = [], isLoading: isTeamReturnsLoading } = useGetTeamReturnsQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateReturnStatusMutation();

  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [actionType, setActionType] = useState('Available');
  const [comment, setComment] = useState('');

  const openAcceptModal = (returnItem) => {
    setSelectedReturn(returnItem);
    if (returnItem.condition === 'Damaged') setActionType('Under Maintenance');
    else if (returnItem.condition === 'Needs Repair') setActionType('Under Maintenance');
    else setActionType('Available');
    setComment('');
    setShowAcceptModal(true);
  };

  const handleAcceptSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateStatus({
        id: selectedReturn.return_id,
        data: {
          status: 'Approved',
          manager_action: actionType,
          manager_comment:
            comment || `Asset condition checked by Manager. Suggested status: ${actionType}`,
        },
      }).unwrap();
      alert('Return checked! Forwarded to Reporting Manager for final approval & fine.');
      setShowAcceptModal(false);
    } catch (err) {
      alert(err?.data?.error || 'Failed to update');
    }
  };

  const handleReject = async (id) => {
    if (window.confirm('Reject this return? Asset will remain with the employee.')) {
      try {
        await updateStatus({
          id,
          data: { status: 'Rejected', manager_comment: 'Return rejected by manager' },
        }).unwrap();
        alert('Return Rejected!');
      } catch (err) {
        alert(err?.data?.error || 'Failed to update');
      }
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      Pending: 'bg-yellow-100 text-yellow-700',
      Approved_By_Manager: 'bg-blue-100 text-blue-700',
      Approved_By_RM: 'bg-green-100 text-green-700',
      Completed: 'bg-green-100 text-green-700',
      Rejected: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const teamReturnHistory = Array.isArray(teamReturns) ? teamReturns : [];

  return (
    <div className="p-6 relative">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Return Requests</h1>

      {/* PENDING RETURNS */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 mb-8">
        <div className="p-4 bg-gray-50 border-b">
          <h2 className="font-bold text-gray-700">Pending Returns (Team)</h2>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Employee</th>
              <th className="p-4 font-semibold text-gray-600">Asset</th>
              <th className="p-4 font-semibold text-gray-600">Condition</th>
              <th className="p-4 font-semibold text-gray-600">Reason</th>
              <th className="p-4 font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="5" className="p-4 text-center">Loading...</td>
              </tr>
            ) : pendingReturns?.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-6 text-center text-gray-500">
                  No pending return requests.
                </td>
              </tr>
            ) : (
              pendingReturns?.map((ret) => (
                <tr key={ret.return_id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-gray-800">{ret.employee_name}</td>
                  <td className="p-4">
                    {ret.category_name} - {ret.asset_tag}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-bold ${
                        ret.condition === 'Good'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {ret.condition}
                    </span>
                  </td>
                  <td className="p-4 text-gray-600">{ret.reason || '-'}</td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() => openAcceptModal(ret)}
                      disabled={isUpdating}
                      className="bg-green-600 text-white px-3 py-1 rounded mr-2 hover:bg-green-700 disabled:opacity-50"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReject(ret.return_id)}
                      disabled={isUpdating}
                      className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700 disabled:opacity-50"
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

      {/* TEAM RETURN & FINE RECORD */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 mb-8">
        <div className="p-4 bg-gray-50 border-b">
          <h2 className="font-bold text-gray-700">Team Returns & Fines Record</h2>
        </div>
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Employee</th>
              <th className="p-4 font-semibold text-gray-600">Asset</th>
              <th className="p-4 font-semibold text-gray-600">Condition & Reason</th>
              <th className="p-4 font-semibold text-gray-600">Fine</th>
              <th className="p-4 font-semibold text-gray-600">Status</th>
            </tr>
          </thead>
          <tbody>
            {isTeamReturnsLoading ? (
              <tr>
                <td colSpan="5" className="p-4 text-center">Loading...</td>
              </tr>
            ) : teamReturnHistory.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-6 text-center text-gray-500">
                  No team return or fine records yet.
                </td>
              </tr>
            ) : (
              teamReturnHistory.map((ret) => (
                <tr key={ret.return_id} className="border-b hover:bg-gray-50 transition-colors">
                  <td className="p-4 font-medium text-gray-800">{ret.employee_name}</td>
                  <td className="p-4">
                    {ret.category_name} - {ret.asset_tag}
                  </td>
                  <td className="p-4 text-sm text-gray-600">
                    <div className="font-semibold text-gray-800">{ret.condition || '-'}</div>
                    <div>{ret.reason || '-'}</div>
                  </td>
                  <td className="p-4 font-bold">
                    {Number(ret.fine_amount) > 0 ? (
                      <span className="text-red-600">
                        Rs. {ret.fine_amount} {ret.fine_paid ? '(Paid)' : '(Unpaid)'}
                      </span>
                    ) : (
                      <span className="text-gray-500">No Fine</span>
                    )}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusBadge(
                        ret.status
                      )}`}
                    >
                      {ret.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ACCEPT MODAL */}
      {showAcceptModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Accept Return</h2>
            <form onSubmit={handleAcceptSubmit}>
              <label className="block text-sm font-semibold mb-2">
                Asset Next Status (Suggested to RM)
              </label>
              <select
                value={actionType}
                onChange={(e) => setActionType(e.target.value)}
                className="w-full p-2 border rounded-lg mb-4"
              >
                <option value="Available">Return to Inventory (Available)</option>
                <option value="Under Maintenance">Send to Maintenance (Damaged / Needs Repair)</option>
                <option value="Retired">Retire Asset (Completely Broken)</option>
              </select>

              <label className="block text-sm font-semibold mb-2">Manager's Note (for RM)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full p-2 border rounded-lg mb-4 h-20"
                placeholder="e.g., Screen is broken, suggest fine..."
              />

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAcceptModal(false)}
                  className="px-4 py-2 border rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdating}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 disabled:opacity-50"
                >
                  {isUpdating ? 'Processing...' : 'Accept & Forward to RM'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagerReturnsPage;