import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  useGetEmployeesQuery,
  useCreateEmployeeMutation,
  useUpdateEmployeeMutation,
  useDeleteEmployeeMutation,
  useUpdateEmployeeStatusMutation,
} from '../features/employees/employeesApi';
import { useGetDepartmentsQuery } from '../features/departments/departmentsApi';
import {
  Button,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Panel,
  SearchInput,
  Select,
  StatusPill,
  Table,
  Tabs,
  Textarea,
  usePagination,
  IconBlock,
  IconCheckCircle,
  IconClose,
  IconEdit,
  IconPlus,
  IconTrash,
} from '../components/ui';
import { formatDate, matches } from '../utils/format';
import { notify } from '../components/ui/notify';

const EMPTY_FORM = {
  name: '',
  contact: '',
  cnic: '',
  joining_date: '',
  designation: '',
  address: '',
  emergency_contact: '',
  email: '',
  password: '',
  department_id: '',
  role_name: 'Employee',
  manager_id: '',
  asset_admin_id: '',
};

const ROLE_TONE = {
  'Super Admin': 'danger',
  'Asset Admin': 'brand',
  Manager: 'info',
  Employee: 'neutral',
  Procurement: 'warning',
  'Finance Manager': 'success',
  'Senior Management': 'danger',
};

const ALL_ROLES = [
  'Employee',
  'Manager',
  'Asset Admin',
  'Procurement',
  'Finance Manager',
  'Senior Management',
  'Super Admin',
];

const EmployeesPage = () => {
  const { data: employees, isLoading } = useGetEmployeesQuery();
  const { data: departments } = useGetDepartmentsQuery();

  const [createEmployee, { isLoading: isCreating }] = useCreateEmployeeMutation();
  const [updateEmployee, { isLoading: isUpdating }] = useUpdateEmployeeMutation();
  const [deleteEmployee] = useDeleteEmployeeMutation();
  const [updateStatus] = useUpdateEmployeeStatusMutation();

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState('all');
  const [roleFilter, setRoleFilter] = useState(params.get('role') || '');
  const deptFilter = params.get('dept') || '';

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) await updateEmployee({ id: editId, data: formData }).unwrap();
      else await createEmployee(formData).unwrap();

      notify.success('Saved successfully!');
      setShowForm(false);
      setEditId(null);
      resetForm();
    } catch (err) {
      notify.error(err?.data?.error || 'Something went wrong');
    }
  };

  const resetForm = () => setFormData(EMPTY_FORM);
  const openCreate = () => { setEditId(null); resetForm(); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditId(null); resetForm(); };

  const handleEdit = (emp) => {
    setFormData({
      name: emp.name,
      contact: emp.contact || '',
      cnic: emp.cnic || '',
      joining_date: emp.joining_date ? emp.joining_date.split('T')[0] : '',
      designation: emp.designation || '',
      address: emp.address || '',
      emergency_contact: emp.emergency_contact || '',
      email: emp.email,
      password: '',
      department_id: emp.department_id || '',
      role_name: emp.role_name || 'Employee',
      manager_id: emp.manager_id || '',
      asset_admin_id: emp.asset_admin_id || '',
    });
    setEditId(emp.employee_id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await deleteEmployee(id).unwrap();
        notify.success('Employee deleted.');
      } catch (err) {
        notify.error(err?.data?.message || 'Cannot delete employee.');
      }
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'Active' ? 'Suspended' : 'Active';
    if (window.confirm(`Are you sure you want to ${newStatus === 'Active' ? 'Activate' : 'Suspend'}?`)) {
      try {
        await updateStatus({ id, status: newStatus }).unwrap();
        notify.success(newStatus === 'Active' ? 'Employee activated — they can sign in again.' : 'Employee suspended — they can no longer sign in.');
      } catch (err) {
        notify.error(err?.data?.message || 'Failed');
      }
    }
  };

  // Possible Asset Admin assignees: Asset Admin, Super Admin
  const possibleAssetAdmins = employees?.filter(
    (emp) => emp.role_name === 'Asset Admin' || emp.role_name === 'Super Admin'
  );

  // Possible managers: Manager, Asset Admin, Super Admin
  const possibleManagers = employees?.filter(
    (emp) => ['Manager', 'Asset Admin', 'Super Admin'].includes(emp.role_name)
  );

  const deptName = useMemo(
    () => new Map((departments || []).map((d) => [String(d.department_id), d.department_name])),
    [departments]
  );

  const all = Array.isArray(employees) ? employees : [];
  const isSuspended = (e) => e.status === 'Suspended';
  const suspendedCount = all.filter(isSuspended).length;

  const rows = useMemo(
    () =>
      all
        .filter((e) => (statusTab === 'active' ? !isSuspended(e) : statusTab === 'suspended' ? isSuspended(e) : true))
        .filter((e) => !roleFilter || (e.role_name || 'Employee') === roleFilter)
        .filter((e) => !deptFilter || String(e.department_id) === deptFilter)
        .filter((e) => matches(search, e.name, e.email, e.cnic, e.designation, e.contact))
        .sort((a, b) => String(a.name).trim().localeCompare(String(b.name).trim())),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [employees, statusTab, roleFilter, deptFilter, search]
  );
  const paging = usePagination(rows);

  const columns = [
    {
      key: 'name',
      label: 'Name',
      render: (e) => (
        <div>
          <p className="font-semibold">{String(e.name || '').trim()}</p>
          {e.designation && <p className="text-xs text-muted">{e.designation}</p>}
        </div>
      ),
    },
    { key: 'email', label: 'Email', render: (e) => e.email || '—' },
    {
      key: 'role_name',
      label: 'Role',
      render: (e) => <StatusPill tone={ROLE_TONE[e.role_name || 'Employee']}>{e.role_name || 'Employee'}</StatusPill>,
    },
    { key: 'dept', label: 'Department', render: (e) => deptName.get(String(e.department_id)) || '—' },
    {
      key: 'manager',
      label: 'Manager / Asset Admin',
      render: (e) =>
        e.manager_name || e.asset_admin_name ? (
          <div>
            <p className="text-brand">{e.manager_name || e.asset_admin_name}</p>
            {e.manager_name && e.asset_admin_name && (
              <p className="text-xs text-muted">AA: {e.asset_admin_name}</p>
            )}
          </div>
        ) : (
          '—'
        ),
    },
    { key: 'contact', label: 'Contact', render: (e) => e.contact || '—', className: 'whitespace-nowrap tabular-nums' },
    { key: 'joining_date', label: 'Joined', render: (e) => formatDate(e.joining_date), className: 'whitespace-nowrap' },
    { key: 'status', label: 'Status', render: (e) => <StatusPill status={e.status || 'Active'} /> },
  ];

  return (
    <div>
      <PageHeader
        title="Employees"
        description="Everyone with an account. Each person belongs to a department and can report to a manager. Suspended people cannot sign in."
        actions={
          <Button size="lg" icon={IconPlus} onClick={openCreate}>
            Add employee
          </Button>
        }
      />

      <Panel
        title="People"
        subtitle={isLoading ? 'Loading…' : `${rows.length} employee${rows.length === 1 ? '' : 's'} on record`}
        toolbar={
          <>
            <Tabs
              value={statusTab}
              onChange={setStatusTab}
              items={[
                { value: 'all', label: 'All', count: all.length },
                { value: 'active', label: 'Active', count: all.length - suspendedCount },
                { value: 'suspended', label: 'Suspended', count: suspendedCount },
              ]}
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              aria-label="Filter by role"
              className="h-10 rounded-lg border border-field bg-surface px-3 text-sm text-ink focus:border-brand focus:outline-none"
            >
              <option value="">All roles</option>
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
            <SearchInput value={search} onChange={setSearch} placeholder="Search name, email or CNIC" />
          </>
        }
      >
        {deptFilter && (
          <div className="px-6 pb-4">
            <span className="inline-flex items-center gap-1 rounded-full bg-brand/10 py-1 pr-1 pl-3 text-xs font-semibold text-brand">
              Department: {deptName.get(deptFilter) || '…'}
              <button
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(params);
                  next.delete('dept');
                  setParams(next, { replace: true });
                }}
                aria-label="Remove filter"
                className="rounded-full p-0.5 hover:bg-brand/15"
              >
                <IconClose size={14} />
              </button>
            </span>
          </div>
        )}
        <Table
          columns={columns}
          data={isLoading ? [] : paging.pageRows}
          rowKey={(e) => e.employee_id}
          emptyText={isLoading ? 'Loading…' : 'No employees match these filters.'}
          actions={(emp) => (
            <>
              <Button variant="ghost" size="sm" icon={IconEdit} onClick={() => handleEdit(emp)}>
                Edit
              </Button>
              {emp.status === 'Active' ? (
                <Button
                  variant="ghost"
                  size="sm"
                  icon={IconBlock}
                  className="text-warning! hover:bg-warning/8!"
                  onClick={() => handleToggleStatus(emp.employee_id, emp.status)}
                >
                  Suspend
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  icon={IconCheckCircle}
                  className="text-success! hover:bg-success/8!"
                  onClick={() => handleToggleStatus(emp.employee_id, emp.status)}
                >
                  Activate
                </Button>
              )}
              <Button variant="danger-ghost" size="sm" icon={IconTrash} onClick={() => handleDelete(emp.employee_id)}>
                Delete
              </Button>
            </>
          )}
        />
        <Pagination {...paging} />
      </Panel>

      <Modal
        open={showForm}
        onClose={closeForm}
        size="lg"
        title={editId ? 'Edit employee' : 'Add employee'}
        description={editId ? 'The email address cannot be changed.' : 'Fields marked * are required.'}
      >
        <form onSubmit={handleSubmit}>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Input label="Full name *" name="name" value={formData.name} onChange={handleInputChange} required />
            <Input
              label="Email *"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
              disabled={!!editId}
            />
            {!editId && (
              <Input
                label="Password *"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                hint="At least 8 characters, with a capital letter, a number and a symbol."
              />
            )}
            <Input label="CNIC *" name="cnic" value={formData.cnic} onChange={handleInputChange} required />
            <Input label="Contact number" name="contact" value={formData.contact} onChange={handleInputChange} />
            <Input label="Emergency contact" name="emergency_contact" value={formData.emergency_contact} onChange={handleInputChange} />
            <Input label="Joining date" type="date" name="joining_date" value={formData.joining_date} onChange={handleInputChange} />
            <Input label="Designation" name="designation" value={formData.designation} onChange={handleInputChange} />
            <Select label="Department *" name="department_id" value={formData.department_id} onChange={handleInputChange} required>
              <option value="">Select department</option>
              {departments?.map((dept) => (
                <option key={dept.department_id} value={dept.department_id}>
                  {dept.department_name}
                </option>
              ))}
            </Select>
            <Select label="Role" name="role_name" value={formData.role_name} onChange={handleInputChange}>
              {ALL_ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </Select>

            {/* Manager select for Employee/Manager */}
            {(formData.role_name === 'Employee' || formData.role_name === 'Manager') && (
              <Select
                label="Manager"
                name="manager_id"
                value={formData.manager_id}
                onChange={handleInputChange}
              >
                <option value="">Select manager (optional)</option>
                {possibleManagers?.map((mgr) => (
                  <option key={mgr.employee_id} value={mgr.employee_id}>
                    {mgr.name} ({mgr.role_name})
                  </option>
                ))}
              </Select>
            )}

            {/* Asset Admin select for Manager/Employee */}
            {(formData.role_name === 'Employee' || formData.role_name === 'Manager') && (
              <Select
                label="Asset Admin"
                name="asset_admin_id"
                value={formData.asset_admin_id}
                onChange={handleInputChange}
              >
                <option value="">Select Asset Admin (optional)</option>
                {possibleAssetAdmins?.map((aa) => (
                  <option key={aa.employee_id} value={aa.employee_id}>
                    {aa.name} ({aa.role_name})
                  </option>
                ))}
              </Select>
            )}

            <Textarea
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              wrapperClassName="sm:col-span-2"
              rows={2}
            />
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="secondary" onClick={closeForm}>Cancel</Button>
            <Button type="submit" disabled={isCreating || isUpdating}>
              {isCreating || isUpdating ? 'Saving…' : editId ? 'Save changes' : 'Create employee'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default EmployeesPage;