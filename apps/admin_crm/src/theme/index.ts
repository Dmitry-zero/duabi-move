import type { ThemeConfig } from 'antd';

export const COLORS = {
  primary: '#1B4B7D',
  primaryLight: '#2A6BAD',
  primaryDark: '#133758',
  secondary: '#F5A623',
  secondaryLight: '#FFD080',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  textPrimary: '#1A1A2E',
  textSecondary: '#6B7280',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
} as const;

export const ORDER_STATUS_COLORS: Record<string, string> = {
  PENDING: 'orange',
  CONFIRMED: 'blue',
  DRIVER_EN_ROUTE: 'geekblue',
  AT_PICKUP: 'purple',
  LOADING: 'purple',
  IN_TRANSIT: 'cyan',
  AT_DROPOFF: 'geekblue',
  UNLOADING: 'purple',
  COMPLETED: 'green',
  CANCELLED: 'red',
};

export const DRIVER_STATUS_COLORS: Record<string, string> = {
  AVAILABLE: 'green',
  ON_JOB: 'blue',
  OFFLINE: 'default',
  SUSPENDED: 'red',
};

export const TICKET_PRIORITY_COLORS: Record<string, string> = {
  LOW: 'default',
  MEDIUM: 'blue',
  HIGH: 'orange',
  URGENT: 'red',
};

const theme: ThemeConfig = {
  token: {
    colorPrimary: COLORS.primary,
    colorSuccess: COLORS.success,
    colorWarning: COLORS.warning,
    colorError: COLORS.error,
    colorInfo: COLORS.info,
    colorBgLayout: COLORS.background,
    colorBgContainer: COLORS.surface,
    borderRadius: 8,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif",
  },
  components: {
    Layout: {
      siderBg: '#001529',
      headerBg: COLORS.surface,
    },
    Menu: {
      darkItemBg: '#001529',
      darkItemSelectedBg: COLORS.primary,
    },
    Card: {
      paddingLG: 24,
    },
    Table: {
      headerBg: '#FAFBFC',
    },
  },
};

export default theme;
