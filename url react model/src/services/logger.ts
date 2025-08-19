export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export const LOG_LEVELS = {
  DEBUG: 'debug' as const,
  INFO: 'info' as const,
  WARN: 'warn' as const,
  ERROR: 'error' as const,
};

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: any;
  context?: string;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs: number = 1000;

  private createLogEntry(level: LogLevel, message: string, data?: any, context?: string): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      context,
    };
  }

  private addLog(entry: LogEntry): void {
    this.logs.unshift(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(0, this.maxLogs);
    }
  }

  debug(message: string, data?: any, context?: string): void {
    const entry = this.createLogEntry(LOG_LEVELS.DEBUG, message, data, context);
    this.addLog(entry);
  }

  info(message: string, data?: any, context?: string): void {
    const entry = this.createLogEntry(LOG_LEVELS.INFO, message, data, context);
    this.addLog(entry);
  }

  warn(message: string, data?: any, context?: string): void {
    const entry = this.createLogEntry(LOG_LEVELS.WARN, message, data, context);
    this.addLog(entry);
  }

  error(message: string, data?: any, context?: string): void {
    const entry = this.createLogEntry(LOG_LEVELS.ERROR, message, data, context);
    this.addLog(entry);
  }

  getLogs(level?: LogLevel, limit?: number): LogEntry[] {
    let filteredLogs = this.logs;
    
    if (level) {
      filteredLogs = this.logs.filter(log => log.level === level);
    }
    
    if (limit) {
      filteredLogs = filteredLogs.slice(0, limit);
    }
    
    return filteredLogs;
  }

  clearLogs(): void {
    this.logs = [];
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
}

export const logger = new Logger();

// Middleware for automatic logging
export const loggerMiddleware = {
  request: (url: string, method: string = 'GET', data?: any) => {
    logger.info(`HTTP Request: ${method} ${url}`, { url, method, data }, 'HTTP');
  },
  
  response: (url: string, status: number, data?: any) => {
    const level = status >= 400 ? LOG_LEVELS.ERROR : LOG_LEVELS.INFO;
    logger[level](`HTTP Response: ${status} for ${url}`, { url, status, data }, 'HTTP');
  },
  
  urlShorten: (originalUrl: string, shortCode: string, validityMinutes: number) => {
    logger.info('URL shortened', { 
      originalUrl, 
      shortCode, 
      validityMinutes,
      action: 'shorten'
    }, 'URL_SHORTENER');
  },
  
  urlAccess: (shortCode: string, originalUrl: string, referrer?: string, location?: string) => {
    logger.info('Shortened URL accessed', { 
      shortCode, 
      originalUrl, 
      referrer, 
      location,
      action: 'access'
    }, 'URL_SHORTENER');
  },
  
  urlExpired: (shortCode: string, originalUrl: string) => {
    logger.warn('Expired URL accessed', { 
      shortCode, 
      originalUrl,
      action: 'expired_access'
    }, 'URL_SHORTENER');
  },
  
  error: (operation: string, error: Error | string, context?: any) => {
    logger.error(`Error in ${operation}`, { 
      error: error instanceof Error ? error.message : error,
      stack: error instanceof Error ? error.stack : undefined,
      context,
      operation
    }, 'ERROR');
  }
};