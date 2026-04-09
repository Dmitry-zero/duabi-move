import { useState } from 'react';
import { Card, Table, Switch, Tag, Button, Typography, Flex, Modal, Form, Input, Select, TimePicker, Row, Col, message } from 'antd';
import { PlusOutlined, UserOutlined, EnvironmentOutlined, ClockCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import PageHeader from '../../components/PageHeader';
import { mockTeamMembers, mockServiceAreas, mockBusinessHours } from '../../mocks/data';
import type { TeamMember, ServiceArea, BusinessHours } from '../../types';
import { COLORS } from '../../theme';

const { Text } = Typography;

export default function SettingsPage() {
  const [messageApi, contextHolder] = message.useMessage();
  const [team, setTeam] = useState(mockTeamMembers);
  const [areas, setAreas] = useState(mockServiceAreas);
  const [hours, setHours] = useState(mockBusinessHours);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [form] = Form.useForm();

  const handleToggleArea = (areaId: string) => {
    setAreas((prev) => prev.map((a) => (a.id === areaId ? { ...a, isActive: !a.isActive } : a)));
  };

  const handleToggleDay = (dayName: string) => {
    setHours((prev) => prev.map((h) => (h.day === dayName ? { ...h, isOpen: !h.isOpen } : h)));
  };

  const handleTimeChange = (dayName: string, field: 'open' | 'close', value: string) => {
    setHours((prev) => prev.map((h) => (h.day === dayName ? { ...h, [field]: value } : h)));
  };

  const handleAddMember = () => {
    form.validateFields().then((values) => {
      const newMember: TeamMember = {
        id: `tm-${Date.now()}`,
        name: values.name,
        email: values.email,
        role: values.role,
        status: 'ACTIVE',
        lastActive: dayjs().format('YYYY-MM-DD HH:mm'),
      };
      setTeam((prev) => [...prev, newMember]);
      setTeamModalOpen(false);
      form.resetFields();
      messageApi.success('Team member added');
    });
  };

  const handleSaveHours = () => {
    messageApi.success('Business hours updated');
  };

  const teamColumns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (name: string) => <Text strong>{name}</Text>,
    },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => <Tag color="blue">{role}</Tag>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: TeamMember['status']) => (
        <Tag color={status === 'ACTIVE' ? 'green' : 'default'}>{status}</Tag>
      ),
    },
    {
      title: 'Last Active',
      dataIndex: 'lastActive',
      key: 'lastActive',
      render: (date: string) => dayjs(date).format('MMM D, HH:mm'),
    },
  ];

  return (
    <div>
      {contextHolder}
      <PageHeader
        title="Settings"
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Settings' }]}
      />

      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card
            title={<><UserOutlined style={{ marginRight: 8 }} />Team Management</>}
            extra={
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setTeamModalOpen(true)}>
                Add Member
              </Button>
            }
            style={{ marginBottom: 16 }}
          >
            <Table
              dataSource={team}
              columns={teamColumns}
              rowKey="id"
              pagination={false}
              size="middle"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title={<><EnvironmentOutlined style={{ marginRight: 8 }} />Service Areas</>}
          >
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {areas.map((area: ServiceArea) => (
                <Flex key={area.id} justify="space-between" align="center"
                  style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #f0f0f0' }}>
                  <Text>{area.name}</Text>
                  <Switch
                    checked={area.isActive}
                    onChange={() => handleToggleArea(area.id)}
                    size="small"
                  />
                </Flex>
              ))}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={<><ClockCircleOutlined style={{ marginRight: 8 }} />Business Hours</>}
            extra={<Button type="primary" size="small" onClick={handleSaveHours}>Save</Button>}
          >
            <Flex vertical gap={8}>
              {hours.map((h: BusinessHours) => (
                <Flex key={h.day} justify="space-between" align="center"
                  style={{
                    padding: '8px 12px', borderRadius: 6,
                    border: '1px solid #f0f0f0',
                    opacity: h.isOpen ? 1 : 0.5,
                  }}>
                  <Flex align="center" gap={8} style={{ width: 140 }}>
                    <Switch
                      checked={h.isOpen}
                      onChange={() => handleToggleDay(h.day)}
                      size="small"
                    />
                    <Text strong style={{ fontSize: 13 }}>{h.day}</Text>
                  </Flex>
                  {h.isOpen ? (
                    <Flex gap={8} align="center">
                      <TimePicker
                        value={dayjs(h.open, 'HH:mm')}
                        format="HH:mm"
                        onChange={(_d, timeString) => handleTimeChange(h.day, 'open', timeString as string)}
                        size="small"
                        style={{ width: 90 }}
                        minuteStep={30}
                      />
                      <Text type="secondary">to</Text>
                      <TimePicker
                        value={dayjs(h.close, 'HH:mm')}
                        format="HH:mm"
                        onChange={(_d, timeString) => handleTimeChange(h.day, 'close', timeString as string)}
                        size="small"
                        style={{ width: 90 }}
                        minuteStep={30}
                      />
                    </Flex>
                  ) : (
                    <Text type="secondary" style={{ color: COLORS.error }}>Closed</Text>
                  )}
                </Flex>
              ))}
            </Flex>
          </Card>
        </Col>
      </Row>

      <Modal
        title="Add Team Member"
        open={teamModalOpen}
        onOk={handleAddMember}
        onCancel={() => { setTeamModalOpen(false); form.resetFields(); }}
        okText="Add"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Full Name" rules={[{ required: true }]}>
            <Input placeholder="Enter name" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
            <Input placeholder="name@dubaimove.ae" />
          </Form.Item>
          <Form.Item name="role" label="Role" rules={[{ required: true }]}>
            <Select
              placeholder="Select role"
              options={[
                { value: 'Super Admin', label: 'Super Admin' },
                { value: 'Operations Manager', label: 'Operations Manager' },
                { value: 'Support Agent', label: 'Support Agent' },
                { value: 'Fleet Manager', label: 'Fleet Manager' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
