import swaggerJsdoc from 'swagger-jsdoc';
import { env } from '@lms/config';

/**
 * OpenAPI definition is generated from JSDoc annotations placed directly
 * above each route handler, so the spec can never drift far from the
 * actual implementation.
 */
const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Leave Management System API',
      version: '0.1.0',
      description: 'Enterprise Leave Management System REST API',
    },
    servers: [{ url: `http://localhost:${env.PORT}/api/v1`, description: 'Local' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/modules/**/presentation/*.routes.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
