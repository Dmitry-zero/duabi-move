import { Router } from 'express';

import { verifyToken } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { addTicketMessage, closeTicket, createTicket, getTicket, listTickets, updateTicket } from '../services/support.service.js';
import { ticketCreateSchema, ticketIdParamSchema, ticketMessageSchema, ticketUpdateSchema } from '../validators/common.validator.js';

const router = Router();

router.use(verifyToken);

router.get('/', async (req, res) => {
  const tickets = await listTickets(req.user!);
  res.json({ success: true, data: tickets });
});

router.post('/', validate({ body: ticketCreateSchema }), async (req, res) => {
  const payload = ticketCreateSchema.parse(req.body);
  const ticket = await createTicket(req.user!, payload);
  res.status(201).json({ success: true, data: ticket });
});

router.get('/:ticketId', validate({ params: ticketIdParamSchema }), async (req, res) => {
  const params = ticketIdParamSchema.parse(req.params);
  const ticket = await getTicket(req.user!, params.ticketId);
  res.json({ success: true, data: ticket });
});

router.patch('/:ticketId', validate({ params: ticketIdParamSchema, body: ticketUpdateSchema }), async (req, res) => {
  const params = ticketIdParamSchema.parse(req.params);
  const payload = ticketUpdateSchema.parse(req.body);
  const ticket = await updateTicket(req.user!, params.ticketId, payload);
  res.json({ success: true, data: ticket });
});

router.post('/:ticketId/messages', validate({ params: ticketIdParamSchema, body: ticketMessageSchema }), async (req, res) => {
  const params = ticketIdParamSchema.parse(req.params);
  const payload = ticketMessageSchema.parse(req.body);
  const message = await addTicketMessage(req.user!, params.ticketId, payload);
  res.status(201).json({ success: true, data: message });
});

router.delete('/:ticketId', validate({ params: ticketIdParamSchema }), async (req, res) => {
  const params = ticketIdParamSchema.parse(req.params);
  await closeTicket(req.user!, params.ticketId);
  res.status(204).send();
});

export default router;
