import { useState, useEffect } from 'react';
import { Card, Row, Col, Descriptions, Table, Tag, Button, Typography, Rate, Flex, Spin } from 'antd';
import {
  ArrowLeftOutlined,
  PhoneOutlined,
  MailOutlined,
  CarOutlined,
  CalendarOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import PageHeader from '../../components/PageHeader';
import { DriverStatusBadge, OrderStatusBadge } from '../../components/StatusBadge';
import { fetchDriver } from '../../api/drivers';
import { fetchOrders } from '../../api/orders';
import { mockDrivers, mockOrders } from '../../mocks/data';
import { COLORS } from '../../theme';
import type { Order, Driver, DriverDocument } from '../../types';

const { Title, Text } = Typography;

export default function DriverDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [driver, setDriver] = useState<Driver | undefined>(mockDrivers.find((d) => d.id === id));
  const [driverOrders, setDriverOrders] = useState<Order[]>(mockOrders.filter((o) => o.driverId === id));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetchDriver(id).then(setDriver).catch(() => {}),
      fetchOrders({ page: 1, limit: 100 }).then((orders) => setDriverOrders(orders.filter((o) => o.driverId === id))).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [id]);

  if (loading && !driver) return <Spin size="large" style={{ display: 'flex', justifyContent: 'center', padding: 80 }} />;

  if (!driver) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <Title level={4}>Driver not found</Title>
        <Button onClick={() => navigate('/drivers')}>Back to Drivers</Button>
      </div>
    );
  }

  const docStatusColor = (status: DriverDocument['status']) =>
    status === 'VERIFIED' ? 'green' : status === 'PENDING' ? 'orange' : 'red';

  const tripColumns = [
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
      key: 'date',
      render: (date: string) => dayjs(date).format('MMM D, YYYY'),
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
      render: (amount: number) => <Text>AED {amount.toLocaleString()}</Text>,
    },
  ];

  return (
    <div>
      <PageHeader
        title={driver.name}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Drivers', path: '/drivers' },
          { label: driver.name },
        ]}
        extra={
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/drivers')}>
            Back
          </Button>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card style={{ marginBottom: 16 }}>
            <Flex vertical align="center" gap={12} style={{ marginBottom: 16 }}>
              <div style={{
                width: 72, height: 72, borderRadius: '50%',
                background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryLight} 100%)`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontSize: 28, fontWeight: 600,
              }}>
                {driver.name.charAt(0)}
              </div>
              <Title level={4} style={{ margin: 0 }}>{driver.name}</Title>
              <DriverStatusBadge status={driver.status} />
              <Rate disabled defaultValue={driver.rating} allowHalf />
              <Text type="secondary">{driver.rating} / 5.0</Text>
            </Flex>

            <Descriptions column={1} size="small">
              <Descriptions.Item label={<><PhoneOutlined /> Phone</>}>{driver.phone}</Descriptions.Item>
              <Descriptions.Item label={<><MailOutlined /> Email</>}>{driver.email}</Descriptions.Item>
              <Descriptions.Item label={<><CalendarOutlined /> Joined</>}>{dayjs(driver.joinedDate).format('MMM D, YYYY')}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="Performance" style={{ marginBottom: 16 }}>
            <Flex vertical gap={12}>
              <Flex justify="space-between">
                <Text type="secondary">Trips Completed</Text>
                <Text strong>{driver.tripsCompleted}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text type="secondary">Total Earnings</Text>
                <Text strong style={{ color: COLORS.primary }}>AED {driver.earnings.toLocaleString()}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text type="secondary">Avg. per Trip</Text>
                <Text strong>AED {driver.tripsCompleted > 0 ? Math.round(driver.earnings / driver.tripsCompleted).toLocaleString() : 0}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text type="secondary">Rating</Text>
                <Text strong>{driver.rating} ⭐</Text>
              </Flex>
            </Flex>
          </Card>

          <Card
            title={<><CarOutlined style={{ marginRight: 8 }} />Vehicle</>}
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Type"><Tag color="blue">{driver.vehicle.type}</Tag></Descriptions.Item>
              <Descriptions.Item label="Plate">{driver.vehicle.plateNumber}</Descriptions.Item>
              <Descriptions.Item label="Year">{driver.vehicle.year}</Descriptions.Item>
              <Descriptions.Item label="Capacity">{driver.vehicle.capacity}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} lg={16}>
          <Card
            title={<><SafetyCertificateOutlined style={{ marginRight: 8 }} />Documents</>}
            style={{ marginBottom: 16 }}
          >
            <Table
              dataSource={driver.documents}
              rowKey="type"
              pagination={false}
              size="small"
              columns={[
                { title: 'Document', dataIndex: 'type', key: 'type' },
                {
                  title: 'Status',
                  dataIndex: 'status',
                  key: 'status',
                  render: (status: DriverDocument['status']) => (
                    <Tag color={docStatusColor(status)}>{status}</Tag>
                  ),
                },
                {
                  title: 'Expiry Date',
                  dataIndex: 'expiryDate',
                  key: 'expiryDate',
                  render: (date: string) => {
                    const isExpired = dayjs(date).isBefore(dayjs());
                    const isSoon = dayjs(date).isBefore(dayjs().add(30, 'day'));
                    return (
                      <Text type={isExpired ? 'danger' : isSoon ? 'warning' : undefined}>
                        {dayjs(date).format('MMM D, YYYY')}
                        {isExpired && ' (Expired)'}
                        {!isExpired && isSoon && ' (Expiring soon)'}
                      </Text>
                    );
                  },
                },
              ]}
            />
          </Card>

          <Card title={`Trip History (${driverOrders.length})`}>
            <Table
              dataSource={driverOrders}
              columns={tripColumns}
              rowKey="id"
              pagination={{ pageSize: 5 }}
              size="middle"
              onRow={(record) => ({
                onClick: () => navigate(`/orders/${record.id}`),
                style: { cursor: 'pointer' },
              })}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
