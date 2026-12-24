import React, { useState } from 'react';
import {
  useGetPendingRequestsQuery,
  useUpdateRequestStatusMutation,
  useGetManagerRequestHistoryQuery,
} from '../../features/requests/requestsApi';
import {
  Button,
  Modal,
  PageHeader,
  Panel,
  StatusPill,
  Table,
  Textarea,
  IconCheckCircle,
  IconXCircle,
} from '../../components/ui';
import { formatDate } from '../../utils/format';
import { notify } from '../../components/ui/notify';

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
      `Approved by Manager for ${req.category_name} (Request #${req.request_id}). Forwarded to Asset Admin.`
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
      notify.success('Request approved and forwarded to Asset Admin!');
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to approve');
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

      notify.success('Request Rejected!');
      setShowRejectModal(false);
      setSelectedRejectReq(null);
      setRejectReason('');
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to reject');
    }
  };

  const pendingColumns = [
    { key: 'requester', label: 'Employee', className: 'font-semibold', render: (req) => req.requester_name || req.employee_name },
    { key: 'category_name', label: 'Category' },
    { key: 'reason', label: 'Employee reason', render: (req) => <span className="text-muted">{req.reason || '—'}</span> },
    { key: 'request_date', label: 'Requested', render: (req) => formatDate(req.request_date), className: 'whitespace-nowrap' },
  ];

  const historyColumns = [
    { key: 'requester_name', label: 'Employee', className: 'font-semibold' },
    { key: 'category_name', label: 'Category' },
    { key: 'reason', label: 'Employee reason', render: (req) => <span className="text-muted">{req.reason || '—'}</span> },
    { key: 'status', label: 'Status', render: (req) => <StatusPill status={req.status} /> },
    { key: 'manager_comment', label: 'Your comment', render: (req) => <span className="text-sm text-muted">{req.manager_comment || '—'}</span> },
    { key: 'rm_comment', label: 'Asset Admin comment', render: (req) => <span className="text-sm text-muted">{req.rm_comment || '—'}</span> },
  ];

  const myColumns = [
    { key: 'category_name', label: 'Category', className: 'font-semibold' },
    { key: 'reason', label: 'My reason', render: (req) => <span className="text-muted">{req.reason || '—'}</span> },
    { key: 'request_date', label: 'Date', render: (req) => formatDate(req.request_date), className: 'whitespace-nowrap' },
    { key: 'status', label: 'Status', render: (req) => <StatusPill status={req.status} /> },
    { key: 'rm_comment', label: 'Asset Admin comment', render: (req) => <span className="text-sm text-muted">{req.rm_comment || '—'}</span> },
  ];

  const pendingList = Array.isArray(pendingRequests) ? pendingRequests : [];

  return (
    <div>
      <PageHeader
        eyebrow="Manager"
        title="Team requests"
        description="Approve or reject asset requests from your team. Approved requests go to the Asset Admin."
      />

      <Panel
        className="mb-6"
        title="Waiting for you"
        subtitle={isPendingLoading ? 'Loading…' : `${pendingList.length} request${pendingList.length === 1 ? '' : 's'} from your team`}
      >
        <Table
          columns={pendingColumns}
          data={isPendingLoading ? [] : pendingList}
          rowKey={(req) => req.request_id}
          emptyText={isPendingLoading ? 'Loading…' : 'No pending requests.'}
          actions={(req) => (
            <>
              <Button size="sm" variant="success" icon={IconCheckCircle} onClick={() => openApproveModal(req)}>
                Approve
              </Button>
              <Button size="sm" variant="danger-ghost" icon={IconXCircle} onClick={() => openRejectModal(req)}>
                Reject
              </Button>
            </>
          )}
        />
      </Panel>

      <Panel className="mb-6" title="Team requests history" subtitle="Requests from your team that you have approved or rejected.">
        <Table
          columns={historyColumns}
          data={isHistoryLoading ? [] : teamHistory}
          rowKey={(req) => req.request_id}
          emptyText={isHistoryLoading ? 'Loading history…' : 'No team request history yet.'}
        />
      </Panel>

      <Panel title="My own requests" subtitle="Requests you made for yourself to the Asset Admin.">
        <Table
          columns={myColumns}
          data={isHistoryLoading ? [] : myHistory}
          rowKey={(req) => req.request_id}
          emptyText={isHistoryLoading ? 'Loading…' : "You haven't made any requests for yourself yet."}
        />
      </Panel>

      {/* APPROVE MODAL */}
      <Modal
        open={showApproveModal}
        onClose={() => {
          setShowApproveModal(false);
          setSelectedApproveReq(null);
        }}
        title="Approve request"
        description={`This request will be forwarded to the Asset Admin for category ${selectedApproveReq?.category_name || ''}.`}
      >
        <form onSubmit={handleApproveSubmit}>
          <Textarea label="Your note (for Asset Admin)" value={approveComment} onChange={(e) => setApproveComment(e.target.value)} />
          <div className="mt-4 flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowApproveModal(false);
                setSelectedApproveReq(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="success" disabled={isUpdating}>
              {isUpdating ? 'Approving…' : 'Confirm approve'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* REJECT MODAL */}
      <Modal
        open={showRejectModal}
        onClose={() => {
          setShowRejectModal(false);
          setSelectedRejectReq(null);
        }}
        title="Reject request"
        description="The employee will see your reason."
      >
        <form onSubmit={handleRejectSubmit}>
          <Textarea label="Reason for rejection" required value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} autoFocus />
          <div className="mt-4 flex justify-end gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setShowRejectModal(false);
                setSelectedRejectReq(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={isUpdating}>
              {isUpdating ? 'Rejecting…' : 'Confirm reject'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ManagerRequestsPage;