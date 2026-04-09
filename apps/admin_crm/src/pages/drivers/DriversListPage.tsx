import { useState, useMemo, useEffect } from 'react';
import { Table, Input, Select, Card, Typography, Rate, Flex } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import { DriverStatusBadge } from '../../components/StatusBadge';
import { fetchDrivers } from '../../api/drivers';
import { mockDrivers } from '../../mocks/data';
import { COLORS } from '../../theme';
import type { Driver, DriverStatus } from '../../types';
import { DRIVER_STATUSES } from '../../types';

const { Text } = Typography;

export default function DriversListPage() {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState<Driver[]>(mockDrivers);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DriverStatus | 'ALL'>('ALL');

  useEffect(() => {
    fetchDrivers()
      .then(setDrivers)
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return drivers.filter((driver) => {
      if (search) {
        const q = search.toLowerCase();
        if (!driver.name.toLowerCase().includes(q) && !driver.phone.includes(q)) return false;
      }
      if (statusFilter !== 'ALL' && driver.status !== statusFilter) return false;
      return true;
    });
  }, [search, statusFilter]);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: Driver, b: Driver) => a.name.localeCompare(b.name),
      render: (name: string) => <Text strong style={{ color: COLORS.primary }}>{name}</Text>,
    },
    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
    {
      title: 'Vehicle',
      key: 'vehicle',
      render: (_: unknown, record: Driver) => (
        <div>
          <div>{record.vehicle.type}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>{record.vehicle.plateNumber}</Text>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: Driver['status']) => <DriverStatusBadge status={status} />,
    },
    {
      title: 'Rating',
      dataIndex: 'rating',
      key: 'rating',
      sorter: (a: Driver, b: Driver) => a.rating - b.rating,
      render: (rating: number) => (
        <Flex align="center" gap={4}>
          <Rate disabled defaultValue={rating} allowHalf style={{ fontSize: 14 }} />
          <Text style={{ fontSize: 12 }}>{rating}</Text>
        </Flex>
      ),
    },
    {
      title: 'Trips',
      dataIndex: 'tripsCompleted',
      key: 'tripsCompleted',
      sorter: (a: Driver, b: Driver) => a.tripsCompleted - b.tripsCompleted,
      render: (trips: number) => <Text strong>{trips}</Text>,
    },
    {
      title: 'Earnings',
      dataIndex: 'earnings',
      key: 'earnings',
      sorter: (a: Driver, b: Driver) => a.earnings - b.earnings,
      render: (earnings: number) => <Text strong>AED {earnings.toLocaleString()}</Text>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Drivers"
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Drivers' }]}
      />

      <Card styles={{ body: { padding: 16 } }} style={{ marginBottom: 16 }}>
        <Flex wrap gap={12}>
          <Input
            placeholder="Search drivers..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 280 }}
            allowClear
          />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 160 }}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              ...DRIVER_STATUSES.map((s) => ({ value: s, label: s.replace(/_/g, ' ') })),
            ]}
          />
        </Flex>
      </Card>

      <Card>
        <Table
          dataSource={filtered}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `${total} drivers` }}
          size="middle"
          onRow={(record) => ({
            onClick: () => navigate(`/drivers/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>
    </div>
  );
}
