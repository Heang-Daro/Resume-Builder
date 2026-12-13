// swagger.js
import swaggerAutogen from 'swagger-autogen';

const doc = {
  info: {
    title: 'Resume Builder API',
    description: 'Auto-generated docs',
  },
  host: 'localhost:4000',
  schemes: ['http'],
  securityDefinitions: {
    bearerAuth: {
      type: 'apiKey',
      name: 'Authorization',
      in: 'header',
      description: 'Enter: Bearer <your_token>',
    },
  },
};

const outputFile = './swagger/swagger.json';
const routes = ['./server.js'];

swaggerAutogen()(outputFile, routes, doc);