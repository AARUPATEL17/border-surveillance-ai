import { z } from 'zod';
import { insertUserSchema, insertAlertSchema, users, alerts } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/register' as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<Omit<typeof users.$inferSelect, 'password'>>(),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: insertUserSchema,
      responses: {
        200: z.custom<Omit<typeof users.$inferSelect, 'password'>>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    user: {
      method: 'GET' as const,
      path: '/api/user' as const,
      responses: {
        200: z.custom<Omit<typeof users.$inferSelect, 'password'>>(),
        401: errorSchemas.unauthorized,
      },
    }
  },
  alerts: {
    list: {
      method: 'GET' as const,
      path: '/api/alerts' as const,
      responses: {
        200: z.array(z.custom<typeof alerts.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/alerts' as const,
      input: insertAlertSchema,
      responses: {
        201: z.custom<typeof alerts.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
  },
  sensors: {
    list: {
      method: 'GET' as const,
      path: '/api/sensors' as const,
      responses: {
        200: z.array(z.custom<typeof sensorStats.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
  },
  patrols: {
    list: {
      method: 'GET' as const,
      path: '/api/patrols' as const,
      responses: {
        200: z.array(z.custom<typeof patrolRoutes.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
  },
  logs: {
    list: {
      method: 'GET' as const,
      path: '/api/logs' as const,
      responses: {
        200: z.array(z.custom<typeof systemLogs.$inferSelect>()),
        401: errorSchemas.unauthorized,
      },
    },
  },
  system: {
    status: {
      method: 'GET' as const,
      path: '/api/system/status' as const,
      responses: {
        200: z.object({ 
          status: z.enum(["Active", "Alert", "Monitoring"]),
          activeThreats: z.number(),
          lastUpdated: z.string()
        }),
        401: errorSchemas.unauthorized,
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
