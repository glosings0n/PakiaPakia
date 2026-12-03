import { Hono } from 'hono';
import { getRequestListener } from '@hono/node-server';
import express from 'express';
import { createServer, getServerPort } from '@devvit/web/server';
import { telemetryRouter } from '@devvit/analytics/server/reddit';
import { api } from './routes/api';
import { forms } from './routes/forms';
import { menu } from './routes/menu';
import { scheduler } from './routes/scheduler';
import { triggers } from './routes/triggers';

const app = new Hono();
const internal = new Hono();

internal.route('/menu', menu);
internal.route('/form', forms);
internal.route('/triggers', triggers);
internal.route('/scheduler', scheduler);

app.route('/api', api);
app.route('/internal', internal);

// Devvit Journeys ships its endpoints as an Express router (/api/telemetry/journey/*).
// It answers those paths; Hono answers everything else.
const telemetry = express();
telemetry.use(telemetryRouter);
const hono = getRequestListener(app.fetch);

createServer((req, res) => {
  if (req.url?.startsWith('/api/telemetry/')) telemetry(req, res);
  else void hono(req, res);
}).listen(getServerPort());
