import React, { useMemo, useState } from 'react';
import { useGetCategoriesQuery, useCreateCategoryMutation } from '../features/categories/categoriesApi';
import { useGetAssetsQuery } from '../features/assets/assetsApi';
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
  usePagination,
  IconPlus,
} from '../components/ui';
import { matches } from '../utils/format';
import { notify } from '../components/ui/notify';

const CategoriesPage = () => {
  const { data: categories, isLoading } = useGetCategoriesQuery();
  const { data: assets = [] } = useGetAssetsQuery();
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation();
  const [formData, setFormData] = useState({ category_name: '', parent_id: '' });
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, parent_id: formData.parent_id || null };
      await createCategory(payload).unwrap();
      setFormData({ category_name: '', parent_id: '' });
      setShowAdd(false);
      notify.success('Category added successfully!');
    } catch (err) {
      notify.error(err?.data?.message || 'Failed to add category');
    }
  };

  const list = categories || [];
  const nameById = new Map(list.map((c) => [String(c.category_id), c.category_name]));
  const assetCount = (Array.isArray(assets) ? assets : []).reduce((acc, a) => {
    acc[String(a.category_id)] = (acc[String(a.category_id)] || 0) + 1;
    return acc;
  }, {});

  const rows = useMemo(
    () =>
      list
        .filter((c) => (type === 'main' ? !c.parent_id : type === 'sub' ? !!c.parent_id : true))
        .filter((c) => matches(search, c.category_name, nameById.get(String(c.parent_id))))
        .sort((a, b) => String(a.category_name).localeCompare(String(b.category_name))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [categories, search, type]
  );
  const paging = usePagination(rows);

  const columns = [
    { key: 'category_name', label: 'Category', className: 'font-semibold' },
    {
      key: 'type',
      label: 'Type',
      render: (c) =>
        c.parent_id ? <StatusPill tone="info">Sub-category</StatusPill> : <StatusPill tone="brand">Main category</StatusPill>,
    },
    { key: 'parent', label: 'Parent', render: (c) => nameById.get(String(c.parent_id)) || '—', className: 'text-muted' },
    { key: 'assets', label: 'Assets', render: (c) => assetCount[String(c.category_id)] || 0, className: 'tabular-nums' },
  ];

  const mainCount = list.filter((c) => !c.parent_id).length;

  return (
    <div>
      <PageHeader
        eyebrow="Master data"
        title="Categories"
        description="Group assets into main categories (Electronics, Furniture) and their sub-categories."
        actions={
          <Button size="lg" icon={IconPlus} onClick={() => setShowAdd(true)}>
            Add category
          </Button>
        }
      />

      <Panel
        title="All categories"
        subtitle={isLoading ? 'Loading…' : `${rows.length} categor${rows.length === 1 ? 'y' : 'ies'}`}
        toolbar={
          <>
            <Tabs
              value={type}
              onChange={setType}
              items={[
                { value: 'all', label: 'All', count: list.length },
                { value: 'main', label: 'Main', count: mainCount },
                { value: 'sub', label: 'Sub', count: list.length - mainCount },
              ]}
            />
            <SearchInput value={search} onChange={setSearch} placeholder="Search categories" />
          </>
        }
      >
        <Table
          columns={columns}
          data={isLoading ? [] : paging.pageRows}
          rowKey={(c) => c.category_id}
          emptyText={isLoading ? 'Loading…' : 'No categories found.'}
        />
        <Pagination {...paging} />
      </Panel>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add category">
        <form onSubmit={handleSubmit}>
          <Input
            label="Category name"
            name="category_name"
            required
            autoFocus
            value={formData.category_name}
            onChange={(e) => setFormData({ ...formData, category_name: e.target.value })}
          />
          <Select
            label="Parent category"
            name="parent_id"
            value={formData.parent_id}
            onChange={(e) => setFormData({ ...formData, parent_id: e.target.value })}
            hint="Leave as “No parent” to create a main category."
          >
            <option value="">No parent (main category)</option>
            {list
              .filter((c) => !c.parent_id)
              .map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.category_name}
                </option>
              ))}
          </Select>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? 'Saving…' : 'Add category'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CategoriesPage;
