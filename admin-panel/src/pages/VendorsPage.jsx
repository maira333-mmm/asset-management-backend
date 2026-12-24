import React, { useMemo, useState } from 'react';
import { useGetVendorsQuery, useCreateVendorMutation } from '../features/vendors/vendorsApi';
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
} from '../components/ui';
import { matches } from '../utils/format';
import { notify } from '../components/ui/notify';

const VendorsPage = () => {
  const { data: vendors, isLoading } = useGetVendorsQuery();
  const [createVendor, { isLoading: isCreating }] = useCreateVendorMutation();
  const [formData, setFormData] = useState({ vendor_name: '', email: '', phone: '' });
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createVendor(formData).unwrap();
      setFormData({ vendor_name: '', email: '', phone: '' });
      setShowAdd(false);
      notify.success('Vendor added successfully!');
    } catch (err) {
      notify.error(err?.data?.message || 'Failed to add vendor');
    }
  };

  const rows = useMemo(
    () =>
      (vendors || [])
        .filter((v) => matches(search, v.vendor_name, v.email, v.phone))
        .sort((a, b) => String(a.vendor_name).localeCompare(String(b.vendor_name))),
    [vendors, search]
  );
  const paging = usePagination(rows);

  const columns = [
    { key: 'vendor_name', label: 'Vendor', className: 'font-semibold' },
    {
      key: 'email',
      label: 'Email',
      render: (v) =>
        v.email ? (
          <a href={`mailto:${v.email}`} className="text-brand hover:underline">
            {v.email}
          </a>
        ) : (
          '—'
        ),
    },
    { key: 'phone', label: 'Phone', render: (v) => v.phone || '—', className: 'text-muted tabular-nums' },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Master data"
        title="Vendors"
        description="Suppliers your assets are bought from, with their contact details."
        actions={
          <Button size="lg" icon={IconPlus} onClick={() => setShowAdd(true)}>
            Add vendor
          </Button>
        }
      />

      <Panel
        title="All vendors"
        subtitle={isLoading ? 'Loading…' : `${rows.length} vendor${rows.length === 1 ? '' : 's'}`}
        toolbar={<SearchInput value={search} onChange={setSearch} placeholder="Search name, email or phone" />}
      >
        <Table
          columns={columns}
          data={isLoading ? [] : paging.pageRows}
          rowKey={(v) => v.vendor_id}
          emptyText={isLoading ? 'Loading…' : 'No vendors found. Add one with the button above.'}
        />
        <Pagination {...paging} />
      </Panel>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add vendor" description="Only the name is required.">
        <form onSubmit={handleSubmit}>
          <Input
            label="Vendor name"
            name="vendor_name"
            required
            autoFocus
            value={formData.vendor_name}
            onChange={(e) => setFormData({ ...formData, vendor_name: e.target.value })}
          />
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Input
              label="Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <Input
              label="Phone"
              name="phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? 'Saving…' : 'Add vendor'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default VendorsPage;
