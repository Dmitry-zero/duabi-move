import { useState } from 'react';
import { Card, List, Tag, Typography, Input, Button, Flex, Avatar, Badge, Empty } from 'antd';
import { SendOutlined, UserOutlined, CustomerServiceOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import PageHeader from '../../components/PageHeader';
import { TicketStatusBadge } from '../../components/StatusBadge';
import { mockTickets } from '../../mocks/data';
import { COLORS, TICKET_PRIORITY_COLORS } from '../../theme';
import type { SupportTicket } from '../../types';

const { Text, Title } = Typography;
const { TextArea } = Input;

export default function SupportPage() {
  const [selectedTicketId, setSelectedTicketId] = useState<string>(mockTickets[0].id);
  const [reply, setReply] = useState('');

  const selectedTicket = mockTickets.find((t) => t.id === selectedTicketId);

  const handleSendReply = () => {
    if (reply.trim()) {
      setReply('');
    }
  };

  return (
    <div>
      <PageHeader
        title="Support Tickets"
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Support' }]}
      />

      <div style={{ display: 'flex', gap: 16, minHeight: 600 }}>
        <Card
          style={{ width: 380, flexShrink: 0 }}
          styles={{ body: { padding: 0 } }}
          title={`Tickets (${mockTickets.length})`}
        >
          <List
            dataSource={mockTickets}
            renderItem={(ticket: SupportTicket) => (
              <List.Item
                onClick={() => setSelectedTicketId(ticket.id)}
                style={{
                  padding: '12px 16px',
                  cursor: 'pointer',
                  background: ticket.id === selectedTicketId ? '#E6F4FF' : 'transparent',
                  borderLeft: ticket.id === selectedTicketId ? `3px solid ${COLORS.primary}` : '3px solid transparent',
                }}
              >
                <div style={{ width: '100%' }}>
                  <Flex justify="space-between" align="flex-start">
                    <Text strong style={{ fontSize: 13, flex: 1, marginRight: 8 }} ellipsis>
                      {ticket.subject}
                    </Text>
                    <Tag color={TICKET_PRIORITY_COLORS[ticket.priority]} style={{ margin: 0, fontSize: 10 }}>
                      {ticket.priority}
                    </Tag>
                  </Flex>
                  <Flex justify="space-between" align="center" style={{ marginTop: 4 }}>
                    <Text type="secondary" style={{ fontSize: 11 }}>{ticket.customerName}</Text>
                    <TicketStatusBadge status={ticket.status} />
                  </Flex>
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {dayjs(ticket.updatedAt).format('MMM D, HH:mm')}
                  </Text>
                </div>
              </List.Item>
            )}
          />
        </Card>

        <Card style={{ flex: 1 }} styles={{ body: { padding: 0, display: 'flex', flexDirection: 'column', height: '100%' } }}>
          {selectedTicket ? (
            <>
              <div style={{ padding: '16px 24px', borderBottom: '1px solid #f0f0f0' }}>
                <Flex justify="space-between" align="flex-start">
                  <div>
                    <Title level={5} style={{ margin: 0 }}>{selectedTicket.subject}</Title>
                    <Flex gap={8} align="center" style={{ marginTop: 4 }}>
                      <Text type="secondary" style={{ fontSize: 12 }}>{selectedTicket.customerName}</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>•</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>{selectedTicket.customerEmail}</Text>
                      {selectedTicket.orderId && (
                        <>
                          <Text type="secondary" style={{ fontSize: 12 }}>•</Text>
                          <Tag style={{ fontSize: 10, margin: 0 }}>{selectedTicket.orderId}</Tag>
                        </>
                      )}
                    </Flex>
                  </div>
                  <Flex gap={8}>
                    <TicketStatusBadge status={selectedTicket.status} />
                    <Tag color={TICKET_PRIORITY_COLORS[selectedTicket.priority]}>{selectedTicket.priority}</Tag>
                  </Flex>
                </Flex>
              </div>

              <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
                {selectedTicket.messages.map((msg) => (
                  <div
                    key={msg.id}
                    style={{
                      display: 'flex',
                      gap: 12,
                      marginBottom: 20,
                      flexDirection: msg.senderType === 'agent' ? 'row-reverse' : 'row',
                    }}
                  >
                    <Avatar
                      icon={msg.senderType === 'customer' ? <UserOutlined /> : <CustomerServiceOutlined />}
                      style={{
                        background: msg.senderType === 'customer' ? '#d9d9d9' : COLORS.primary,
                        flexShrink: 0,
                      }}
                    />
                    <div style={{
                      maxWidth: '70%',
                      padding: '10px 14px',
                      borderRadius: 12,
                      background: msg.senderType === 'agent' ? '#E6F4FF' : '#f5f5f5',
                      borderTopLeftRadius: msg.senderType === 'customer' ? 4 : 12,
                      borderTopRightRadius: msg.senderType === 'agent' ? 4 : 12,
                    }}>
                      <Flex justify="space-between" gap={12} style={{ marginBottom: 4 }}>
                        <Text strong style={{ fontSize: 12 }}>{msg.sender}</Text>
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {dayjs(msg.timestamp).format('MMM D, HH:mm')}
                        </Text>
                      </Flex>
                      <Text style={{ fontSize: 13 }}>{msg.message}</Text>
                    </div>
                  </div>
                ))}
              </div>

              {selectedTicket.status !== 'CLOSED' && selectedTicket.status !== 'RESOLVED' && (
                <div style={{ padding: '12px 24px', borderTop: '1px solid #f0f0f0' }}>
                  <Flex gap={8}>
                    <TextArea
                      rows={2}
                      placeholder="Type your reply..."
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      onPressEnter={(e) => {
                        if (e.ctrlKey) handleSendReply();
                      }}
                    />
                    <Button
                      type="primary"
                      icon={<SendOutlined />}
                      onClick={handleSendReply}
                      disabled={!reply.trim()}
                      style={{ alignSelf: 'flex-end', height: 40 }}
                    >
                      Send
                    </Button>
                  </Flex>
                </div>
              )}
            </>
          ) : (
            <Flex align="center" justify="center" style={{ height: '100%' }}>
              <Empty description="Select a ticket to view" />
            </Flex>
          )}
        </Card>
      </div>

      <Badge.Ribbon text="" style={{ display: 'none' }} />
    </div>
  );
}
