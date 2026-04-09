import { useState, useEffect } from 'react';
import { Card, Row, Col, Descriptions, Table, Button, Typography, Tag, Input, Flex, Spin, message } from 'antd';
import { ArrowLeftOutlined, UserOutlined, MailOutlined, PhoneOutlined, GlobalOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import PageHeader from '../../components/PageHeader';
import { OrderStatusBadge } from '../../components/StatusBadge';
import { fetchCustomer } from '../../api/customers';
import { fetchOrders } from '../../api/orders';
import { mockCustomers, mockOrders } from '../../mocks/data';
import { COLORS } from '../../theme';
import type { Order, Customer } from '../../types';

const { Title, Text } = Typography;
const { TextArea } = Input;

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [note, setNote] = useState('');
  const [customer, setCustomer] = useState<Customer | undefined>(mockCustomers.find((c) => c.id === id));
  const [customerOrders, setCustomerOrders] = useState<Order[]>(mockOrders.filter((o) => o.customerId === id));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetchCustomer(id).then((mapped) => { if (mapped) setCustomer(mapped); }).catch(() => {}),
      fetchOrders({ page: 1, limit: 100 }).then((orders) => setCustomerOrders(orders.filter((o) => o.customerId === id))).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [id]);

  if (loading && !customer) return <Spin size="large" style={{ display: 'flex', justifyContent: 'center', padding: 80 }} />;

  if (!customer) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <Title level={4}>Customer not found</Title>
        <Button onClick={() => navigate('/customers')}>Back to Customers</Button>
      </div>
    );
  }

  const orderColumns = [
    {
      title: 'Order #',
      dataIndex: 'orderNumber',
      key: 'orderNumber',
      render: (text: string) => <Text strong style={{ color: COLORS.primary }}>{text}</Text>,
    },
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
      render: (amount: number) => <Text strong>AED {amount.toLocaleString()}</Text>,
    },
  ];

  const handleSaveNote = () => {
    if (note.trim()) {
      messageApi.success('Note saved');
      setNote('');
    }
  };

  return (
    <div>
      {contextHolder}
      <PageHeader
        title={customer.name}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Customers', path: '/customers' },
          { label: customer.name },
        ]}
        extra={
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/customers')}>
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
                {customer.name.charAt(0)}
              </div>
              <Title level={4} style={{ margin: 0 }}>{customer.name}</Title>
              <Tag color="blue">{customer.nationality}</Tag>
            </Flex>

            <Descriptions column={1} size="small">
              <Descriptions.Item label={<><MailOutlined /> Email</>}>{customer.email}</Descriptions.Item>
              <Descriptions.Item label={<><PhoneOutlined /> Phone</>}>{customer.phone}</Descriptions.Item>
              <Descriptions.Item label={<><GlobalOutlined /> Nationality</>}>{customer.nationality}</Descriptions.Item>
              <Descriptions.Item label={<><UserOutlined /> Member Since</>}>{dayjs(customer.createdAt).format('MMM D, YYYY')}</Descriptions.Item>
            </Descriptions>
          </Card>

          <Card title="Quick Stats" style={{ marginBottom: 16 }}>
            <Flex vertical gap={12}>
              <Flex justify="space-between">
                <Text type="secondary">Total Orders</Text>
                <Text strong>{customer.ordersCount}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text type="secondary">Total Spent</Text>
                <Text strong style={{ color: COLORS.primary }}>AED {customer.totalSpent.toLocaleString()}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text type="secondary">Avg. Order Value</Text>
                <Text strong>AED {customer.ordersCount > 0 ? Math.round(customer.totalSpent / customer.ordersCount).toLocaleString() : 0}</Text>
              </Flex>
              <Flex justify="space-between">
                <Text type="secondary">Last Order</Text>
                <Text>{dayjs(customer.lastOrderDate).format('MMM D, YYYY')}</Text>
              </Flex>
            </Flex>
          </Card>

          <Card title="Notes">
            <Flex vertical gap={8}>
              <TextArea
                rows={3}
                placeholder="Add a note about this customer..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <Button type="primary" size="small" onClick={handleSaveNote} disabled={!note.trim()}>
                Save Note
              </Button>
              {customer.notes && (
                <div style={{ padding: 8, background: '#fffbe6', borderRadius: 6, marginTop: 4 }}>
                  <Text style={{ fontSize: 12 }}>{customer.notes}</Text>
                </div>
              )}
            </Flex>
          </Card>
        </Col>

        <Col xs={24} lg={16}>
          <Card title={`Order History (${customerOrders.length})`}>
            <Table
              dataSource={customerOrders}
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
        </Col>
      </Row>
    </div>
  );
}
