import { TicketStatus, UserRole, type SupportTicket, type TicketMessage } from '../../generated/prisma/index.js';

import { prisma } from '../config/index.js';
import type { RequestUser, TicketCreateInput, TicketUpdateInput } from '../types/index.js';
import { ForbiddenError, NotFoundError } from '../utils/errors.js';

const ensureTicketAccess = (ticket: SupportTicket, user: RequestUser): void => {
  if (user.role === UserRole.ADMIN || user.role === UserRole.SUPPORT) {
    return;
  }

  if (ticket.userId !== user.id) {
    throw new ForbiddenError('You do not have access to this ticket');
  }
};

const getTicketOrThrow = async (ticketId: string): Promise<SupportTicket> => {
  const ticket = await prisma.supportTicket.findUnique({ where: { id: ticketId } });

  if (!ticket) {
    throw new NotFoundError('Support ticket not found');
  }

  return ticket;
};

const hydrateTicket = async (ticket: SupportTicket) => {
  const [user, order, messages] = await Promise.all([
    prisma.user.findUnique({ where: { id: ticket.userId } }),
    ticket.orderId ? prisma.order.findUnique({ where: { id: ticket.orderId } }) : Promise.resolve(null),
    prisma.ticketMessage.findMany({ where: { ticketId: ticket.id }, orderBy: { createdAt: 'asc' } }),
  ]);

  return { ...ticket, user, order, messages };
};

export const listTickets = async (user: RequestUser) => {
  const where = user.role === UserRole.ADMIN || user.role === UserRole.SUPPORT ? {} : { userId: user.id };
  const tickets = await prisma.supportTicket.findMany({ where, orderBy: { updatedAt: 'desc' } });
  return Promise.all(tickets.map((ticket) => hydrateTicket(ticket)));
};

export const getTicket = async (user: RequestUser, ticketId: string) => {
  const ticket = await getTicketOrThrow(ticketId);
  ensureTicketAccess(ticket, user);
  return hydrateTicket(ticket);
};

export const createTicket = async (user: RequestUser, payload: TicketCreateInput) => {
  const ticket = await prisma.supportTicket.create({
    data: {
      userId: user.id,
      orderId: payload.orderId,
      subject: payload.subject,
      priority: payload.priority,
      status: TicketStatus.OPEN,
    },
  });

  await prisma.ticketMessage.create({
    data: {
      ticketId: ticket.id,
      senderId: user.id,
      senderRole: user.role,
      message: payload.message,
      isInternal: false,
    },
  });

  return hydrateTicket(ticket);
};

export const updateTicket = async (user: RequestUser, ticketId: string, payload: TicketUpdateInput) => {
  const ticket = await getTicketOrThrow(ticketId);
  ensureTicketAccess(ticket, user);

  const updatedTicket = await prisma.supportTicket.update({
    where: { id: ticket.id },
    data: {
      status: payload.status ?? ticket.status,
      priority: payload.priority ?? ticket.priority,
      assignedTo: payload.assignedTo ?? ticket.assignedTo,
      resolvedAt: payload.status === TicketStatus.RESOLVED ? new Date() : ticket.resolvedAt,
    },
  });

  return hydrateTicket(updatedTicket);
};

export const addTicketMessage = async (
  user: RequestUser,
  ticketId: string,
  payload: { message: string; isInternal: boolean }
): Promise<TicketMessage> => {
  const ticket = await getTicketOrThrow(ticketId);
  ensureTicketAccess(ticket, user);

  if (payload.isInternal && user.role !== UserRole.ADMIN && user.role !== UserRole.SUPPORT) {
    throw new ForbiddenError('Only admin or support users can add internal notes');
  }

  await prisma.supportTicket.update({
    where: { id: ticket.id },
    data: {
      status: ticket.status === TicketStatus.OPEN ? TicketStatus.IN_PROGRESS : ticket.status,
    },
  });

  return prisma.ticketMessage.create({
    data: {
      ticketId: ticket.id,
      senderId: user.id,
      senderRole: user.role,
      message: payload.message,
      isInternal: payload.isInternal,
    },
  });
};

export const closeTicket = async (user: RequestUser, ticketId: string) => {
  const ticket = await getTicketOrThrow(ticketId);
  ensureTicketAccess(ticket, user);

  return prisma.supportTicket.update({
    where: { id: ticket.id },
    data: {
      status: TicketStatus.CLOSED,
      resolvedAt: ticket.resolvedAt ?? new Date(),
    },
  });
};
