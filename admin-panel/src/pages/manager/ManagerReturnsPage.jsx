import React, { useState } from 'react';
import {
  useGetPendingReturnsQuery,
  useGetTeamReturnsQuery,
  useUpdateReturnStatusMutation,
} from '../../features/returns/returnsApi';
import {
  Button,
  Modal,
  PageHeader,
  Panel,
  StatusPill,
  Table,
  Textarea,
  Select,
  IconCheckCircle,
  IconXCircle,
} from '../../components/ui';
import { formatDate } from '../../utils/format';
import { notify } from '../../components/ui/notify';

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
      notify.success('Return checked! Forwarded to Reporting Manager for final approval & fine.');
      setShowAcceptModal(false);
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to update');
    }
  };

  const handleReject = async (id) => {
    if (window.confirm('Reject this return? Asset will remain with the employee.')) {
      try {
        await updateStatus({
          id,
          data: { status: 'Rejected', manager_comment: 'Return rejected by manager' },
        }).unwrap();
        notify.success('Return Rejected!');
      } catch (err) {
        notify.error(err?.data?.error || 'Failed to update');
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

  const pendingList = Array.isArray(pendingReturns) ? pendingReturns : [];
  const conditionPill = (condition) => (
    <StatusPill tone={condition === 'Good' ? 'success' : condition ? 'danger' : 'neutral'}>{condition || '—'}</StatusPill>
  );
  const assetCell = (ret) => (
    <div>
      <p className="font-medium">{ret.asset_tag}</p>
      <p className="text-xs text-muted">{ret.category_name}</p>
    </div>
  );

  const pendingColumns = [
    { key: 'employee_name', label: 'Employee', className: 'font-semibold' },
    { key: 'asset', label: 'Asset', render: assetCell },
    { key: 'condition', label: 'Condition', render: (ret) => conditionPill(ret.condition) },
    { key: 'reason', label: 'Reason', render: (ret) => <span className="text-muted">{ret.reason || '—'}</span> },
    { key: 'return_date', label: 'Requested', render: (ret) => formatDate(ret.return_date), className: 'whitespace-nowrap' },
  ];

  const historyColumns = [
    { key: 'employee_name', label: 'Employee', className: 'font-semibold' },
    { key: 'asset', label: 'Asset', render: assetCell },
    {
      key: 'condition',
      label: 'Condition & reason',
      render: (ret) => (
        <div className="flex flex-col gap-1">
          {conditionPill(ret.condition)}
          <span className="text-sm text-muted">{ret.reason || '—'}</span>
        </div>
      ),
    },
    {
      key: 'fine',
      label: 'Fine',
      render: (ret) =>
        Number(ret.fine_amount) > 0 ? (
          <div>
            <p className="font-semibold text-danger tabular-nums">Rs. {ret.fine_amount}</p>
            <StatusPill status={ret.fine_paid ? 'Paid' : 'Unpaid'} />
          </div>
        ) : (
          <span className="text-muted">No fine</span>
        ),
    },
    { key: 'status', label: 'Status', render: (ret) => <StatusPill status={ret.status} /> },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Manager"
        title="Return requests"
        description="Check assets your team wants to return, then forward them to the Reporting Manager for the final decision and any fine."
      />

      <Panel
        className="mb-6"
        title="Waiting for you"
        subtitle={isLoading ? 'Loading…' : `${pendingList.length} return${pendingList.length === 1 ? '' : 's'} to check`}
      >
        <Table
          columns={pendingColumns}
          data={isLoading ? [] : pendingList}
          rowKey={(ret) => ret.return_id}
          emptyText={isLoading ? 'Loading…' : 'No pending return requests.'}
          actions={(ret) => (
            <>
              <Button size="sm" variant="success" icon={IconCheckCircle} onClick={() => openAcceptModal(ret)} disabled={isUpdating}>
                Accept
              </Button>
              <Button size="sm" variant="danger-ghost" icon={IconXCircle} onClick={() => handleReject(ret.return_id)} disabled={isUpdating}>
                Reject
              </Button>
            </>
          )}
        />
      </Panel>

      <Panel title="Team returns & fines" subtitle="Everything your team has returned, with any fines.">
        <Table
          columns={historyColumns}
          data={isTeamReturnsLoading ? [] : teamReturnHistory}
          rowKey={(ret) => ret.return_id}
          emptyText={isTeamReturnsLoading ? 'Loading…' : 'No team return or fine records yet.'}
        />
      </Panel>

      <Modal
        open={showAcceptModal}
        onClose={() => setShowAcceptModal(false)}
        title="Accept return"
        description={
          selectedReturn
            ? `${selectedReturn.employee_name} is returning ${selectedReturn.asset_tag} (${selectedReturn.condition || 'condition not given'}).`
            : undefined
        }
      >
        <form onSubmit={handleAcceptSubmit}>
          <Select label="Asset next status (suggested to RM)" value={actionType} onChange={(e) => setActionType(e.target.value)}>
            <option value="Available">Return to inventory (Available)</option>
            <option value="Under Maintenance">Send to maintenance (Damaged / Needs repair)</option>
            <option value="Retired">Retire asset (Completely broken)</option>
          </Select>
          <Textarea
            label="Manager's note (for RM)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="e.g. Screen is broken, suggest fine…"
          />
          <div className="mt-4 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAcceptModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="success" disabled={isUpdating}>
              {isUpdating ? 'Processing…' : 'Accept & forward to RM'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManagerReturnsPage;
