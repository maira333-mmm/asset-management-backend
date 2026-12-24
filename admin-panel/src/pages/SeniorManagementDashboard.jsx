import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  useGetPendingRequestsQuery,
  useUpdateRequestStatusMutation,
} from '../features/requests/requestsApi';
import AppShell from '../components/layout/AppShell';
import { seniorNav } from '../components/layout/navConfigs';
import {
  PageHeader,
  Panel,
  Table,
  Button,
  StatusPill,
  Textarea,
  Modal,
} from '../components/ui';
import { notify } from '../components/ui/notify';

const SeniorManagementDashboard = () => {
  const location = useLocation();
  const isMain =
    location.pathname === '/senior-management/dashboard' ||
    location.pathname === '/senior-management';

  const { data: pendingRequests, isLoading, refetch } = useGetPendingRequestsQuery(undefined, {
    pollingInterval: 3000,
  });
  const [updateStatus, { isLoading: isUpdating }] = useUpdateRequestStatusMutation();

  const [showModal, setShowModal] = useState(false);
  const [selectedReq, setSelectedReq] = useState(null);
  const [comment, setComment] = useState('');

  const pendingList = Array.isArray(pendingRequests) ? pendingRequests : [];

  const handleDecision = async (approved) => {
    try {
      await updateStatus({
        id: selectedReq.request_id,
        data: {
          status: approved ? 'Approved' : 'Rejected',
          manager_comment:
            comment ||
            (approved ? 'Approved by Senior Management' : 'Rejected by Senior Management'),
        },
      }).unwrap();
      await refetch();
      notify.success(approved ? 'High-cost approved' : 'Request rejected');
      setShowModal(false);
    } catch (err) {
      notify.error(err?.data?.error || 'Failed');
    }
  };

  const columns = [
    { key: 'requester_name', label: 'Requester', className: 'font-semibold' },
    { key: 'category_name', label: 'Category' },
    {
      key: 'reason',
      label: 'Reason',
      render: (r) => <span className="text-muted">{r.reason || '—'}</span>,
    },
    { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
  ];

  return (
    <AppShell nav={seniorNav({ requests: pendingList.length })}>
      {isMain ? (
        <div>
          <PageHeader
            eyebrow="Senior Management"
            title="High-cost approvals"
            description="Approve or reject high-cost purchase requests."
          />

          <Panel
            title="Requests waiting for Senior Management"
            subtitle={isLoading ? 'Loading…' : `${pendingList.length} request(s)`}
          >
            <Table
              columns={columns}
              data={isLoading ? [] : pendingList}
              rowKey={(r) => r.request_id}
              emptyText={isLoading ? 'Loading…' : 'No high-cost requests.'}
              actions={(req) => (
                <Button
                  size="sm"
                  onClick={() => {
                    setSelectedReq(req);
                    setComment('');
                    setShowModal(true);
                  }}
                >
                  Review
                </Button>
              )}
            />
          </Panel>

          <Modal
            open={showModal}
            onClose={() => setShowModal(false)}
            title="High-cost decision"
            description="Approve or reject the high-cost purchase."
          >
            <Textarea
              label="Comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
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

export default SeniorManagementDashboard;