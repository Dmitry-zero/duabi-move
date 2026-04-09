import { useState } from 'react';
import { Card, Table, InputNumber, Button, Tag, Switch, Typography, Flex, Modal, Form, Input, Select, Row, Col, message } from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import PageHeader from '../../components/PageHeader';
import { mockPricingRates, mockExtrasPricing, mockPromoCodes } from '../../mocks/data';
import { COLORS } from '../../theme';
import type { PricingRate, PromoCode } from '../../types';

const { Text } = Typography;

export default function PricingPage() {
  const [messageApi, contextHolder] = message.useMessage();
  const [rates, setRates] = useState(mockPricingRates);
  const [extras] = useState(mockExtrasPricing);
  const [promos, setPromos] = useState(mockPromoCodes);
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleRateChange = (index: number, field: keyof PricingRate, value: number | null) => {
    if (value === null) return;
    setRates((prev) => prev.map((r, i) => (i === index ? { ...r, [field]: value } : r)));
  };

  const handleSaveRates = () => {
    messageApi.success('Pricing rates updated');
  };

  const handleTogglePromo = (promoId: string) => {
    setPromos((prev) => prev.map((p) => (p.id === promoId ? { ...p, isActive: !p.isActive } : p)));
  };

  const handleCreatePromo = () => {
    form.validateFields().then((values) => {
      const newPromo: PromoCode = {
        id: `promo-${Date.now()}`,
        code: values.code,
        discount: values.discount,
        discountType: values.discountType,
        usageCount: 0,
        maxUsage: values.maxUsage,
        validFrom: values.validFrom,
        validUntil: values.validUntil,
        isActive: true,
      };
      setPromos((prev) => [...prev, newPromo]);
      setPromoModalOpen(false);
      form.resetFields();
      messageApi.success('Promo code created');
    });
  };

  const rateColumns = [
    { title: 'Move Size', dataIndex: 'moveSize', key: 'moveSize', render: (size: string) => <Tag color="blue">{size}</Tag> },
    {
      title: 'Base Rate (AED)',
      dataIndex: 'baseRate',
      key: 'baseRate',
      render: (value: number, _record: PricingRate, index: number) => (
        <InputNumber
          value={value}
          min={0}
          step={50}
          formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          onChange={(v) => handleRateChange(index, 'baseRate', v)}
          style={{ width: 120 }}
        />
      ),
    },
    {
      title: 'Per KM (AED)',
      dataIndex: 'perKm',
      key: 'perKm',
      render: (value: number, _record: PricingRate, index: number) => (
        <InputNumber
          value={value}
          min={0}
          step={0.5}
          precision={1}
          onChange={(v) => handleRateChange(index, 'perKm', v)}
          style={{ width: 100 }}
        />
      ),
    },
  ];

  const extrasColumns = [
    { title: 'Service', dataIndex: 'name', key: 'name' },
    {
      title: 'Price (AED)',
      dataIndex: 'price',
      key: 'price',
      render: (price: number) => <Text strong>AED {price}</Text>,
    },
    { title: 'Unit', dataIndex: 'unit', key: 'unit', render: (unit: string) => <Text type="secondary">{unit}</Text> },
    {
      title: 'Action',
      key: 'action',
      render: () => <Button type="link" icon={<EditOutlined />} size="small">Edit</Button>,
    },
  ];

  const promoColumns = [
    {
      title: 'Code',
      dataIndex: 'code',
      key: 'code',
      render: (code: string) => <Text strong copyable style={{ color: COLORS.primary }}>{code}</Text>,
    },
    {
      title: 'Discount',
      key: 'discount',
      render: (_: unknown, record: PromoCode) => (
        <Text strong>
          {record.discountType === 'PERCENTAGE' ? `${record.discount}%` : `AED ${record.discount}`}
        </Text>
      ),
    },
    {
      title: 'Usage',
      key: 'usage',
      render: (_: unknown, record: PromoCode) => (
        <Text>{record.usageCount} / {record.maxUsage}</Text>
      ),
    },
    {
      title: 'Valid Period',
      key: 'period',
      render: (_: unknown, record: PromoCode) => (
        <Text style={{ fontSize: 12 }}>
          {dayjs(record.validFrom).format('MMM D')} → {dayjs(record.validUntil).format('MMM D, YYYY')}
        </Text>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      render: (_: unknown, record: PromoCode) => (
        <Switch
          checked={record.isActive}
          onChange={() => handleTogglePromo(record.id)}
          checkedChildren="Active"
          unCheckedChildren="Inactive"
        />
      ),
    },
  ];

  return (
    <div>
      {contextHolder}
      <PageHeader
        title="Pricing Management"
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Pricing' }]}
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <Card
            title="Base Rates"
            extra={<Button type="primary" onClick={handleSaveRates}>Save Changes</Button>}
            style={{ marginBottom: 16 }}
          >
            <Table
              dataSource={rates}
              columns={rateColumns}
              rowKey="moveSize"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={10}>
          <Card title="Extra Services" style={{ marginBottom: 16 }}>
            <Table
              dataSource={extras}
              columns={extrasColumns}
              rowKey="name"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="Promo Codes"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setPromoModalOpen(true)}>
            New Code
          </Button>
        }
      >
        <Table
          dataSource={promos}
          columns={promoColumns}
          rowKey="id"
          pagination={false}
          size="middle"
        />
      </Card>

      <Modal
        title="Create Promo Code"
        open={promoModalOpen}
        onOk={handleCreatePromo}
        onCancel={() => { setPromoModalOpen(false); form.resetFields(); }}
        okText="Create"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="code" label="Code" rules={[{ required: true, message: 'Enter promo code' }]}>
            <Input placeholder="e.g. SUMMER50" style={{ textTransform: 'uppercase' }} />
          </Form.Item>
          <Flex gap={12}>
            <Form.Item name="discountType" label="Type" initialValue="PERCENTAGE" style={{ flex: 1 }}
              rules={[{ required: true }]}>
              <Select options={[
                { value: 'PERCENTAGE', label: 'Percentage (%)' },
                { value: 'FIXED', label: 'Fixed (AED)' },
              ]} />
            </Form.Item>
            <Form.Item name="discount" label="Discount" rules={[{ required: true, message: 'Enter amount' }]} style={{ flex: 1 }}>
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>
          </Flex>
          <Form.Item name="maxUsage" label="Max Usage" rules={[{ required: true, message: 'Enter max usage' }]}>
            <InputNumber min={1} style={{ width: '100%' }} />
          </Form.Item>
          <Flex gap={12}>
            <Form.Item name="validFrom" label="Valid From" style={{ flex: 1 }} rules={[{ required: true }]}>
              <Input type="date" />
            </Form.Item>
            <Form.Item name="validUntil" label="Valid Until" style={{ flex: 1 }} rules={[{ required: true }]}>
              <Input type="date" />
            </Form.Item>
          </Flex>
        </Form>
      </Modal>
    </div>
  );
}
