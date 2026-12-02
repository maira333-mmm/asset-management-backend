import React, { useState } from 'react';
import { useGetPendingReturnsQuery, useUpdateReturnStatusMutation } from '../../features/returns/returnsApi';

const RMReturnsPage = () => {
  const { data: pendingReturns, isLoading } = useGetPendingReturnsQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateReturnStatusMutation();

  const [showModal, setShowModal] = useState(false);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [actionType, setActionType] = useState('Available');
  const [comment, setComment] = useState('');
  const [fine, setFine] = useState(0);

  const handleAccept = async (e) => {
    e.preventDefault();
    try {
      await updateStatus({ 
        id: selectedReturn.return_id, 
        data: { 
          status: 'Approved', 
          manager_action: actionType, 
          manager_comment: comment || `Asset returned - Condition: ${actionType}`,
          fine_amount: fine 
        } 
      }).unwrap();
      alert(`Return Accepted. ${fine > 0 ? `Fine of Rs. ${fine} applied to employee.` : 'No fine applied.'}`);
      setShowModal(false);
    } catch (err) {
      alert(err?.data?.error || 'Failed to update');
    }
  };

  return (
    <div className="p-6 relative">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Returns & Fines</h1>
      
      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-4 font-semibold text-gray-600">Employee</th>
              <th className="p-4 font-semibold text-gray-600">Asset</th>
              <th className="p-4 font-semibold text-gray-600">Condition</th>
              <th className="p-4 font-semibold text-gray-600">Manager's Comment</th>
              <th className="p-4 font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan="5" className="p-4 text-center">Loading...</td></tr>
            ) : pendingReturns?.length === 0 ? (
              <tr><td colSpan="5" className="p-6 text-center text-gray-500">No pending returns.</td></tr>
            ) : (
              pendingReturns?.map(ret => (
                <tr key={ret.return_id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{ret.employee_name}</td>
                  <td className="p-4">{ret.category_name} - {ret.asset_tag}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${ret.condition === 'Good' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {ret.condition}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-500 italic">
                    {ret.manager_comment ? `"${ret.manager_comment}"` : '-'}
                  </td>
                  <td className="p-4">
                    <button onClick={() => { 
                      setSelectedReturn(ret); 
                      setActionType(ret.condition === 'Good' ? 'Available' : 'Under Maintenance');
                      setFine(0); setComment('');
                      setShowModal(true); 
                    }} className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700">Process Return</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PROCESS RETURN MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Process Return & Apply Fine</h2>
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm"><strong>Employee:</strong> {selectedReturn?.employee_name}</p>
              <p className="text-sm"><strong>Asset:</strong> {selectedReturn?.category_name} - {selectedReturn?.asset_tag}</p>
              <p className="text-sm"><strong>Condition:</strong> {selectedReturn?.condition}</p>
              <p className="text-sm text-gray-600 italic mt-1">Manager says: "{selectedReturn?.manager_comment}"</p>
            </div>
            <form onSubmit={handleAccept}>
              <label className="block text-sm font-semibold mb-2">Asset Next Status</label>
              <select value={actionType} onChange={(e) => setActionType(e.target.value)} className="w-full p-2 border rounded-lg mb-4">
                <option value="Available">Available (Good condition)</option>
                <option value="Under Maintenance">Under Maintenance (Damaged)</option>
                <option value="Retired">Retired (Broken)</option>
              </select>

              <label className="block text-sm font-semibold mb-2">Fine Amount (Rs.)</label>
              <input 
                type="number" 
                value={fine} 
                onChange={(e) => setFine(Number(e.target.value))} 
                className="w-full p-2 border rounded-lg mb-4" 
                min="0" 
                placeholder="0"
              />

              <label className="block text-sm font-semibold mb-2">Your Comment (RM)</label>
              <textarea 
                value={comment} 
                onChange={(e) => setComment(e.target.value)} 
                className="w-full p-2 border rounded-lg mb-4 h-20"
                placeholder="Reason for fine/status..."
              ></textarea>

              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg hover:bg-gray-100">Cancel</button>
                <button type="submit" disabled={isUpdating} className="px-4 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 disabled:opacity-50">
                  {isUpdating ? 'Processing...' : 'Confirm & Apply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RMReturnsPage;