import React, { useState, useMemo, useEffect } from 'react';
import {
  useGetPendingRequestsQuery,
  useUpdateRequestStatusMutation,
  useGetHistoryQuery,
} from '../../features/requests/requestsApi';
import { useGetAvailableAssetsQuery } from '../../features/assignments/assignmentsApi';
import { useGetEmployeesQuery } from '../../features/employees/employeesApi';
import { useGetDepartmentsQuery } from '../../features/departments/departmentsApi';
import { useGetVendorsQuery } from '../../features/vendors/vendorsApi';
import { useGetLocationsQuery } from '../../features/locations/locationsApi';
import { useGetFinesQuery, useIssueFineMutation } from '../../features/history/historyApi';
import {
  Button, Input, Modal, PageHeader, Panel, Select, StatusPill, Table, Textarea,
  IconCheckCircle, IconFine,
} from '../../components/ui';
import { formatDate, locationLabel } from '../../utils/format';
import { notify } from '../../components/ui/notify';

const todayStr = () => new Date().toISOString().slice(0, 10);

const code = (s) =>
  String(s || 'GEN').replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase() || 'GEN';

const generateAssetTag = (catName, deptId) => {
  const c = code(catName);
  const d = String(deptId || 'DEPT').slice(0, 4).toUpperCase();
  return `${d}-${c}-${Date.now().toString().slice(-4)}`;
};

const generateSerial = (catName) =>
  `SN-${code(catName)}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

const getAssetDisplayName = (asset) => {
  const tag = String(asset?.asset_tag || '').toUpperCase();
  const cat = String(asset?.category_name || '').trim().toLowerCase();
  if (tag.includes('MACBOOK')) return 'MacBook';
  if (tag.includes('LAP') || cat.includes('laptop')) return 'Laptop';
  if (tag.includes('PROJ') || cat.includes('projector')) return 'Projector';
  if (tag.includes('MON') || cat.includes('monitor')) return 'Monitor';
  if (tag.includes('CHAIR') || cat === 'chairs') return 'Chair';
  if (tag.includes('DESK') || cat === 'desks') return 'Desk';
  if (cat === 'furniture') return 'Furniture';
  if (cat === 'electronics') return 'Electronics';
  return asset?.category_name || asset?.asset_tag || 'Asset';
};

const AssetAdminRequestsPage = () => {
  const { data: pendingRequests, isLoading } = useGetPendingRequestsQuery(undefined, { pollingInterval: 3000 });
  const { data: requestHistory, refetch: refetchRequestHistory } = useGetHistoryQuery(undefined, { pollingInterval: 3000 });
  const { data: availableAssets } = useGetAvailableAssetsQuery(undefined, { pollingInterval: 3000 });
  const { data: employees } = useGetEmployeesQuery(undefined, { pollingInterval: 3000 });
  const { data: departments } = useGetDepartmentsQuery(undefined, { pollingInterval: 3000 });
  const { data: vendors } = useGetVendorsQuery();
  const { data: locations } = useGetLocationsQuery();
  const [updateStatus] = useUpdateRequestStatusMutation();

  const { data: finesData } = useGetFinesQuery(undefined, { pollingInterval: 3000 });
  const [issueFine, { isLoading: isIssuingFine }] = useIssueFineMutation();

  const [showModal, setShowModal] = useState(false);
  const [selectedReq, setSelectedReq] = useState(null);
  const [selectedAssetId, setSelectedAssetId] = useState('');
  const [adminComment, setAdminComment] = useState('');

  // Receive & Register — full form
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [receiveReq, setReceiveReq] = useState(null);
  const [receiveForm, setReceiveForm] = useState({
    asset_tag: '',
    serial_number: '',
    purchase_date: '',
    vendor_id: '',
    location_id: '',
    dept_id: '',
  });

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignReq, setAssignReq] = useState(null);
  const [assignAssetId, setAssignAssetId] = useState('');

  const [showFineModal, setShowFineModal] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [fineAmount, setFineAmount] = useState('');
  const [fineReason, setFineReason] = useState('');

  const currentEmployeeId = localStorage.getItem('employee_id');
  const currentUser = (employees || []).find((e) => String(e.employee_id) === String(currentEmployeeId));
  const adminDepartmentId = currentUser?.department_id || localStorage.getItem('department_id') || '';

  const deptMap = new Map((departments || []).map((d) => [String(d.department_id), d.department_name || '']));
  const getEmpDeptName = (emp) => emp?.department_name || deptMap.get(String(emp?.department_id)) || 'General';
  const currentUserDeptName = currentUser?.department_name || deptMap.get(String(adminDepartmentId)) || 'Not Assigned';

  const departmentEmployees = (employees || []).filter(
    (emp) => adminDepartmentId && String(emp.department_id) === String(adminDepartmentId)
  );

  const matchingCategoryAssets = useMemo(() => {
    if (!selectedReq?.category_id || !Array.isArray(availableAssets)) return [];
    return availableAssets.filter(
      (asset) =>
        String(asset.category_id) === String(selectedReq.category_id) &&
        String(asset.status || 'Available').trim().toLowerCase() === 'available'
    );
  }, [selectedReq, availableAssets]);

  const matchingAssignAssets = useMemo(() => {
    if (!assignReq?.category_id || !Array.isArray(availableAssets)) return [];
    return availableAssets.filter(
      (asset) =>
        String(asset.category_id) === String(assignReq.category_id) &&
        String(asset.status || 'Available').trim().toLowerCase() === 'available'
    );
  }, [assignReq, availableAssets]);

  const handleApprove = async (e) => {
    e.preventDefault();
    if (!selectedAssetId) {
      try {
        await updateStatus({
          id: selectedReq.request_id,
          data: { status: 'Approved', manager_comment: adminComment || 'No stock in dept — sent to Procurement' },
        }).unwrap();
        await refetchRequestHistory();
        notify.success('Sent to Procurement (out of stock).');
        setShowModal(false);
      } catch (err) {
        notify.error(err?.data?.error || 'Failed');
      }
      return;
    }

    const chosenAsset = matchingCategoryAssets.find((a) => String(a.asset_id) === String(selectedAssetId));
    if (!chosenAsset) {
      notify.warning('Selected asset does not match the requested category.');
      return;
    }

    try {
      await updateStatus({
        id: selectedReq.request_id,
        data: { status: 'Approved', manager_comment: adminComment, asset_id: selectedAssetId },
      }).unwrap();
      await refetchRequestHistory();
      notify.success('Request Approved & Matching Asset Assigned!');
      setShowModal(false);
    } catch (err) {
      notify.error(err?.data?.error || 'Failed');
    }
  };

  const openReceiveModal = (req) => {
    setReceiveReq(req);
    setReceiveForm({
      asset_tag: generateAssetTag(req.category_name, req.dept_id),
      serial_number: generateSerial(req.category_name),
      purchase_date: todayStr(),
      vendor_id: req.vendor_id || '',
      location_id: '',
      dept_id: req.dept_id || adminDepartmentId || '',
    });
    setShowReceiveModal(true);
  };

  const handleReceiveSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateStatus({
        id: receiveReq.request_id,
        data: {
          status: 'Received',
          asset_tag: receiveForm.asset_tag.trim() || undefined,
          serial_number: receiveForm.serial_number.trim() || undefined,
          purchase_date: receiveForm.purchase_date || undefined,
          vendor_id: receiveForm.vendor_id || undefined,
          location_id: receiveForm.location_id || undefined,
          dept_id: receiveForm.dept_id || undefined,
          manager_comment: 'Received & registered',
        },
      }).unwrap();
      await refetchRequestHistory();
      notify.success('Asset received & registered. Now assign it.');
      setShowReceiveModal(false);
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to receive');
    }
  };

  const openAssignModal = (req) => {
    setAssignReq(req);
    setAssignAssetId('');
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignAssetId) {
      notify.warning('Please select an asset to assign');
      return;
    }
    try {
      await updateStatus({
        id: assignReq.request_id,
        data: { status: 'Assigned', asset_id: assignAssetId, manager_comment: 'Assigned by Asset Admin' },
      }).unwrap();
      await refetchRequestHistory();
      notify.success('Asset assigned to employee.');
      setShowAssignModal(false);
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to assign');
    }
  };

  const handleIssueFine = async (e) => {
    e.preventDefault();
    if (!selectedEmployeeId || !fineAmount) {
      notify.warning('Please select a department member and enter fine amount');
      return;
    }
    try {
      await issueFine({
        employee_id: selectedEmployeeId,
        amount: Number(fineAmount),
        reason: fineReason.trim() || '-',
      }).unwrap();
      setSelectedEmployeeId(''); setFineAmount(''); setFineReason('');
      setShowFineModal(false);
      notify.success('Fine issued and saved.');
    } catch (err) {
      notify.error(err?.data?.error || 'Failed to issue fine');
    }
  };

  const pendingList = Array.isArray(pendingRequests) ? pendingRequests : [];
  const historyList = Array.isArray(requestHistory) ? requestHistory : [];
  const fineLogs = Array.isArray(finesData) ? finesData : [];

  const pendingColumns = [
    { key: 'requester', label: 'Requester', render: (req) => <span className="font-semibold">{req.requester_name}</span> },
    { key: 'category_name', label: 'Category' },
    { key: 'reason', label: 'Employee reason', render: (req) => <span className="text-muted">{req.reason || '—'}</span> },
    { key: 'manager_comment', label: 'Manager comment', render: (req) => <span className="text-sm text-muted">{req.manager_comment || '—'}</span> },
    { key: 'status', label: 'Status', render: (req) => <StatusPill status={req.status} /> },
    { key: 'request_date', label: 'Requested', render: (req) => formatDate(req.request_date), className: 'whitespace-nowrap' },
  ];

  const historyColumns = [
    { key: 'requester_name', label: 'Requester', className: 'font-semibold' },
    { key: 'category_name', label: 'Category' },
    { key: 'status', label: 'Status', render: (item) => <StatusPill status={item.status} /> },
    { key: 'comment', label: 'Asset Admin comment', render: (item) => <span className="text-sm text-muted">{item.rm_comment || item.manager_comment || '—'}</span> },
  ];

  const fineColumns = [
    { key: 'amount', label: 'Fine', render: (f) => <span className="font-semibold">Rs. {f.amount}</span> },
    { key: 'employee_name', label: 'Employee' },
    { key: 'reason', label: 'Reason', render: (f) => <span className="text-sm text-muted">{f.reason || '—'}</span> },
  ];

  const isStockAvailable = matchingCategoryAssets.length > 0;

  return (
    <div>
      <PageHeader
        eyebrow="Asset Admin"
        title="Requests"
        description={`Approve requests, receive & register ordered assets, or assign ready assets. Department: ${currentUserDeptName}.`}
        actions={
          <Button
            size="lg"
            variant="secondary"
            icon={IconFine}
            className="text-danger!"
            onClick={() => { setSelectedEmployeeId(''); setShowFineModal(true); }}
          >
            Issue fine
          </Button>
        }
      />

      <Panel
        className="mb-6"
        title="Waiting for your decision"
        subtitle={isLoading ? 'Loading…' : `${pendingList.length} request(s) needing action`}
      >
        <Table
          columns={pendingColumns}
          data={isLoading ? [] : pendingList}
          rowKey={(req) => req.request_id}
          emptyText={isLoading ? 'Loading…' : 'No pending requests.'}
          actions={(req) => (
            <>
              {req.status === 'Approved_By_Manager' && (
                <Button
                  size="sm"
                  variant="success"
                  icon={IconCheckCircle}
                  onClick={() => {
                    setSelectedReq(req);
                    setSelectedAssetId('');
                    setAdminComment('Approved by Asset Admin');
                    setShowModal(true);
                  }}
                >
                  Assign / Send to Procurement
                </Button>
              )}
              {req.status === 'Ordered' && (
                <Button
                  size="sm"
                  variant="success"
                  icon={IconCheckCircle}
                  onClick={() => openReceiveModal(req)}
                >
                  Receive & Register
                </Button>
              )}
              {req.status === 'Ready_to_Assign' && (
                <Button
                  size="sm"
                  variant="success"
                  icon={IconCheckCircle}
                  onClick={() => openAssignModal(req)}
                >
                  Assign
                </Button>
              )}
            </>
          )}
        />
      </Panel>

      {historyList.length > 0 && (
        <Panel className="mb-6" title="Processed requests" subtitle="Requests you approved or assigned.">
          <Table columns={historyColumns} data={historyList} rowKey={(item) => item.request_id} />
        </Panel>
      )}

      <Panel title="Fines" subtitle="Fines issued in your department.">
        <Table columns={fineColumns} data={fineLogs} rowKey={(f) => f.fine_id} emptyText="No fine updates yet." />
      </Panel>

      {/* APPROVE / SEND-TO-PROCUREMENT MODAL */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={isStockAvailable ? 'Approve & assign asset' : 'Send request to Procurement'}
        description={
          isStockAvailable
            ? 'Pick an available asset from your department and assign it to the employee.'
            : `No available ${selectedReq?.category_name || 'asset'} in ${currentUserDeptName}. Send this request to Procurement for purchase.`
        }
      >
        <dl className="mb-5 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2 rounded-lg bg-canvas p-4 text-sm">
          <dt className="text-muted">For</dt><dd className="font-semibold">{selectedReq?.requester_name}</dd>
          <dt className="text-muted">Category</dt><dd className="font-medium">{selectedReq?.category_name} (cannot be changed)</dd>
          <dt className="text-muted">Employee reason</dt><dd>{selectedReq?.reason || '—'}</dd>
        </dl>
        <form onSubmit={handleApprove}>
          <Select
            id="approveAssetSelect"
            name="asset_id"
            autoComplete="off"
            label={`${selectedReq?.category_name || 'Matching'} asset to assign`}
            value={selectedAssetId}
            onChange={(e) => setSelectedAssetId(e.target.value)}
            hint={
              !isStockAvailable
                ? `No available ${selectedReq?.category_name || 'category'} assets in your department — leave empty to send to Procurement.`
                : undefined
            }
          >
            <option value="">
              {isStockAvailable
                ? `Choose ${selectedReq?.category_name || 'asset'}`
                : `No stock — leave empty to send to Procurement`}
            </option>
            {matchingCategoryAssets.map((asset) => (
              <option key={asset.asset_id} value={asset.asset_id}>
                {getAssetDisplayName(asset)} ({asset.asset_tag || asset.asset_id})
              </option>
            ))}
          </Select>
          <Textarea
            id="adminCommentTextarea"
            name="manager_comment"
            autoComplete="off"
            label="Your comment (Asset Admin)"
            value={adminComment}
            onChange={(e) => setAdminComment(e.target.value)}
          />
          <div className="mt-4 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" variant="success">
              {selectedAssetId ? 'Approve & Assign' : 'Send to Procurement'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* RECEIVE & REGISTER MODAL — FULL FORM */}
      <Modal
        open={showReceiveModal}
        onClose={() => setShowReceiveModal(false)}
        size="lg"
        title="Receive & Register asset"
        description="Fill in the purchased asset details. This creates the asset in your department."
      >
        <dl className="mb-5 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2 rounded-lg bg-canvas p-4 text-sm">
          <dt className="text-muted">For</dt><dd className="font-semibold">{receiveReq?.requester_name}</dd>
          <dt className="text-muted">Category</dt><dd>{receiveReq?.category_name}</dd>
        </dl>
        <form onSubmit={handleReceiveSubmit}>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Input
              label="Asset tag *"
              required
              value={receiveForm.asset_tag}
              onChange={(e) => setReceiveForm({ ...receiveForm, asset_tag: e.target.value })}
            />
            <Input
              label="Serial number"
              value={receiveForm.serial_number}
              onChange={(e) => setReceiveForm({ ...receiveForm, serial_number: e.target.value })}
            />
            <Input
              label="Purchase date"
              type="date"
              value={receiveForm.purchase_date}
              onChange={(e) => setReceiveForm({ ...receiveForm, purchase_date: e.target.value })}
            />
            <Select
              label="Vendor *"
              required
              value={receiveForm.vendor_id}
              onChange={(e) => setReceiveForm({ ...receiveForm, vendor_id: e.target.value })}
            >
              <option value="">Select vendor</option>
              {(vendors || []).map((v) => (
                <option key={v.vendor_id} value={v.vendor_id}>{v.vendor_name}</option>
              ))}
            </Select>
            <Select
              label="Location *"
              required
              value={receiveForm.location_id}
              onChange={(e) => setReceiveForm({ ...receiveForm, location_id: e.target.value })}
            >
              <option value="">Select location</option>
              {(locations || []).map((l) => (
                <option key={l.location_id} value={l.location_id}>{locationLabel(l)}</option>
              ))}
            </Select>
            <Select
              label="Department *"
              required
              value={receiveForm.dept_id}
              onChange={(e) => setReceiveForm({ ...receiveForm, dept_id: e.target.value })}
            >
              <option value="">Select department</option>
              {(departments || []).map((d) => (
                <option key={d.department_id} value={d.department_id}>{d.department_name}</option>
              ))}
            </Select>
          </div>
          <div className="mt-4 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowReceiveModal(false)}>Cancel</Button>
            <Button type="submit" variant="success">Receive & Register</Button>
          </div>
        </form>
      </Modal>

      {/* ASSIGN AFTER RECEIVE MODAL */}
      <Modal
        open={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        title="Assign asset to employee"
        description="Pick an available asset from your department to assign."
      >
        <dl className="mb-5 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2 rounded-lg bg-canvas p-4 text-sm">
          <dt className="text-muted">For</dt><dd className="font-semibold">{assignReq?.requester_name}</dd>
          <dt className="text-muted">Category</dt><dd>{assignReq?.category_name}</dd>
        </dl>
        <form onSubmit={handleAssignSubmit}>
          <Select
            label={`Available ${assignReq?.category_name || 'asset'}`}
            value={assignAssetId}
            onChange={(e) => setAssignAssetId(e.target.value)}
            required
          >
            <option value="">Select asset</option>
            {matchingAssignAssets.map((asset) => (
              <option key={asset.asset_id} value={asset.asset_id}>
                {getAssetDisplayName(asset)} ({asset.asset_tag || asset.asset_id})
              </option>
            ))}
          </Select>
          {matchingAssignAssets.length === 0 && (
            <p className="mt-2 text-sm text-warning">
              No available {assignReq?.category_name} asset found. Try refreshing or check assets page.
            </p>
          )}
          <div className="mt-4 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAssignModal(false)}>Cancel</Button>
            <Button type="submit" variant="success" disabled={!assignAssetId}>Assign</Button>
          </div>
        </form>
      </Modal>

      {/* ISSUE FINE MODAL */}
      <Modal open={showFineModal} onClose={() => setShowFineModal(false)} title="Issue fine" description={`Department: ${currentUserDeptName}`}>
        <form onSubmit={handleIssueFine}>
          <Select
            id="finedEmployeeSelect"
            name="employee_id"
            autoComplete="off"
            required
            label={`${currentUserDeptName} members`}
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
          >
            <option value="">Select member</option>
            {departmentEmployees.map((emp) => (
              <option key={emp.employee_id} value={emp.employee_id}>
                {emp.name} ({getEmpDeptName(emp)}){emp.designation ? ` — ${emp.designation}` : ''}
              </option>
            ))}
          </Select>
          <Input
            id="fineAmountInput"
            name="fineAmount"
            autoComplete="off"
            type="number"
            required
            min="1"
            label="Fine amount (Rs.)"
            value={fineAmount}
            onChange={(e) => setFineAmount(e.target.value)}
            placeholder="Enter amount"
          />
          <Textarea
            id="fineReasonTextarea"
            name="fineReason"
            autoComplete="off"
            label="Reason"
            value={fineReason}
            onChange={(e) => setFineReason(e.target.value)}
            placeholder="Reason for fine…"
          />
          <div className="mt-4 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowFineModal(false)}>Cancel</Button>
            <Button type="submit" variant="danger" disabled={isIssuingFine}>
              {isIssuingFine ? 'Submitting…' : 'Submit fine'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AssetAdminRequestsPage;