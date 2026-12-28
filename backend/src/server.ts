import cors from 'cors';
import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { connectMongo, getMongoDb } from './db/mongo.ts';
import { AuthError, authenticateUser, listUsers } from './services/authService.ts';
import { createBooking, listBookings, listPayments } from './services/bookingService.ts';
import { getRide, listRides, publishRide } from './services/rideService.ts';

const app = express();
const PORT = Number(process.env.PORT || 4000);

app.use(cors());
app.use(express.json());

app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'sahyatra-backend',
    runtime: `node ${process.version}`,
    database: getMongoDb() ? 'mongodb' : 'in-memory',
  });
});

app.post('/api/auth', async (req: Request, res: Response) => {
  try {
    const result = await authenticateUser(req.body || {});
    res.json(result);
  } catch (err) {
    const status = err instanceof AuthError ? err.statusCode : 400;
    res.status(status).json({ error: err instanceof Error ? err.message : 'Authentication failed' });
  }
});

app.get('/api/users', async (_req: Request, res: Response) => {
  const users = await listUsers();
  res.json({ users });
});

app.get('/api/rides', async (req: Request, res: Response) => {
  const from = typeof req.query.from === 'string' ? req.query.from : undefined;
  const to = typeof req.query.to === 'string' ? req.query.to : undefined;
  const date = typeof req.query.date === 'string' ? req.query.date : undefined;
  const seats = typeof req.query.seats === 'string' ? Number(req.query.seats) : undefined;
  const rides = await listRides({ from, to, date, seats });
  res.json({ rides });
});

app.get('/api/rides/:id', async (req: Request, res: Response) => {
  const ride = await getRide(String(req.params.id));
  if (!ride) {
    res.status(404).json({ error: 'Ride not found' });
    return;
  }
  res.json({ ride });
});

app.post('/api/rides', async (req: Request, res: Response) => {
  try {
    const ride = await publishRide(req.body, req.body?.driverName);
    res.status(201).json({ ride });
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid ride data' });
  }
});

app.get('/api/bookings', async (_req: Request, res: Response) => {
  const bookings = await listBookings();
  res.json({ bookings });
});

app.post('/api/bookings', async (req: Request, res: Response) => {
  try {
    const result = await createBooking(req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err instanceof Error ? err.message : 'Booking failed' });
  }
});

app.get('/api/payments', async (_req: Request, res: Response) => {
  const payments = await listPayments();
  res.json({ payments });
});

async function start() {
  await connectMongo();
  app.listen(PORT, () => {
    console.log(`[sahyatra-backend] Node.js API listening on http://localhost:${PORT}`);
  });
}

start();
