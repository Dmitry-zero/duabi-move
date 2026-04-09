import { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Tag, Typography, Flex, Spin } from 'antd';
import {
  ShoppingOutlined,
  DollarOutlined,
  CarOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import dayjs from 'dayjs';
import StatsCard from '../components/StatsCard';
import PageHeader from '../components/PageHeader';
import { OrderStatusBadge } from '../components/StatusBadge';
import { fetchDashboardStats } from '../api/dashboard';
import { fetchOrders } from '../api/orders';
import { mockDashboardStats, mockChartData, mockOrders } from '../mocks/data';
import { COLORS } from '../theme';
import type { Order } from '../types';

const { Text } = Typography;

const orderColumns = [
  {
    title: 'Order #',
    dataIndex: 'orderNumber',
    key: 'orderNumber',
    render: (text: string) => <Text strong style={{ color: COLORS.primary }}>{text}</Text>,
  },
  { title: 'Customer', dataIndex: 'customerName', key: 'customerName' },
  {
    title: 'Route',
    key: 'route',
    render: (_: unknown, record: Order) => (
      <Text style={{ fontSize: 12 }}>
        {record.pickupAddress.split(',')[0]} → {record.dropoffAddress.split(',')[0]}
      </Text>
    ),
  },
  {
    title: 'Date',
    dataIndex: 'scheduledDate',
    key: 'scheduledDate',
    render: (date: string) => dayjs(date).format('MMM D'),
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    render: (status: Order['status']) => <OrderStatusBadge status={status} />,
  },
  {
    title: 'Amount',
    dataIndex: 'amount',
    key: 'amount',
    render: (amount: number) => <Text strong>AED {amount.toLocaleString()}</Text>,
  },
];

const chartDateFormatter = (date: string) => dayjs(date).format('MMM D');

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(mockDashboardStats);
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetchDashboardStats().then((data) =>
        setStats({
          todaysOrders: data.totalOrders,
          todaysOrdersTrend: 0,
          revenue: data.totalRevenue,
          revenueTrend: 0,
          activeDrivers: data.activeDrivers,
          activeDriversTrend: 0,
          pendingIssues: data.openTickets,
          pendingIssuesTrend: 0,
        })
      ).catch(() => {}),
      fetchOrders({ page: 1, limit: 50 }).then(setOrders).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const recentOrders = [...orders]
    .sort((a, b) => dayjs(b.createdAt).unix() - dayjs(a.createdAt).unix())
    .slice(0, 8);

  if (loading) return <Spin size="large" style={{ display: 'flex', justifyContent: 'center', padding: 80 }} />;

  return (
    <div>
      <PageHeader
        title="Dashboard"
        breadcrumbs={[{ label: 'Dashboard' }]}
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard
            title="Today's Orders"
            value={stats.todaysOrders}
            trend={stats.todaysOrdersTrend}
            icon={<ShoppingOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard
            title="Revenue (Today)"
            value={stats.revenue}
            prefix="AED"
            trend={stats.revenueTrend}
            icon={<DollarOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard
            title="Active Drivers"
            value={stats.activeDrivers}
            trend={stats.activeDriversTrend}
            icon={<CarOutlined />}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatsCard
            title="Pending Issues"
            value={stats.pendingIssues}
            trend={stats.pendingIssuesTrend}
            icon={<WarningOutlined />}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} lg={14}>
          <Card title="Orders Trend" styles={{ body: { paddingTop: 12 } }}>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={mockChartData}>
                <defs>
                  <linearGradient id="orderGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.primary} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS.primary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tickFormatter={chartDateFormatter} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip labelFormatter={(label) => chartDateFormatter(String(label))} />
                <Area type="monotone" dataKey="orders" stroke={COLORS.primary} fill="url(#orderGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Daily Revenue (AED)" styles={{ body: { paddingTop: 12 } }}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={mockChartData.slice(-10)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" tickFormatter={chartDateFormatter} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip labelFormatter={(label) => chartDateFormatter(String(label))} formatter={(value) => [`AED ${Number(value).toLocaleString()}`, 'Revenue']} />
                <Bar dataKey="revenue" fill={COLORS.secondary} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Card
        title="Recent Orders"
        extra={<a onClick={() => navigate('/orders')}>View All</a>}
      >
        <Table
          dataSource={recentOrders}
          columns={orderColumns}
          rowKey="id"
          pagination={false}
          size="middle"
          onRow={(record) => ({
            onClick: () => navigate(`/orders/${record.id}`),
            style: { cursor: 'pointer' },
          })}
        />
      </Card>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col xs={24} lg={12}>
          <Card title="Order Status Breakdown">
            <Flex vertical gap={12}>
              {[
                { status: 'PENDING', count: orders.filter((o) => o.status === 'PENDING').length },
                { status: 'CONFIRMED', count: orders.filter((o) => o.status === 'CONFIRMED').length },
                { status: 'IN_TRANSIT', count: orders.filter((o) => o.status === 'IN_TRANSIT').length },
                { status: 'COMPLETED', count: orders.filter((o) => o.status === 'COMPLETED').length },
                { status: 'CANCELLED', count: orders.filter((o) => o.status === 'CANCELLED').length },
              ].map((item) => (
                <Flex key={item.status} justify="space-between" align="center">
                  <Tag color={
                    item.status === 'PENDING' ? 'orange' :
                    item.status === 'CONFIRMED' ? 'blue' :
                    item.status === 'IN_TRANSIT' ? 'cyan' :
                    item.status === 'COMPLETED' ? 'green' : 'red'
                  }>
                    {item.status.replace(/_/g, ' ')}
                  </Tag>
                  <Text strong>{item.count}</Text>
                </Flex>
              ))}
            </Flex>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Top Drivers (This Month)">
            <Flex vertical gap={12}>
              {[
                { name: 'Omar Sheikh', trips: 28, rating: 4.9 },
                { name: 'Khalid Ibrahim', trips: 24, rating: 4.7 },
                { name: 'Mohammed Al-Farsi', trips: 22, rating: 4.8 },
                { name: 'Ravi Kumar', trips: 19, rating: 4.6 },
                { name: 'Arjun Singh', trips: 15, rating: 4.4 },
              ].map((driver, i) => (
                <Flex key={driver.name} justify="space-between" align="center">
                  <Flex align="center" gap={8}>
                    <span style={{
                      width: 24, height: 24, borderRadius: 12, fontSize: 12, fontWeight: 600,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: i < 3 ? COLORS.secondary : '#f0f0f0',
                      color: i < 3 ? '#fff' : '#666',
                    }}>
                      {i + 1}
                    </span>
                    <Text>{driver.name}</Text>
                  </Flex>
                  <Flex gap={16}>
                    <Text type="secondary">{driver.trips} trips</Text>
                    <Text strong>⭐ {driver.rating}</Text>
                  </Flex>
                </Flex>
              ))}
            </Flex>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
