import { API_SCOPES, WEBHOOK_EVENTS } from './types';
import { DOCUMENTED_ROUTES } from './routes';

const errorSchema = {
  type: 'object',
  required: ['error'],
  properties: {
    error: {
      type: 'object',
      required: ['code', 'message', 'requestId'],
      properties: {
        code: { type: 'string' },
        message: { type: 'string' },
        requestId: { type: 'string' },
        details: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              field: { type: 'string' },
              message: { type: 'string' },
            },
          },
        },
      },
    },
  },
};

export function buildOpenApiDocument() {
  const paths: Record<string, Record<string, unknown>> = {};
  for (const route of DOCUMENTED_ROUTES) {
    const pathItem = paths[route.path] ?? {};
    pathItem[route.method.toLowerCase()] = {
      summary: route.summary,
      security:
        route.auth === 'none'
          ? []
          : route.auth === 'operator'
            ? [{ operatorSecret: [] }]
            : [{ bearerToken: [] }],
      parameters: route.path.includes('{')
        ? [...route.path.matchAll(/\{([^}]+)\}/g)].map((match) => ({
            name: match[1],
            in: 'path',
            required: true,
            schema: { type: 'string' },
          }))
        : undefined,
      responses: {
        '200': { description: 'Successful response' },
        '400': { description: 'Validation error', content: { 'application/json': { schema: errorSchema } } },
        '401': { description: 'Authentication error', content: { 'application/json': { schema: errorSchema } } },
        '403': { description: 'Authorization error', content: { 'application/json': { schema: errorSchema } } },
        '404': { description: 'Resource not found', content: { 'application/json': { schema: errorSchema } } },
        '429': { description: 'Rate limited', content: { 'application/json': { schema: errorSchema } } },
      },
      'x-required-scopes': route.scopes,
    };
    paths[route.path] = pathItem;
  }

  return {
    openapi: '3.0.3',
    info: {
      title: 'Design for Scale local developer API',
      version: '1.0.0',
      description:
        'Local API for published catalog data and test learner records. This specification describes the local process started by npm run api. It does not describe a hosted production API.',
    },
    servers: [{ url: 'http://127.0.0.1:8787', description: 'Local development server' }],
    paths,
    components: {
      securitySchemes: {
        bearerToken: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'dfs_pat',
        },
        operatorSecret: {
          type: 'apiKey',
          in: 'header',
          name: 'X-DFS-Operator-Secret',
        },
      },
      schemas: {
        Error: errorSchema,
      },
    },
    'x-api-scopes': API_SCOPES,
    'x-webhook-events': WEBHOOK_EVENTS,
    'x-delivery-guarantee': 'at-least-once',
    'x-rate-limit-scope': 'process-local',
  };
}
