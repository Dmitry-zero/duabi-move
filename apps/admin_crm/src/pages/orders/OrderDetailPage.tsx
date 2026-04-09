import { useState, useEffect } from 'react';
import { Card, Row, Col, Descriptions, Tag, Button, Select, Modal, Typography, Flex, Divider, Space, message, Spin } from 'antd';
import {
  ArrowLeftOutlined,
  UserOutlined,
  PhoneOutlined,
  CarOutlined,
  DollarOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import PageHeader from '../../components/PageHeader';
import { OrderStatusBadge } from '../../components/StatusBadge';
import OrderTimeline from '../../components/OrderTimeline';
import { fetchOrder, assignDriverToOrder, cancelOrder } from '../../api/orders';
import { fetchDrivers } from '../../api/drivers';
import { mockOrders, mockDrivers } from '../../mocks/data';
import { COLORS } from '../../theme';
import type { Order, Driver } from '../../types';

const { Title, Text } = Typography;

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<string | undefined>();
  const [order, setOrder] = useState<Order | undefined>(mockOrders.find((o) => o.id === id));
  const [drivers, setDrivers] = useState<Driver[]>(mockDrivers);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetchOrder(id).then(setOrder).catch(() => {}),
      fetchDrivers().then(setDrivers).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [id]);

  if (loading && !order) return <Spin size="large" style={{ display: 'flex', justifyContent: 'center', padding: 80 }} />;

  if (!order) {
    return (
      <div style={{ textAlign: 'center', padding: 80 }}>
        <Title level={4}>Order not found</Title>
        <Button onClick={() => navigate('/orders')}>Back to Orders</Button>
      </div>
    );
  }

  const availableDrivers = drivers.filter((d) => d.status === 'AVAILABLE' || d.status === 'OFFLINE');

  const handleAssignDriver = async () => {
    if (selectedDriver && id) {
      try {
        const updated = await assignDriverToOrder(id, selectedDriver);
        setOrder(updated);
        messageApi.success('Driver assigned successfully');
      } catch {
        messageApi.error('Failed to assign driver. Check backend connection.');
      }
      setAssignModalOpen(false);
    }
  };

  const handleCancelOrder = () => {
    Modal.confirm({
      title: 'Cancel this order?',
      content: 'This action cannot be undone. The customer will be notified.',
      okText: 'Yes, Cancel Order',
      okType: 'danger',
      onOk: async () => {
        if (!id) return;
        try {
          const updated = await cancelOrder(id, 'Cancelled by admin');
          setOrder(updated);
          messageApi.success('Order cancelled');
        } catch {
          messageApi.error('Failed to cancel order. Check backend connection.');
        }
      },
    });
  };

  const handleRefund = () => {
    if (!order) return;
    Modal.confirm({
      title: `Refund AED ${order.amount.toLocaleString()}?`,
      content: 'The refund will be processed to the original payment method.',
      okText: 'Process Refund',
      onOk: () => messageApi.success('Refund processed'),
    });
  };

  const paymentStatusColor = order.paymentStatus === 'PAID' ? 'green' : order.paymentStatus === 'REFUNDED' ? 'orange' : 'default';

  return (
    <div>
      {contextHolder}
      <PageHeader
        title={order.orderNumber}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Orders', path: '/orders' },
          { label: order.orderNumber },
        ]}
        extra={
          <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/orders')}>
            Back
          </Button>
        }
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="Order Details" style={{ marginBottom: 16 }}>
            <Descriptions column={{ xs: 1, sm: 2 }} size="small">
              <Descriptions.Item label="Status"><OrderStatusBadge status={order.status} /></Descriptions.Item>
              <Descriptions.Item label="Move Size"><Tag>{order.moveSize}</Tag></Descriptions.Item>
              <Descriptions.Item label="Scheduled">{dayjs(order.scheduledDate).format('MMM D, YYYY')} at {order.scheduledTime}</Descriptions.Item>
              <Descriptions.Item label="Created">{dayjs(order.createdAt).format('MMM D, YYYY')}</Descriptions.Item>
              <Descriptions.Item label="Pickup" span={2}>
                <Text copyable>{order.pickupAddress}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Dropoff" span={2}>
                <Text copyable>{order.dropoffAddress}</Text>
              </Descriptions.Item>
              {order.notes && (
                <Descriptions.Item label="Notes" span={2}>
                  <Text type="warning">{order.notes}</Text>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <Row gutter={[16, 16]}>
            <Col xs={24} md={12}>
              <Card
                title={<><UserOutlined style={{ marginRight: 8 }} />Customer</>}
                size="small"
                style={{ marginBottom: 16 }}
              >
                <Flex vertical gap={4}>
                  <Text strong>{order.customerName}</Text>
                  <Text><PhoneOutlined style={{ marginRight: 4 }} />{order.customerPhone}</Text>
                  <Button
                    type="link"
                    size="small"
                    style={{ padding: 0, width: 'fit-content' }}
                    onClick={() => navigate(`/customers/${order.customerId}`)}
                  >
                    View Profile
                  </Button>
                </Flex>
              </Card>
            </Col>
            <Col xs={24} md={12}>
              <Card
                title={<><CarOutlined style={{ marginRight: 8 }} />Driver</>}
                size="small"
                style={{ marginBottom: 16 }}
              >
                {order.driverName ? (
                  <Flex vertical gap={4}>
                    <Text strong>{order.driverName}</Text>
                    <Button
                      type="link"
                      size="small"
                      style={{ padding: 0, width: 'fit-content' }}
                      onClick={() => navigate(`/drivers/${order.driverId}`)}
                    >
                      View Profile
                    </Button>
                  </Flex>
                ) : (
                  <Flex vertical gap={8}>
                    <Text type="secondary">No driver assigned</Text>
                    <Button type="primary" size="small" onClick={() => setAssignModalOpen(true)}>
                      Assign Driver
                    </Button>
                  </Flex>
                )}
              </Card>
            </Col>
          </Row>

          <Card
            title={<><DollarOutlined style={{ marginRight: 8 }} />Payment</>}
            style={{ marginBottom: 16 }}
          >
            <Descriptions column={{ xs: 1, sm: 2 }} size="small">
              <Descriptions.Item label="Method">{order.paymentMethod}</Descriptions.Item>
              <Descriptions.Item label="Payment Status"><Tag color={paymentStatusColor}>{order.paymentStatus}</Tag></Descriptions.Item>
            </Descriptions>
            <Divider style={{ margin: '12px 0' }} />
            <Flex vertical gap={6}>
              <Flex justify="space-between">
                <Text>Base rate ({order.moveSize})</Text>
                <Text>AED {(order.amount - order.extras.reduce((s, e) => s + e.price * e.quantity, 0)).toLocaleString()}</Text>
              </Flex>
              {order.extras.map((extra, i) => (
                <Flex key={i} justify="space-between">
                  <Text type="secondary">{extra.name} × {extra.quantity}</Text>
                  <Text type="secondary">AED {(extra.price * extra.quantity).toLocaleString()}</Text>
                </Flex>
              ))}
              <Divider style={{ margin: '8px 0' }} />
              <Flex justify="space-between">
                <Text strong style={{ fontSize: 16 }}>Total</Text>
                <Text strong style={{ fontSize: 16, color: COLORS.primary }}>AED {order.amount.toLocaleString()}</Text>
              </Flex>
            </Flex>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card title="Timeline" style={{ marginBottom: 16 }}>
            <OrderTimeline events={order.timeline} />
          </Card>

          <Card title="Actions">
            <Space direction="vertical" style={{ width: '100%' }}>
              {!order.driverName && order.status !== 'CANCELLED' && order.status !== 'COMPLETED' && (
                <Button type="primary" block onClick={() => setAssignModalOpen(true)}>
                  Assign Driver
                </Button>
              )}
              {order.status !== 'CANCELLED' && order.status !== 'COMPLETED' && (
                <Button danger block onClick={handleCancelOrder}>
                  Cancel Order
                </Button>
              )}
              {order.paymentStatus === 'PAID' && order.status === 'CANCELLED' && (
                <Button block onClick={handleRefund}>
                  Process Refund
                </Button>
              )}
            </Space>
          </Card>
        </Col>
      </Row>

      <Modal
        title="Assign Driver"
        open={assignModalOpen}
        onOk={handleAssignDriver}
        onCancel={() => setAssignModalOpen(false)}
        okText="Assign"
        okButtonProps={{ disabled: !selectedDriver }}
      >
        <div style={{ marginTop: 16 }}>
          <Text style={{ display: 'block', marginBottom: 8 }}>Select an available driver:</Text>
          <Select
            placeholder="Choose driver..."
            style={{ width: '100%' }}
            value={selectedDriver}
            onChange={setSelectedDriver}
            options={availableDrivers.map((d) => ({
              value: d.id,
              label: `${d.name} - ${d.vehicle.type} (⭐ ${d.rating})`,
            }))}
          />
        </div>
      </Modal>
    </div>
  );
}
