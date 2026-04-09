import { useState, useMemo, useEffect } from 'react';
import { Table, Input, Select, DatePicker, Card, Typography, Flex, Space } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import PageHeader from '../../components/PageHeader';
import { OrderStatusBadge } from '../../components/StatusBadge';
import { fetchOrders } from '../../api/orders';
import { mockOrders, mockDrivers } from '../../mocks/data';
import { COLORS } from '../../theme';
import type { Order, OrderStatus } from '../../types';
import { ORDER_STATUSES } from '../../types';

const { Text } = Typography;
const { RangePicker } = DatePicker;

export default function OrdersListPage() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [driverFilter, setDriverFilter] = useState<string>('ALL');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);

  useEffect(() => {
    fetchOrders({ page: 1, limit: 100 })
      .then(setOrders)
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    return orders.filter((order) => {
      if (search) {
        const q = search.toLowerCase();
        const matchesSearch = order.orderNumber.toLowerCase().includes(q)
          || order.customerName.toLowerCase().includes(q)
          || order.pickupAddress.toLowerCase().includes(q)
          || order.dropoffAddress.toLowerCase().includes(q);
        if (!matchesSearch) return false;
      }
      if (statusFilter !== 'ALL' && order.status !== statusFilter) return false;
      if (driverFilter !== 'ALL' && order.driverId !== driverFilter) return false;
      if (dateRange?.[0] && dateRange?.[1]) {
        const orderDate = dayjs(order.scheduledDate);
        if (orderDate.isBefore(dateRange[0], 'day') || orderDate.isAfter(dateRange[1], 'day')) return false;
      }
      return true;
    });
  }, [search, statusFilter, driverFilter, dateRange]);

  const columns = [
    {
      title: 'Order #',
      dataIndex: 'orderNumber',
      key: 'orderNumber',
      sorter: (a: Order, b: Order) => a.orderNumber.localeCompare(b.orderNumber),
      render: (text: string) => <Text strong style={{ color: COLORS.primary }}>{text}</Text>,
    },
    {
      title: 'Customer',
      dataIndex: 'customerName',
      key: 'customerName',
      sorter: (a: Order, b: Order) => a.customerName.localeCompare(b.customerName),
    },
    {
      title: 'From → To',
      key: 'route',
      render: (_: unknown, record: Order) => (
        <div style={{ maxWidth: 260 }}>
          <Text style={{ fontSize: 12 }} ellipsis>
            {record.pickupAddress.split(',')[0]}
          </Text>
          <br />
          <Text type="secondary" style={{ fontSize: 12 }} ellipsis>
            → {record.dropoffAddress.split(',')[0]}
          </Text>
        </div>
      ),
    },
    {
      title: 'Date',
      dataIndex: 'scheduledDate',
      key: 'scheduledDate',
      sorter: (a: Order, b: Order) => dayjs(a.scheduledDate).unix() - dayjs(b.scheduledDate).unix(),
      render: (date: string, record: Order) => (
        <div>
          <div>{dayjs(date).format('MMM D, YYYY')}</div>
          <Text type="secondary" style={{ fontSize: 12 }}>{record.scheduledTime}</Text>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: Order['status']) => <OrderStatusBadge status={status} />,
    },
    {
      title: 'Driver',
      dataIndex: 'driverName',
      key: 'driverName',
      render: (name: string | undefined) => name ?? <Text type="secondary">Unassigned</Text>,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      sorter: (a: Order, b: Order) => a.amount - b.amount,
      render: (amount: number) => <Text strong>AED {amount.toLocaleString()}</Text>,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Orders"
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Orders' }]}
      />

      <Card styles={{ body: { padding: 16 } }} style={{ marginBottom: 16 }}>
        <Flex wrap gap={12}>
          <Input
            placeholder="Search orders..."
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 240 }}
            allowClear
          />
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            style={{ width: 160 }}
            options={[
              { value: 'ALL', label: 'All Statuses' },
              ...ORDER_STATUSES.map((s) => ({ value: s, label: s.replace(/_/g, ' ') })),
            ]}
          />
          <Select
            value={driverFilter}
            onChange={setDriverFilter}
            style={{ width: 180 }}
            options={[
              { value: 'ALL', label: 'All Drivers' },
              ...mockDrivers.map((d) => ({ value: d.id, label: d.name })),
            ]}
          />
          <Space>
            <RangePicker
              onChange={(dates) => setDateRange(dates as [Dayjs | null, Dayjs | null] | null)}
              style={{ width: 260 }}
            />
          </Space>
        </Flex>
      </Card>

      <Card>
        <Table
          dataSource={filtered}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `${total} orders` }}
          size="middle"
          onRow={(record) => ({
            onClick: () => navigate(`/orders/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>
    </div>
  );
}
