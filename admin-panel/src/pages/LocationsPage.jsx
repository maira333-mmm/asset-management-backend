import React, { useMemo, useState } from 'react';
import { useGetLocationsQuery, useCreateLocationMutation } from '../features/locations/locationsApi';
import { useGetAssetsQuery } from '../features/assets/assetsApi';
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

const LocationsPage = () => {
  const { data: locations, isLoading } = useGetLocationsQuery();
  const { data: assets = [] } = useGetAssetsQuery();
  const [createLocation, { isLoading: isCreating }] = useCreateLocationMutation();
  const [formData, setFormData] = useState({ building: '', floor: '', room: '' });
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await createLocation(formData).unwrap();
      setFormData({ building: '', floor: '', room: '' });
      setShowAdd(false);
      notify.success('Location added successfully!');
    } catch (err) {
      notify.error(err?.data?.message || 'Failed to add location');
    }
  };

  const assetCount = (Array.isArray(assets) ? assets : []).reduce((acc, a) => {
    acc[String(a.location_id)] = (acc[String(a.location_id)] || 0) + 1;
    return acc;
  }, {});

  const rows = useMemo(
    () =>
      (locations || [])
        .filter((l) => matches(search, l.building, l.floor, l.room))
        .sort((a, b) => String(a.building).localeCompare(String(b.building))),
    [locations, search]
  );
  const paging = usePagination(rows);

  const columns = [
    { key: 'building', label: 'Building', className: 'font-semibold' },
    { key: 'floor', label: 'Floor', render: (l) => l.floor || '—' },
    { key: 'room', label: 'Room', render: (l) => l.room || '—' },
    { key: 'assets', label: 'Assets', render: (l) => assetCount[String(l.location_id)] || 0, className: 'tabular-nums' },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Master data"
        title="Locations"
        description="Buildings, floors and rooms where assets are kept."
        actions={
          <Button size="lg" icon={IconPlus} onClick={() => setShowAdd(true)}>
            Add location
          </Button>
        }
      />

      <Panel
        title="All locations"
        subtitle={isLoading ? 'Loading…' : `${rows.length} location${rows.length === 1 ? '' : 's'}`}
        toolbar={<SearchInput value={search} onChange={setSearch} placeholder="Search building, floor or room" />}
      >
        <Table
          columns={columns}
          data={isLoading ? [] : paging.pageRows}
          rowKey={(l) => l.location_id}
          emptyText={isLoading ? 'Loading…' : 'No locations found.'}
        />
        <Pagination {...paging} />
      </Panel>

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add location" description="Only the building is required.">
        <form onSubmit={handleSubmit}>
          <Input
            label="Building"
            name="building"
            required
            autoFocus
            value={formData.building}
            onChange={(e) => setFormData({ ...formData, building: e.target.value })}
          />
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Input
              label="Floor"
              name="floor"
              value={formData.floor}
              onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
            />
            <Input
              label="Room"
              name="room"
              value={formData.room}
              onChange={(e) => setFormData({ ...formData, room: e.target.value })}
            />
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isCreating}>
              {isCreating ? 'Saving…' : 'Add location'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LocationsPage;
