import swaggerUi from 'swagger-ui-express';

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Finance Dashboard API',
    version: '1.0.0',
    description: 'Production-quality backend API for Finance Dashboard with RBAC',
    contact: {
      name: 'API Support',
      email: 'support@example.com',
    },
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          email: { type: 'string' },
          role: { type: 'string', enum: ['VIEWER', 'ANALYST', 'ADMIN'] },
          status: { type: 'string', enum: ['ACTIVE', 'INACTIVE'] },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      FinancialRecord: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          amount: { type: 'number' },
          type: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
          category: { type: 'string' },
          date: { type: 'string', format: 'date-time' },
          notes: { type: 'string' },
          createdById: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', example: 'admin@example.com' },
          password: { type: 'string', example: 'admin123' },
        },
      },
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string', example: 'John Doe' },
          email: { type: 'string', example: 'john@example.com' },
          password: { type: 'string', example: 'password123' },
        },
      },
      RecordRequest: {
        type: 'object',
        required: ['amount', 'type', 'category', 'date'],
        properties: {
          amount: { type: 'number', example: 5000 },
          type: { type: 'string', enum: ['INCOME', 'EXPENSE'], example: 'INCOME' },
          category: { type: 'string', example: 'Salary' },
          date: { type: 'string', format: 'date-time', example: '2026-01-15T00:00:00Z' },
          notes: { type: 'string', example: 'Monthly salary' },
        },
      },
      DashboardSummary: {
        type: 'object',
        properties: {
          totalIncome: { type: 'number' },
          totalExpense: { type: 'number' },
          netBalance: { type: 'number' },
          transactionCount: { type: 'number' },
        },
      },
      ApiResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          data: { type: 'object' },
          message: { type: 'string' },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        description: 'Returns server health status',
        responses: {
          200: {
            description: 'Server is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean' },
                    message: { type: 'string' },
                    timestamp: { type: 'string' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/auth/register': {
      post: {
        summary: 'Register new user',
        description: 'Create a new user account',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RegisterRequest' },
            },
          },
        },
        responses: {
          201: {
            description: 'User registered successfully',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          400: { description: 'Validation error' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        summary: 'Login user',
        description: 'Authenticate user and get JWT token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Login successful',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/api/auth/profile': {
      get: {
        summary: 'Get current user profile',
        description: 'Returns the profile of the authenticated user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'User profile',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/users': {
      get: {
        summary: 'Get all users',
        description: 'Returns all users (Admin only)',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of users',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden - Admin only' },
        },
      },
    },
    '/api/records': {
      get: {
        summary: 'Get all financial records',
        description: 'Returns all financial records for the authenticated user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'List of records',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
      post: {
        summary: 'Create financial record',
        description: 'Create a new financial record (Analyst/Admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RecordRequest' },
            },
          },
        },
        responses: {
          201: {
            description: 'Record created',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden - Analyst/Admin only' },
        },
      },
    },
    '/api/records/{id}': {
      get: {
        summary: 'Get record by ID',
        description: 'Returns a single financial record',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Record ID',
          },
        ],
        responses: {
          200: {
            description: 'Record details',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
          404: { description: 'Record not found' },
        },
      },
      put: {
        summary: 'Update financial record',
        description: 'Update an existing record (Analyst/Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Record ID',
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/RecordRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Record updated',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden' },
          404: { description: 'Record not found' },
        },
      },
      delete: {
        summary: 'Delete financial record',
        description: 'Soft delete a record (Analyst/Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            description: 'Record ID',
          },
        ],
        responses: {
          200: {
            description: 'Record deleted',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
          403: { description: 'Forbidden' },
          404: { description: 'Record not found' },
        },
      },
    },
    '/api/dashboard': {
      get: {
        summary: 'Get full dashboard',
        description:
          'Returns complete dashboard data with summary, categories, trends, and recent transactions',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Dashboard data',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/dashboard/summary': {
      get: {
        summary: 'Get dashboard summary',
        description: 'Returns total income, expense, and net balance',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Summary data',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/dashboard/categories': {
      get: {
        summary: 'Get category breakdown',
        description: 'Returns income and expense breakdown by category',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Category data',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/dashboard/recent': {
      get: {
        summary: 'Get recent transactions',
        description: 'Returns most recent financial transactions',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Recent transactions',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/dashboard/trends': {
      get: {
        summary: 'Get monthly trends',
        description: 'Returns income and expense trends by month',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Trend data',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/ApiResponse' },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
    },
  },
};

export const swaggerRoutes = [
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'Finance Dashboard API',
    customfavIcon: '/favicon.ico',
  }),
];
