import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';

import { swaggerSpec } from './swagger/swagger';
import authRoutes from './modules/auth/auth.routes';
import donorRoutes from './modules/donor/donor.routes';
import hospitalRoutes from './modules/hospital/hospital.routes';
import adminRoutes from './modules/admin/admin.routes';
import { errorHandler, notFound } from './middleware/error.middleware';

const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

app.use(express.json());

app.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Blood Bank API Docs',
    swaggerOptions: { persistAuthorization: true },
  })
);

app.use('/api/v1/auth',     authRoutes);
app.use('/api/v1/donor',    donorRoutes);
app.use('/api/v1/hospital', hospitalRoutes);
app.use('/api/v1/admin',    adminRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use(notFound);
app.use(errorHandler);

export default app;
