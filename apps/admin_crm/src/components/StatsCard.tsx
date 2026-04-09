import { Card, Statistic } from 'antd';
import { ArrowUpOutlined, ArrowDownOutlined } from '@ant-design/icons';
import type { ReactNode } from 'react';

interface StatsCardProps {
  title: string;
  value: number | string;
  prefix?: ReactNode;
  suffix?: string;
  trend?: number;
  icon?: ReactNode;
  precision?: number;
}

export default function StatsCard({ title, value, prefix, suffix, trend, icon, precision }: StatsCardProps) {
  const trendColor = trend !== undefined ? (trend >= 0 ? '#10B981' : '#EF4444') : undefined;
  const TrendIcon = trend !== undefined ? (trend >= 0 ? ArrowUpOutlined : ArrowDownOutlined) : null;

  return (
    <Card styles={{ body: { padding: 24 } }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Statistic
          title={title}
          value={value}
          prefix={prefix}
          suffix={suffix}
          precision={precision}
        />
        {icon && (
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: 'linear-gradient(135deg, #1B4B7D 0%, #2A6BAD 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 22,
          }}>
            {icon}
          </div>
        )}
      </div>
      {trend !== undefined && TrendIcon && (
        <div style={{ marginTop: 8, fontSize: 13, color: trendColor }}>
          <TrendIcon style={{ marginRight: 4 }} />
          {Math.abs(trend)}% vs yesterday
        </div>
      )}
    </Card>
  );
}
