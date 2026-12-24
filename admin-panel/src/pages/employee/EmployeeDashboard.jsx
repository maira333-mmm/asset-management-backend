import React, { useState, useMemo } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useGetMyAssetsQuery } from '../../features/assignments/assignmentsApi';
import { useGetAssetsQuery } from '../../features/assets/assetsApi';
import {
  useCreateRequestMutation,
  useGetMyRequestsQuery,
  useConfirmReceiptMutation,
} from '../../features/requests/requestsApi';
import { useGetCategoriesQuery } from '../../features/categories/categoriesApi';
import { useGetEmployeesQuery } from '../../features/employees/employeesApi';
import { useGetDepartmentsQuery } from '../../features/departments/departmentsApi';
import {
  useCreateReturnRequestMutation,
  usePayFineMutation,
  useGetMyReturnsQuery,
} from '../../features/returns/returnsApi';
import { useGetFinesQuery } from '../../features/history/historyApi';
import AppShell from '../../components/layout/AppShell';
import { employeeNav } from '../../components/layout/navConfigs';
import {
  Button, Card, Input, Modal, PageHeader, Panel, Select, StatCard,
  StatusPill, Table, Textarea, IconAssets, IconDepartments, IconFine,
  IconPerson, IconPlus, IconRequests, IconReturns, IconWarning,
} from '../../components/ui';
import { formatDate } from '../../utils/format';
import { notify } from '../../components/ui/notify';

const buildCategoryTree = (categories) => {
  const list = categories || [];
  const parents = list.filter((c) => !c.parent_id);
  return parents.map((p) => ({
    ...p,
    children: list.filter((c) => String(c.parent_id) === String(p.category_id)),
  }));
};

const EmployeeDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { data: myAssets, isLoading: assetsLoading } = useGetMyAssetsQuery(undefined, { pollingInterval: 3000 });
  const { data: deptAssets } = useGetAssetsQuery(undefined, { pollingInterval: 3000 });
  const { data: myReturns, isLoading: returnsLoading } = useGetMyReturnsQuery(undefined, { pollingInterval: 3000 });
  const { data: finesData, isLoading: finesLoading } = useGetFinesQuery(undefined, { pollingInterval: 3000 });
  const { data: myRequests } = useGetMyRequestsQuery(undefined, { pollingInterval: 3000 });
  const { data: categories } = useGetCategoriesQuery();
  const { data: allEmployees } = useGetEmployeesQuery(undefined, { pollingInterval: 3000 });
  const { data: departments } = useGetDepartmentsQuery(undefined, { pollingInterval: 3000 });

  const [createRequest, { isLoading: isRequesting }] = useCreateRequestMutation();
  const [createReturn, { isLoading: isReturning }] = useCreateReturnRequestMutation();
  const [payFine, { isLoading: isPaying }] = usePayFineMutation();
  const [confirmReceipt, { isLoading: isConfirming }] = useConfirmReceiptMutation();

  const [requestData, setRequestData] = useState({ category_id: '', asset_id: '', reason: '' });
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [returnData, setReturnData] = useState({ condition: 'Good', reason: '' });

  const employeeId = localStorage.getItem('employee_id');
  const myProfile = allEmployees?.find((emp) => emp.employee_id === employeeId);
  const myDepartment = departments?.find((dept) => dept.department_id === myProfile?.department_id);

  const returnsList = Array.isArray(myReturns) ? myReturns : [];
  const myFinesList = Array.isArray(finesData) ? finesData : [];

  const availableInCategory = useMemo(() => {
    if (!requestData.category_id) return [];
    return (deptAssets || []).filter(
      (a) => a.status === 'Available' && String(a.category_id) === String(requestData.category_id)
    );
  }, [deptAssets, requestData.category_id]);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    try {
      await createRequest({
        category_id: requestData.category_id,
        reason: requestData.reason,
        asset_id: requestData.asset_id || undefined,
      }).unwrap();
      notify.success('Request submitted successfully!');
      setRequestData({ category_id: '', asset_id: '', reason: '' });
      setShowRequestForm(false);
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to submit request');
    }
  };

  const openReturnModal = (assetId) => {
    setSelectedAssetId(assetId);
    setReturnData({ condition: 'Good', reason: '' });
    setShowReturnModal(true);
  };

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    try {
      await createReturn({ asset_id: selectedAssetId, condition: returnData.condition, reason: returnData.reason }).unwrap();
      notify.success('Return request sent to Asset Admin!');
      setShowReturnModal(false);
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to send return request');
    }
  };

  const handlePayFine = async (return_id) => {
    if (window.confirm('Are you sure you want to pay this fine?')) {
      try {
        await payFine({ id: return_id }).unwrap();
        notify.success('Fine paid successfully!');
      } catch (err) {
        notify.error(err?.data?.error || 'Failed to pay fine');
      }
    }
  };

  const handleConfirmReceipt = async (request_id) => {
    try {
      await confirmReceipt({ id: request_id }).unwrap();
      notify.success('Receipt confirmed. Asset is now In Use.');
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to confirm receipt');
    }
  };

  const isMainDashboard = location.pathname === '/employee/dashboard' || location.pathname === '/employee';

  const assetsList = Array.isArray(myAssets) ? myAssets : [];
  const requestsList = Array.isArray(myRequests) ? myRequests : [];
  const unreadRejections = requestsList.filter((r) => r.status === 'Rejected' && r.is_read === false).length;
  const openRequests = requestsList.filter((r) =>
    ['Pending', 'Approved_By_Manager', 'Pending_Procurement', 'Pending_Finance', 'Pending_Senior_Management', 'Approved_to_Buy', 'Ordered', 'Ready_to_Assign'].includes(r.status)
  ).length;
  const assignedToConfirm = requestsList.filter((r) => r.status === 'Assigned');
  const unpaidFines = returnsList.filter((r) => Number(r.fine_amount) > 0 && r.status !== 'Completed');
  const unpaidTotal = unpaidFines.reduce((sum, r) => sum + Number(r.fine_amount || 0), 0);
  const firstName = String(myProfile?.name || '').trim().split(' ')[0];

  const assetColumns = [
    { key: 'asset', label: 'Asset', render: (asset) => (
      <div>
        <p className="font-semibold">{asset.category_name || 'Asset'}</p>
        <p className="text-xs text-muted">{asset.asset_tag}</p>
      </div>
    ) },
    { key: 'serial_number', label: 'Serial number', render: (asset) => asset.serial_number || 'N/A' },
    { key: 'assigned_on', label: 'Assigned on', render: (asset) => formatDate(asset.assigned_on), className: 'whitespace-nowrap' },
    { key: 'state', label: 'Status', render: () => <StatusPill tone="success">In use</StatusPill> },
  ];

  const returnColumns = [
    { key: 'asset_tag', label: 'Asset', className: 'font-semibold' },
    { key: 'condition', label: 'Condition & reason', render: (ret) => (
      <div className="flex flex-col gap-1">
        <StatusPill tone={ret.condition === 'Good' ? 'success' : ret.condition ? 'danger' : 'neutral'} className="self-start">
          {ret.condition || '—'}
        </StatusPill>
        <span className="text-sm text-muted">{ret.reason || '—'}</span>
      </div>
    ) },
    { key: 'status', label: 'Status', render: (ret) => <StatusPill status={ret.status} /> },
    { key: 'fine', label: 'Fine', render: (ret) =>
      Number(ret.fine_amount) > 0 ? (
        <span className="font-semibold text-danger tabular-nums">Rs. {ret.fine_amount}</span>
      ) : <span className="text-muted">No fine</span> },
  ];

  const fineColumns = [
    { key: 'amount', label: 'Amount', render: (fine) => <span className="font-semibold text-danger tabular-nums">Rs. {fine.amount}</span> },
    { key: 'reason', label: 'Reason', render: (fine) => fine.reason || '—' },
    { key: 'issued_by_name', label: 'Issued by', render: (fine) => fine.issued_by_name || 'Manager' },
    { key: 'created_at', label: 'Date', render: (fine) => formatDate(fine.created_at), className: 'whitespace-nowrap' },
  ];

  return (
    <AppShell nav={employeeNav({ requests: unreadRejections })}>
      {isMainDashboard ? (
        <div>
          <PageHeader
            eyebrow="My workspace"
            title={firstName ? `Welcome, ${firstName}` : 'Welcome'}
            description="The assets you have, your requests, and any returns or fines."
            actions={<Button size="lg" icon={IconPlus} onClick={() => setShowRequestForm(true)}>Request new asset</Button>}
          />

          {unpaidFines.length > 0 && (
            <div className="mb-6 flex items-start gap-3 rounded-[14px] border border-danger/25 bg-danger/8 p-4 text-danger">
              <IconWarning size={22} className="mt-0.5" />
              <div>
                <p className="font-semibold">You have {unpaidFines.length} unpaid fine{unpaidFines.length === 1 ? '' : 's'} (Rs. {unpaidTotal})</p>
                <p className="mt-0.5 text-sm">See My returns &amp; fines below to pay.</p>
              </div>
            </div>
          )}

          {assignedToConfirm.length > 0 && (
            <div className="mb-6 flex items-start gap-3 rounded-[14px] border border-brand/25 bg-brand/8 p-4 text-brand">
              <IconWarning size={22} className="mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold">You have {assignedToConfirm.length} asset{assignedToConfirm.length === 1 ? '' : 's'} assigned — please confirm receipt.</p>
                <p className="mt-0.5 text-sm">Once you confirm, the asset status becomes "In Use".</p>
              </div>
              <Button size="sm" onClick={() => handleConfirmReceipt(assignedToConfirm[0].request_id)} disabled={isConfirming}>
                {isConfirming ? 'Confirming…' : 'Confirm receipt'}
              </Button>
            </div>
          )}

          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card className="p-5!">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm text-muted">My department</p>
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand/10 text-brand"><IconDepartments size={19} /></span>
              </div>
              <p className="mt-1 font-heading text-2xl leading-tight">{myDepartment?.department_name || 'Not assigned'}</p>
            </Card>
            <Card className="p-5!">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm text-muted">My manager</p>
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-gold/15 text-gold-dark"><IconPerson size={19} /></span>
              </div>
              <p className="mt-1 font-heading text-2xl leading-tight">{myProfile?.manager_name || 'No manager assigned'}</p>
              {myProfile?.manager_designation && <p className="mt-1 text-xs text-muted">{myProfile.manager_designation}</p>}
            </Card>
            <StatCard label="My assets" value={assetsLoading ? '…' : assetsList.length} icon={IconAssets} tone="info" />
            <StatCard label="Open requests" value={openRequests} icon={IconRequests} tone="warning"
              hint={unreadRejections ? `${unreadRejections} new rejection${unreadRejections === 1 ? '' : 's'}` : 'Waiting for approval'}
              onClick={() => navigate('/employee/my-requests')} />
          </div>

          <Panel className="mb-6" title="My assigned assets" subtitle={assetsLoading ? 'Loading…' : `${assetsList.length} in your care`}>
            <Table columns={assetColumns} data={assetsLoading ? [] : assetsList} rowKey={(asset) => asset.assignment_id}
              emptyText={assetsLoading ? 'Loading assets…' : 'No assets assigned yet.'}
              actions={(asset) => (
                <Button size="sm" variant="danger-ghost" icon={IconReturns} onClick={() => openReturnModal(asset.asset_id)}>Return</Button>
              )} />
          </Panel>

          <Panel className="mb-6" title="My returns & fines" subtitle="Assets you returned and any fines from damage.">
            <Table columns={returnColumns} data={returnsLoading ? [] : returnsList} rowKey={(ret) => ret.return_id}
              emptyText={returnsLoading ? 'Loading returns…' : 'No returns yet.'}
              actions={(ret) =>
                Number(ret.fine_amount) > 0 && ret.status !== 'Completed' ? (
                  <Button size="sm" variant="success" icon={IconFine} onClick={() => handlePayFine(ret.return_id)} disabled={isPaying}>
                    {isPaying ? 'Paying…' : 'Pay fine'}
                  </Button>
                ) : null
              } />
          </Panel>

          <Panel title="Other fines" subtitle="Fines issued to you directly by your manager.">
            <Table columns={fineColumns} data={finesLoading ? [] : myFinesList} rowKey={(fine) => fine.fine_id}
              emptyText={finesLoading ? 'Loading fines…' : 'No fine updates yet.'} />
          </Panel>
        </div>
      ) : (
        <Outlet />
      )}

      {/* REQUEST NEW ASSET */}
      <Modal open={showRequestForm} onClose={() => setShowRequestForm(false)} title="Request an asset"
        description="Your request goes to your manager first, then to the Asset Admin.">
        <form onSubmit={handleRequestSubmit}>
          <Select id="requestCategorySelect" name="category_id" autoComplete="off" required
            label="Asset category" value={requestData.category_id}
            onChange={(e) => setRequestData({ ...requestData, category_id: e.target.value, asset_id: '' })}>
            <option value="">Select category</option>
            {buildCategoryTree(categories).map((p) => (
              <optgroup key={p.category_id} label={p.category_name}>
                {p.children.map((c) => (
                  <option key={c.category_id} value={c.category_id}>{c.category_name}</option>
                ))}
              </optgroup>
            ))}
          </Select>

          {requestData.category_id && (
            <Select id="requestAssetSelect" name="asset_id" autoComplete="off"
              label="Specific asset (optional)" value={requestData.asset_id}
              onChange={(e) => setRequestData({ ...requestData, asset_id: e.target.value })}>
              <option value="">Let Asset Admin choose for me</option>
              {availableInCategory.map((asset) => (
                <option key={asset.asset_id} value={asset.asset_id}>
                  {asset.asset_tag} — {asset.serial_number || 'No serial'}
                </option>
              ))}
            </Select>
          )}

          <Input id="requestReasonInput" name="reason" autoComplete="off" required label="Reason"
            placeholder="Why do you need it?" value={requestData.reason}
            onChange={(e) => setRequestData({ ...requestData, reason: e.target.value })} />
          <div className="mt-4 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowRequestForm(false)}>Cancel</Button>
            <Button type="submit" disabled={isRequesting}>{isRequesting ? 'Sending…' : 'Send request'}</Button>
          </div>
        </form>
      </Modal>

      {/* RETURN ASSET */}
      <Modal open={showReturnModal} onClose={() => setShowReturnModal(false)} title="Return asset"
        description="The Asset Admin checks the condition and marks it Available or Repair.">
        <form onSubmit={handleReturnSubmit}>
          <Select id="returnConditionSelect" name="condition" autoComplete="off" label="Asset condition"
            value={returnData.condition} onChange={(e) => setReturnData({ ...returnData, condition: e.target.value })}>
            <option value="Good">Good</option>
            <option value="Damaged">Damaged</option>
            <option value="Needs Repair">Needs repair</option>
          </Select>
          <Textarea id="returnReasonTextarea" name="reason" autoComplete="off" required
            label="Reason for return" value={returnData.reason}
            onChange={(e) => setReturnData({ ...returnData, reason: e.target.value })}
            placeholder="Why are you returning this?" />
          <div className="mt-4 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowReturnModal(false)}>Cancel</Button>
            <Button type="submit" variant="danger" disabled={isReturning}>{isReturning ? 'Sending…' : 'Confirm return'}</Button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};

export default EmployeeDashboard;