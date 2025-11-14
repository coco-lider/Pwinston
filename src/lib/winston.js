const winston = require('winston');
require('winston-daily-rotate-file');

const { combine, timestamp, printf, colorize } = winston.format;

const dailyRotate = new winston.transports.DailyRotateFile({
    filename: 'logs/%DATE%-app.log',
    datePattern: 'YYYY-MM-DD',
    zippedArchive: true,
    maxSize: '20m',
    maxFiles: '14d',
});

const loger = winston.createLogger({
    level: 'debug',
    format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        printf(({ level, message, timestamp }) => {
            return `${timestamp} | ${level} | ${message}`;
        })
    ),
    transports: [
        dailyRotate,
        new winston.transports.File({ filename: 'src/logs/error.log', level: 'error' }),
        new winston.transports.File({ filename: 'src/logs/combined.log' }),
    ]
});

if (process.env.NODE_ENV !== 'production') {
    loger.add(
        new winston.transports.Console({
            format: combine(
                colorize({ all: true }),
                timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
                printf(({ level, message, timestamp }) => {
                    return `${timestamp} | ${level} | ${message}`;
                })
            )
        })
    );
}

module.exports = loger;
