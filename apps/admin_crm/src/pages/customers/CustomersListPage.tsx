import { useState, useMemo, useEffect } from 'react';
import { Table, Input, Card, Typography } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import PageHeader from '../../components/PageHeader';
import { fetchCustomers } from '../../api/customers';
import { mockCustomers } from '../../mocks/data';
import type { Customer } from '../../types';
import { COLORS } from '../../theme';

const { Text } = Typography;

export default function CustomersListPage() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchCustomers({ page: 1, limit: 100 })
      .then(setCustomers)
      .catch(() => {});
  }, []);

  const filtered = useMemo(() => {
    if (!search) return customers;
    const q = search.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q),
    );
  }, [search]);

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a: Customer, b: Customer) => a.name.localeCompare(b.name),
      render: (name: string) => <Text strong style={{ color: COLORS.primary }}>{name}</Text>,
    },
    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Nationality', dataIndex: 'nationality', key: 'nationality' },
    {
      title: 'Orders',
      dataIndex: 'ordersCount',
      key: 'ordersCount',
      sorter: (a: Customer, b: Customer) => a.ordersCount - b.ordersCount,
      render: (count: number) => <Text strong>{count}</Text>,
    },
    {
      title: 'Total Spent',
      dataIndex: 'totalSpent',
      key: 'totalSpent',
      sorter: (a: Customer, b: Customer) => a.totalSpent - b.totalSpent,
      render: (amount: number) => <Text strong>AED {amount.toLocaleString()}</Text>,
    },
    {
      title: 'Last Order',
      dataIndex: 'lastOrderDate',
      key: 'lastOrderDate',
      sorter: (a: Customer, b: Customer) => dayjs(a.lastOrderDate).unix() - dayjs(b.lastOrderDate).unix(),
      render: (date: string) => dayjs(date).format('MMM D, YYYY'),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Customers"
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Customers' }]}
      />

      <Card styles={{ body: { padding: 16 } }} style={{ marginBottom: 16 }}>
        <Input
          placeholder="Search customers by name, email, or phone..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 360 }}
          allowClear
        />
      </Card>

      <Card>
        <Table
          dataSource={filtered}
          columns={columns}
          rowKey="id"
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `${total} customers` }}
          size="middle"
          onRow={(record) => ({
            onClick: () => navigate(`/customers/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>
    </div>
  );
}
