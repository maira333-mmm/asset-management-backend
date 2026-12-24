import React, { useEffect, useState } from 'react';
import {
  useGetMyRequestsQuery,
  useMarkRequestsAsReadMutation,
} from '../../features/requests/requestsApi';
import { PageHeader, Panel, StatusPill, Table, Tabs } from '../../components/ui';
import { formatDate } from '../../utils/format';

const APPROVED_STATUSES = new Set(['Assigned', 'In_Use', 'Approved_By_RM']);

const STEP_LABEL = {
  Pending: 'Waiting for Manager',
  Approved_By_Manager: 'Waiting for Asset Admin',
  Pending_Procurement: 'Waiting for Procurement',
  Pending_Finance: 'Waiting for Finance',
  Pending_Senior_Management: 'Waiting for Senior Management',
  Approved_to_Buy: 'Approved — ordering',
  Ordered: 'Ordered — waiting for delivery',
  Ready_to_Assign: 'Ready to assign',
  Assigned: 'Assigned — confirm receipt',
  In_Use: 'In use',
  Approved_By_RM: 'Approved',
  Rejected: 'Rejected',
};

const EmployeeRequestsPage = () => {
  const { data: myRequests, isLoading, refetch } = useGetMyRequestsQuery();
  const [markAsRead] = useMarkRequestsAsReadMutation();

  useEffect(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (myRequests && myRequests.length > 0) {
      const hasUnreadReject = myRequests.some(
        (r) => r.status === 'Rejected' && r.is_read === false
      );
      if (hasUnreadReject) {
        markAsRead();
      }
    }
  }, [myRequests, markAsRead]);

  const [tab, setTab] = useState('all');
  const list = Array.isArray(myRequests) ? myRequests : [];

  const groupOf = (r) => {
    if (r.status === 'Rejected') return 'rejected';
    if (APPROVED_STATUSES.has(r.status)) return 'approved';
    return 'open';
  };
  const countOf = (g) => list.filter((r) => groupOf(r) === g).length;
  const rows = tab === 'all' ? list : list.filter((r) => groupOf(r) === tab);

  const columns = [
    { key: 'category_name', label: 'Category', className: 'font-semibold' },
    {
      key: 'reason',
      label: 'My reason',
      render: (req) => <span className="text-muted">{req.reason || '—'}</span>,
    },
    {
      key: 'request_date',
      label: 'Date',
      render: (req) => formatDate(req.request_date),
      className: 'whitespace-nowrap',
    },
    {
      key: 'status',
      label: 'Status',
      render: (req) => (
        <StatusPill status={req.status}>
          {STEP_LABEL[req.status] || undefined}
        </StatusPill>
      ),
    },
    {
      key: 'manager_comment',
      label: "Manager's comment",
      render: (req) => (
        <span className="text-sm text-muted">{req.manager_comment || '—'}</span>
      ),
    },
    {
      key: 'asset_admin_comment',
      label: "Asset Admin's comment",
      render: (req) => (
        <span className="text-sm text-muted">
          {req.asset_admin_comment || req.rm_comment || '—'}
        </span>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="My workspace"
        title="My requests"
        description="Every asset you asked for and where it is in the approval chain: your manager first, then the Asset Admin."
      />

      <Panel
        title="Asset requests"
        subtitle={
          isLoading
            ? 'Loading…'
            : `${list.length} request${list.length === 1 ? '' : 's'} in total`
        }
        toolbar={
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { value: 'all', label: 'All', count: list.length },
              { value: 'open', label: 'In progress', count: countOf('open') },
              { value: 'approved', label: 'Approved', count: countOf('approved') },
              { value: 'rejected', label: 'Rejected', count: countOf('rejected') },
            ]}
          />
        }
      >
        <Table
          columns={columns}
          data={isLoading ? [] : rows}
          rowKey={(req) => req.request_id}
          emptyText={
            isLoading ? 'Loading requests…' : "You haven't made any requests yet."
          }
        />
      </Panel>
    </div>
  );
};

export default EmployeeRequestsPage;

