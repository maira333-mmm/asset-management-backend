import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  useGetPendingRequestsQuery,
  useUpdateRequestStatusMutation,
  useGetHistoryQuery,
} from '../features/requests/requestsApi';
import { useGetVendorsQuery } from '../features/vendors/vendorsApi';
import AppShell from '../components/layout/AppShell';
import { procurementNav } from '../components/layout/navConfigs';
import {
  PageHeader, Panel, Table, Button, StatusPill, Textarea, Input, Select, Modal,
} from '../components/ui';
import { notify } from '../components/ui/notify';
import { formatDate } from '../utils/format';

const ProcurementDashboard = () => {
  const location = useLocation();
  const isMain =
    location.pathname === '/procurement/dashboard' || location.pathname === '/procurement';

  const { data: pendingRequests, isLoading, refetch } = useGetPendingRequestsQuery(undefined, {
    pollingInterval: 3000,
  });
  const { data: historyData, refetch: refetchHistory } = useGetHistoryQuery(undefined, {
    pollingInterval: 3000,
  });
  const { data: vendors } = useGetVendorsQuery();
  const [updateStatus, { isLoading: isUpdating }] = useUpdateRequestStatusMutation();

  // Quotes modal
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteReq, setQuoteReq] = useState(null);
  const [comment, setComment] = useState('');
  const [cost, setCost] = useState('');

  // Order modal
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderReq, setOrderReq] = useState(null);
  const [vendorId, setVendorId] = useState('');
  const [orderComment, setOrderComment] = useState('');

  const pendingList = Array.isArray(pendingRequests) ? pendingRequests : [];
  const historyList = Array.isArray(historyData) ? historyData : [];

  const handleForward = async (e) => {
    e.preventDefault();
    if (!cost || Number(cost) <= 0) {
      notify.warning('Please enter a valid estimated cost');
      return;
    }
    try {
      await updateStatus({
        id: quoteReq.request_id,
        data: {
          status: 'ForwardToFinance',
          manager_comment: comment || 'Quotes collected by Procurement',
          cost: Number(cost),
        },
      }).unwrap();
      await Promise.all([refetch(), refetchHistory()]);
      notify.success('Sent to Finance Manager with estimate');
      setShowQuoteModal(false);
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to forward');
    }
  };

  const handleOrder = async (e) => {
    e.preventDefault();
    if (!vendorId) {
      notify.warning('Please select a vendor');
      return;
    }
    try {
      await updateStatus({
        id: orderReq.request_id,
        data: {
          status: 'Ordered',
          vendor_id: vendorId,
          manager_comment: orderComment || 'Order placed with vendor',
        },
      }).unwrap();
      await Promise.all([refetch(), refetchHistory()]);
      notify.success('Order placed');
      setShowOrderModal(false);
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to order');
    }
  };

  const pendingColumns = [
    { key: 'requester_name', label: 'Requester', className: 'font-semibold' },
    { key: 'department_name', label: 'Department', render: (r) => r.department_name || '—' },
    { key: 'category_name', label: 'Category' },
    { key: 'reason', label: 'Reason', render: (r) => <span className="text-muted">{r.reason || '—'}</span> },
    { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
    { key: 'request_date', label: 'Requested', render: (r) => formatDate(r.request_date), className: 'whitespace-nowrap' },
  ];

  const historyColumns = [
    { key: 'requester_name', label: 'Requester', className: 'font-semibold' },
    { key: 'department_name', label: 'Department', render: (r) => r.department_name || '—' },
    { key: 'category_name', label: 'Category' },
    {
      key: 'cost',
      label: 'Estimate (Rs.)',
      render: (r) => (Number(r.cost) > 0 ? <span className="font-semibold tabular-nums">Rs. {r.cost}</span> : '—'),
    },
    { key: 'status', label: 'Status', render: (r) => <StatusPill status={r.status} /> },
    {
      key: 'rm_comment',
      label: 'Procurement comment',
      render: (r) => <span className="text-sm text-muted">{r.rm_comment || r.manager_comment || '—'}</span>,
    },
    { key: 'request_date', label: 'Requested', render: (r) => formatDate(r.request_date), className: 'whitespace-nowrap' },
  ];

  return (
    <AppShell nav={procurementNav({ requests: pendingList.length })}>
      {isMain ? (
        <div>
          <PageHeader
            eyebrow="Procurement"
            title="Out-of-stock requests"
            description="Collect quotes (estimate) → Finance → (Senior) → order from vendor."
          />

          <Panel
            className="mb-6"
            title="Requests needing Procurement"
            subtitle={isLoading ? 'Loading…' : `${pendingList.length} request(s)`}
          >
            <Table
              columns={pendingColumns}
              data={isLoading ? [] : pendingList}
              rowKey={(r) => r.request_id}
              emptyText={isLoading ? 'Loading…' : 'No requests needing procurement.'}
              actions={(req) => (
                <>
                  {req.status === 'Pending_Procurement' && (
                    <Button
                      size="sm"
                      onClick={() => {
                        setQuoteReq(req);
                        setComment('Quotes collected by Procurement');
                        setCost('');
                        setShowQuoteModal(true);
                      }}
                    >
                      Collect quotes
                    </Button>
                  )}
                  {req.status === 'Approved_to_Buy' && (
                    <Button
                      size="sm"
                      variant="success"
                      onClick={() => {
                        setOrderReq(req);
                        setVendorId('');
                        setOrderComment('Order placed with vendor');
                        setShowOrderModal(true);
                      }}
                    >
                      Place order
                    </Button>
                  )}
                </>
              )}
            />
          </Panel>

          <Panel
            title="Procurement history"
            subtitle={historyList.length > 0 ? `${historyList.length} record(s)` : 'No history yet.'}
          >
            <Table
              columns={historyColumns}
              data={historyList}
              rowKey={(r) => r.request_id}
              emptyText="No procurement history yet."
            />
          </Panel>

          {/* QUOTES MODAL */}
          <Modal
            open={showQuoteModal}
            onClose={() => setShowQuoteModal(false)}
            title="Collect quotes & forward"
            description="Enter the estimated cost (quotes) and forward to Finance Manager."
          >
            <form onSubmit={handleForward}>
              <Textarea
                label="Quote details / comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
              <Input
                label="Estimated cost (Rs.) *"
                type="number"
                min="1"
                required
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                placeholder="Enter amount"
              />
              <div className="mt-4 flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setShowQuoteModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating ? 'Sending…' : 'Forward to Finance'}
                </Button>
              </div>
            </form>
          </Modal>

          {/* ORDER MODAL */}
          <Modal
            open={showOrderModal}
            onClose={() => setShowOrderModal(false)}
            title="Order from vendor"
            description="Select the vendor and place the order."
          >
            <form onSubmit={handleOrder}>
              <Select
                label="Vendor"
                required
                value={vendorId}
                onChange={(e) => setVendorId(e.target.value)}
              >
                <option value="">Select vendor</option>
                {(vendors || []).map((v) => (
                  <option key={v.vendor_id} value={v.vendor_id}>
                    {v.vendor_name}
                  </option>
                ))}
              </Select>
              <Textarea
                label="Order comment"
                value={orderComment}
                onChange={(e) => setOrderComment(e.target.value)}
              />
              <div className="mt-4 flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setShowOrderModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="success" disabled={isUpdating}>
                  {isUpdating ? 'Ordering…' : 'Place order'}
                </Button>
              </div>
            </form>
          </Modal>
        </div>
      ) : (
        <Outlet />
      )}
    </AppShell>
  );
};

export default ProcurementDashboard;