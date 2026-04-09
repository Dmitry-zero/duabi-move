import { Breadcrumb, Flex, Typography } from 'antd';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

const { Title } = Typography;

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface PageHeaderProps {
  title: string;
  breadcrumbs: BreadcrumbItem[];
  extra?: ReactNode;
}

export default function PageHeader({ title, breadcrumbs, extra }: PageHeaderProps) {
  return (
    <div style={{ marginBottom: 24 }}>
      <Breadcrumb
        style={{ marginBottom: 12 }}
        items={breadcrumbs.map((item) => ({
          title: item.path ? <Link to={item.path}>{item.label}</Link> : item.label,
        }))}
      />
      <Flex justify="space-between" align="center">
        <Title level={4} style={{ margin: 0 }}>{title}</Title>
        {extra && <div>{extra}</div>}
      </Flex>
    </div>
  );
}
