import pino from 'pino';
import * as Sentry from '@sentry/nextjs';

// Create a Pino logger instance
const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  formatters: {
    level: (label) => {
      return { level: label };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

// Extended logger with Sentry integration
export const loggerWithSentry = {
  info: (context: Record<string, any>, message: string) => {
    logger.info(context, message);
    if (process.env.NODE_ENV === 'production') {
      Sentry.captureMessage(message, 'info');
    }
  },

  warn: (context: Record<string, any>, message: string) => {
    logger.warn(context, message);
    if (process.env.NODE_ENV === 'production') {
      Sentry.captureMessage(message, 'warning');
    }
  },

  error: (context: Record<string, any>, message: string, error?: Error) => {
    logger.error(context, message);
    if (error && process.env.NODE_ENV === 'production') {
      Sentry.captureException(error, {
        contexts: {
          app: context,
        },
      });
    }
  },

  debug: (context: Record<string, any>, message: string) => {
    if (process.env.ENABLE_DEBUG_LOGGING === 'true') {
      logger.debug(context, message);
    }
  },
};

/**
 * Log authentication events for security auditing
 */
export const authLogger = {
  loginSuccess: (userId: string) => {
    loggerWithSentry.info(
      { userId, event: 'user_login' },
      'User logged in successfully'
    );
  },

  loginFailed: (email: string, reason: string) => {
    loggerWithSentry.warn(
      { email, reason, event: 'user_login_failed' },
      'Login attempt failed'
    );
  },

  logout: (userId: string) => {
    loggerWithSentry.info(
      { userId, event: 'user_logout' },
      'User logged out'
    );
  },

  passwordChanged: (userId: string) => {
    loggerWithSentry.info(
      { userId, event: 'password_changed' },
      'User password changed'
    );
  },

  registrationSuccess: (userId: string, email: string) => {
    loggerWithSentry.info(
      { userId, email, event: 'user_registration' },
      'User registered successfully'
    );
  },

  registrationFailed: (email: string, reason: string) => {
    loggerWithSentry.warn(
      { email, reason, event: 'user_registration_failed' },
      'Registration attempt failed'
    );
  },
};

/**
 * Log API errors with context
 */
export const apiLogger = {
  error: (
    method: string,
    route: string,
    statusCode: number,
    error: Error,
    userId?: string
  ) => {
    loggerWithSentry.error(
      {
        method,
        route,
        statusCode,
        userId,
        event: 'api_error',
      },
      'API route error',
      error
    );
  },

  slowRequest: (
    method: string,
    route: string,
    duration: number,
    userId?: string
  ) => {
    if (duration > 3000) {
      loggerWithSentry.warn(
        {
          method,
          route,
          duration,
          userId,
          event: 'slow_request',
        },
        'Slow API request detected'
      );
    }
  },
};

/**
 * Log admin actions for compliance
 */
export const adminLogger = {
  action: (
    adminId: string,
    action: string,
    target: string,
    details: Record<string, any>
  ) => {
    loggerWithSentry.info(
      {
        adminId,
        action,
        target,
        ...details,
        event: 'admin_action',
      },
      `Admin action: ${action}`
    );
  },
};

export default logger;
