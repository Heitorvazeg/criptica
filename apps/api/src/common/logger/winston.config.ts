import { createLogger, format, transports } from 'winston';

const producao = process.env.NODE_ENV === 'production';

/** Logs em JSON em produção (lidos pelo docker logs / coletor) e coloridos no desenvolvimento. */
export const logger = createLogger({
  silent: process.env.NODE_ENV === 'test' && !process.env.LOG_EM_TESTE,
  level: process.env.LOG_LEVEL ?? (producao ? 'info' : 'debug'),
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.errors({ stack: true }),
    format.json(),
  ),
  transports: [
    new transports.Console({
      format: producao
        ? format.json()
        : format.combine(
            format.colorize(),
            format.printf(({ timestamp, level, message, ...meta }) => {
              const extras = Object.keys(meta).length ? ' ' + JSON.stringify(meta) : '';
              return `${String(timestamp)} [${level}] ${String(message)}${extras}`;
            }),
          ),
    }),
  ],
});
