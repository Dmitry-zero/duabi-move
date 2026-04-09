import { useState } from 'react';
import { Card, Form, Input, Button, Typography, message, Flex } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { COLORS } from '../theme';

const { Title, Text } = Typography;

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading } = useAuthStore();
  const [messageApi, contextHolder] = message.useMessage();
  const [shakeForm, setShakeForm] = useState(false);

  const handleSubmit = async (values: { email: string; password: string }) => {
    const success = await login(values.email, values.password);
    if (success) {
      navigate('/');
    } else {
      setShakeForm(true);
      setTimeout(() => setShakeForm(false), 500);
      messageApi.error('Invalid credentials. Try admin@dubaimove.ae / admin123');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: `linear-gradient(135deg, ${COLORS.primary} 0%, #0D2B4A 50%, #0A1F35 100%)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    }}>
      {contextHolder}
      <Card
        style={{
          width: 420,
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          borderRadius: 16,
          border: 'none',
          animation: shakeForm ? 'shake 0.4s ease-in-out' : undefined,
        }}
        styles={{ body: { padding: 40 } }}
      >
        <Flex vertical align="center" style={{ marginBottom: 32 }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14,
            background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryLight} 100%)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 16,
          }}>
            <span style={{ fontSize: 22, fontWeight: 800, color: COLORS.secondary }}>DM</span>
          </div>
          <Title level={3} style={{ margin: 0, color: COLORS.textPrimary }}>Dubai Move</Title>
          <Text type="secondary">Admin CRM Panel</Text>
        </Flex>

        <Form layout="vertical" onFinish={handleSubmit} autoComplete="off" requiredMark={false}>
          <Form.Item
            name="email"
            rules={[
              { required: true, message: 'Enter your email' },
              { type: 'email', message: 'Enter a valid email' },
            ]}
          >
            <Input
              prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Email address"
              size="large"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Enter your password' }]}
          >
            <Input.Password
              prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
              placeholder="Password"
              size="large"
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 12 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              block
              size="large"
              style={{
                height: 48,
                fontWeight: 600,
                background: `linear-gradient(135deg, ${COLORS.primary} 0%, ${COLORS.primaryLight} 100%)`,
              }}
            >
              Sign In
            </Button>
          </Form.Item>

          <Text type="secondary" style={{ fontSize: 12, display: 'block', textAlign: 'center' }}>
            Demo: admin@dubaimove.ae / admin123
          </Text>
        </Form>
      </Card>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
}
