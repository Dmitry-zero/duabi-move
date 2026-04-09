import { Tag } from 'antd';
import type { OrderStatus, DriverStatus, TicketStatus } from '../types';
import { ORDER_STATUS_COLORS, DRIVER_STATUS_COLORS } from '../theme';

const TICKET_STATUS_COLORS: Record<string, string> = {
  OPEN: 'orange',
  IN_PROGRESS: 'blue',
  RESOLVED: 'green',
  CLOSED: 'default',
};

function formatLabel(status: string): string {
  return status.replace(/_/g, ' ');
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Tag color={ORDER_STATUS_COLORS[status]}>{formatLabel(status)}</Tag>;
}

export function DriverStatusBadge({ status }: { status: DriverStatus }) {
  return <Tag color={DRIVER_STATUS_COLORS[status]}>{formatLabel(status)}</Tag>;
}

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return <Tag color={TICKET_STATUS_COLORS[status]}>{formatLabel(status)}</Tag>;
}
