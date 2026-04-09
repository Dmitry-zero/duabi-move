import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { createServer } from 'node:http';
import morgan from 'morgan';
import { Server as SocketIOServer } from 'socket.io';

import { env, setSocketServer } from './config/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import routes from './routes/index.js';

const app = express();
const httpServer = createServer(app);
const corsOrigin = env.CORS_ORIGIN === '*' ? '*' : env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: corsOrigin,
    credentials: true,
  },
});

setSocketServer(io);

io.on('connection', (socket) => {
  socket.on('order:subscribe', (orderId: string) => {
    socket.join(orderId);
  });

  socket.on('order:unsubscribe', (orderId: string) => {
    socket.leave(orderId);
  });
});

app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(helmet());
app.use(compression());
app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', service: 'dubai-move-backend' } });
});

app.use('/api', routes);
app.use(notFoundHandler);
app.use(errorHandler);

httpServer.listen(env.PORT, () => {
  console.log(`Dubai Move backend listening on port ${env.PORT}`);
});

export { app, httpServer, io };
