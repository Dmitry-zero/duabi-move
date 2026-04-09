import { Layout, Menu, Avatar, Dropdown, Badge, Popover, List, Button, Typography, Flex } from 'antd';
import {
  DashboardOutlined,
  ShoppingOutlined,
  UserOutlined,
  CarOutlined,
  CustomerServiceOutlined,
  DollarOutlined,
  SettingOutlined,
  BellOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useAppStore } from '../stores/appStore';
import { COLORS } from '../theme';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/orders', icon: <ShoppingOutlined />, label: 'Orders' },
  { key: '/customers', icon: <UserOutlined />, label: 'Customers' },
  { key: '/drivers', icon: <CarOutlined />, label: 'Drivers' },
  { key: '/support', icon: <CustomerServiceOutlined />, label: 'Support' },
  { key: '/pricing', icon: <DollarOutlined />, label: 'Pricing' },
  { key: '/settings', icon: <SettingOutlined />, label: 'Settings' },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { sidebarCollapsed, toggleSidebar, notifications, markNotificationRead, clearNotifications } = useAppStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  const selectedKey = menuItems
    .filter((item) => item.key !== '/')
    .find((item) => location.pathname.startsWith(item.key))?.key ?? '/';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const userDropdownItems = {
    items: [
      { key: 'profile', label: user?.name ?? 'Admin', disabled: true },
      { key: 'role', label: user?.role ?? 'Super Admin', disabled: true },
      { type: 'divider' as const },
      { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', danger: true },
    ],
    onClick: ({ key }: { key: string }) => {
      if (key === 'logout') handleLogout();
    },
  };

  const notificationsContent = (
    <div style={{ width: 320 }}>
      <Flex justify="space-between" align="center" style={{ padding: '0 0 12px' }}>
        <Text strong>Notifications</Text>
        <Button type="link" size="small" onClick={clearNotifications}>Mark all read</Button>
      </Flex>
      <List
        dataSource={notifications}
        renderItem={(item) => (
          <List.Item
            style={{
              padding: '8px 0',
              cursor: 'pointer',
              opacity: item.read ? 0.6 : 1,
            }}
            onClick={() => markNotificationRead(item.id)}
          >
            <List.Item.Meta
              title={<Text strong={!item.read} style={{ fontSize: 13 }}>{item.title}</Text>}
              description={
                <div>
                  <div style={{ fontSize: 12 }}>{item.message}</div>
                  <div style={{ fontSize: 11, color: '#8c8c8c', marginTop: 2 }}>{item.time}</div>
                </div>
              }
            />
          </List.Item>
        )}
      />
    </div>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={sidebarCollapsed}
        breakpoint="lg"
        onBreakpoint={(broken) => {
          if (broken) useAppStore.getState().setSidebarCollapsed(true);
        }}
        width={240}
        style={{ position: 'fixed', left: 0, top: 0, bottom: 0, zIndex: 10 }}
      >
        <div style={{
          height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}>
          {sidebarCollapsed ? (
            <span style={{ fontSize: 20, fontWeight: 700, color: COLORS.secondary }}>DM</span>
          ) : (
            <span style={{ fontSize: 18, fontWeight: 700, color: '#fff', letterSpacing: 0.5 }}>
              <span style={{ color: COLORS.secondary }}>Dubai</span> Move
            </span>
          )}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0, marginTop: 8 }}
        />
      </Sider>

      <Layout style={{ marginLeft: sidebarCollapsed ? 80 : 240, transition: 'margin-left 0.2s' }}>
        <Header style={{
          padding: '0 24px',
          background: COLORS.surface,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid #f0f0f0',
          position: 'sticky',
          top: 0,
          zIndex: 5,
          height: 64,
        }}>
          <Button
            type="text"
            icon={sidebarCollapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={toggleSidebar}
            style={{ fontSize: 16 }}
          />
          <Flex align="center" gap={16}>
            <Popover content={notificationsContent} trigger="click" placement="bottomRight">
              <Badge count={unreadCount} size="small">
                <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} />
              </Badge>
            </Popover>
            <Dropdown menu={userDropdownItems} trigger={['click']}>
              <Flex align="center" gap={8} style={{ cursor: 'pointer' }}>
                <Avatar style={{ background: COLORS.primary }} icon={<UserOutlined />} />
                {!sidebarCollapsed && <Text style={{ fontSize: 13 }}>{user?.name}</Text>}
              </Flex>
            </Dropdown>
          </Flex>
        </Header>

        <Content style={{ margin: 24, minHeight: 280 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
