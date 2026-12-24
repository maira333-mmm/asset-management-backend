import { useMemo, useState } from 'react';
import {
  useGetDepartmentsQuery,
  useCreateDepartmentMutation,
  useDeleteDepartmentMutation,
} from '../features/departments/departmentsApi';
import { useGetEmployeesQuery } from '../features/employees/employeesApi';
import { useGetAssetsQuery } from '../features/assets/assetsApi';
import { useGetLocationsQuery } from '../features/locations/locationsApi';
import {
  Button,
  Input,
  Modal,
  PageHeader,
  Pagination,
  Panel,
  SearchInput,
  Table,
  usePagination,
  IconPlus,
  IconTrash,
} from '../components/ui';
import { locationLabel, matches } from '../utils/format';
import { notify } from '../components/ui/notify';

export default function DepartmentsPage() {
  const { data: departments = [], isLoading } = useGetDepartmentsQuery();
  const { data: employees = [] } = useGetEmployeesQuery();
  const { data: assets = [] } = useGetAssetsQuery();
  const { data: locations = [] } = useGetLocationsQuery();
  const [createDepartment, { isLoading: isCreating }] = useCreateDepartmentMutation();
  const [deleteDepartment] = useDeleteDepartmentMutation();
  const [name, setName] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await createDepartment({ department_name: name }).unwrap();
      notify.success(`Department "${name}" added.`);
      setName('');
      setShowAdd(false);
    } catch (err) {
      notify.error(err?.data?.message || err?.data?.error || 'Failed to add department');
    }
  };

  const handleDelete = async (row) => {
    if (window.confirm(`Delete the department "${row.department_name}"?`)) {
      try {
        await deleteDepartment(row.department_id).unwrap();
        notify.success(`Department "${row.department_name}" deleted.`);
      } catch (err) {
        notify.error(err?.data?.message || err?.data?.error || 'Failed to delete department');
      }
    }
  };

  // Employee and asset counts per department (worked out from the lists the app already loads)
  const rows = useMemo(() => {
    const countBy = (list, key) =>
      (Array.isArray(list) ? list : []).reduce((acc, item) => {
        const k = String(item[key]);
        acc[k] = (acc[k] || 0) + 1;
        return acc;
      }, {});
    const empCount = countBy(employees, 'department_id');
    const assetCount = countBy(assets, 'dept_id');
    const locMap = new Map((locations || []).map((l) => [String(l.location_id), l]));
    return (departments || [])
      .map((d) => ({
        ...d,
        location: locationLabel(locMap.get(String(d.location_id))),
        employeeCount: empCount[String(d.department_id)] || 0,
        assetCount: assetCount[String(d.department_id)] || 0,
      }))
      .filter((d) => matches(search, d.department_name, d.location))
      .sort((a, b) => String(a.department_name).localeCompare(String(b.department_name)));
  }, [departments, employees, assets, locations, search]);

  const paging = usePagination(rows);

  const columns = [
    { key: 'department_name', label: 'Department', className: 'font-semibold' },
    { key: 'location', label: 'Location', render: (r) => r.location || '—', className: 'text-muted' },
    { key: 'employeeCount', label: 'Employees', className: 'tabular-nums' },
    { key: 'assetCount', label: 'Assets', className: 'tabular-nums' },
  ];

  return (
    <div>
      <PageHeader
        title="Departments"
        description="Every employee and asset belongs to a department."
        actions={
          <Button size="lg" icon={IconPlus} onClick={() => setShowAdd(true)}>
            Add department
          </Button>
        }
      />

      <Panel
        title="All departments"
        subtitle={isLoading ? 'Loading…' : `${rows.length} department${rows.length === 1 ? '' : 's'}`}
        toolbar={<SearchInput value={search} onChange={setSearch} placeholder="Search departments" />}
      >
        <Table
          columns={columns}
          data={isLoading ? [] : paging.pageRows}
          rowKey={(r) => r.department_id}
          emptyText={isLoading ? 'Loading…' : 'No departments found.'}
          actions={(row) => (
            <Button variant="danger-ghost" size="sm" icon={IconTrash} onClick={() => handleDelete(row)}>
              Delete
            </Button>
          )}
        />
        <Pagination {...paging} />
      </Panel>

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Add department"
        description="Give the new department a clear, unique name."
      >
        <form onSubmit={handleAdd}>
          <Input
            label="Department name"
            name="department_name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Customer Support"
            required
            autoFocus
          />
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? 'Saving…' : 'Add department'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
