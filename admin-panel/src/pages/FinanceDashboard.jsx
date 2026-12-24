import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  useGetPendingRequestsQuery,
  useUpdateRequestStatusMutation,
} from '../features/requests/requestsApi';
import AppShell from '../components/layout/AppShell';
import { financeNav } from '../components/layout/navConfigs';
import {
  PageHeader,
  Panel,
  Table,
  Button,
  StatusPill,
  Textarea,
  Input,
  Modal,
} from '../components/ui';
import { notify } from '../components/ui/notify';
import { formatDate } from '../utils/format';

const FinanceDashboard = () => {
  const location = useLocation();
  const isMain = location.pathname === '/finance/dashboard' || location.pathname === '/finance';

  const { data: pendingRequests, isLoading, refetch } = useGetPendingRequestsQuery(undefined, {
    pollingInterval: 3000,
  });
  const [updateStatus, { isLoading: isUpdating }] = useUpdateRequestStatusMutation();

  const [showModal, setShowModal] = useState(false);
  const [selectedReq, setSelectedReq] = useState(null);
  const [comment, setComment] = useState('');
  const [cost, setCost] = useState('');

  const pendingList = Array.isArray(pendingRequests) ? pendingRequests : [];

  const openReview = (req) => {
    setSelectedReq(req);
    setComment('');
    // Prefill with Procurement's estimate (if provided)
    setCost(req.cost ? String(req.cost) : '');
    setShowModal(true);
  };

  const handleDecision = async (approved) => {
    const finalCost =
      cost !== '' && cost !== null && cost !== undefined
        ? Number(cost)
        : Number(selectedReq?.cost || 0);

    try {
      await updateStatus({
        id: selectedReq.request_id,
        data: {
          status: approved ? 'Approved' : 'Rejected',
          manager_comment:
            comment || (approved ? 'Budget approved by Finance' : 'Rejected by Finance'),
          cost: finalCost,
        },
      }).unwrap();
      await refetch();
      notify.success(approved ? 'Budget approved' : 'Request rejected');
      setShowModal(false);
    } catch (err) {
      notify.error(err?.data?.error || 'Failed');
    }
  };

  const columns = [
    { key: 'requester_name', label: 'Requester', className: 'font-semibold' },
    { key: 'department_name', label: 'Department', render: (r) => r.department_name || '—' },
    { key: 'category_name', label: 'Category' },
    {
      key: 'reason',
      label: 'Reason',
      render: (r) => <span className="text-muted">{r.reason || '—'}</span>,
    },
    {
      key: 'cost',
      label: 'Estimate (Rs.)',
      render: (r) =>
        Number(r.cost) > 0 ? (
          <span className="font-semibold tabular-nums">Rs. {r.cost}</span>
        ) : (
          '—'
        ),
    },
    { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
    {
      key: 'request_date',
      label: 'Requested',
      render: (r) => formatDate(r.request_date),
      className: 'whitespace-nowrap',
    },
  ];

  return (
    <AppShell nav={financeNav({ requests: pendingList.length })}>
      {isMain ? (
        <div>
          <PageHeader
            eyebrow="Finance Manager"
            title="Budget approvals"
            description="Review Procurement's estimate. Low cost → Approved to buy. High cost → Senior Management."
          />

          <Panel
            title="Requests waiting for budget check"
            subtitle={isLoading ? 'Loading…' : `${pendingList.length} request(s)`}
          >
            <Table
              columns={columns}
              data={isLoading ? [] : pendingList}
              rowKey={(r) => r.request_id}
              emptyText={isLoading ? 'Loading…' : 'No requests waiting for Finance.'}
              actions={(req) => (
                <Button size="sm" onClick={() => openReview(req)}>
                  Review budget
                </Button>
              )}
            />
          </Panel>

          <Modal
            open={showModal}
            onClose={() => setShowModal(false)}
            title="Budget decision"
            description="Low cost → Approved to buy. High cost → Senior Management."
          >
            <dl className="mb-5 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2 rounded-lg bg-canvas p-4 text-sm">
              <dt className="text-muted">Requester</dt>
              <dd className="font-semibold">{selectedReq?.requester_name}</dd>
              <dt className="text-muted">Department</dt>
              <dd>{selectedReq?.department_name || '—'}</dd>
              <dt className="text-muted">Category</dt>
              <dd>{selectedReq?.category_name}</dd>
              <dt className="text-muted">Employee reason</dt>
              <dd>{selectedReq?.reason || '—'}</dd>
              <dt className="text-muted">Procurement estimate</dt>
              <dd className="font-semibold">
                {Number(selectedReq?.cost) > 0
                  ? `Rs. ${selectedReq.cost}`
                  : 'Not provided by Procurement'}
              </dd>
            </dl>

            <Textarea
              label="Comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Budget note (optional)"
            />
            <Input
              label="Estimated cost (Rs.) — editable"
              type="number"
              min="0"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              placeholder="Enter amount"
              hint="Prefilled from Procurement. You can adjust if needed."
            />
            <div className="mt-4 flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => handleDecision(false)}
                disabled={isUpdating}
              >
                Reject
              </Button>
              <Button
                variant="success"
                onClick={() => handleDecision(true)}
                disabled={isUpdating}
              >
                Approve
              </Button>
            </div>
          </Modal>
        </div>
      ) : (
        <Outlet />
      )}
    </AppShell>
  );
};

export default FinanceDashboard;