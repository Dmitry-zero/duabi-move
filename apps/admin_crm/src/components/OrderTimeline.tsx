import { Timeline, Tag } from 'antd';
import { ClockCircleOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { OrderEvent } from '../types';
import { ORDER_STATUS_COLORS } from '../theme';

interface OrderTimelineProps {
  events: OrderEvent[];
}

export default function OrderTimeline({ events }: OrderTimelineProps) {
  const sortedEvents = [...events].reverse();

  return (
    <Timeline
      items={sortedEvents.map((event, index) => ({
        color: index === 0 ? '#1B4B7D' : '#d9d9d9',
        dot: index === 0 ? <ClockCircleOutlined style={{ fontSize: 16 }} /> : undefined,
        children: (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Tag color={ORDER_STATUS_COLORS[event.status]} style={{ margin: 0 }}>
                {event.status.replace(/_/g, ' ')}
              </Tag>
              <span style={{ color: '#8c8c8c', fontSize: 12 }}>
                {dayjs(event.time).format('MMM D, HH:mm')}
              </span>
            </div>
            <div style={{ color: '#595959', fontSize: 14 }}>{event.description}</div>
          </div>
        ),
      }))}
    />
  );
}
