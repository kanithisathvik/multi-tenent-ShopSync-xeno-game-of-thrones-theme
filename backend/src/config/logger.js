const { createLogger, transports, format } = require('winston');
const level = process.env.LOG_LEVEL || 'info';

const logger = createLogger({
  level,
  format: format.combine(format.timestamp(), format.simple()),
  transports: [new transports.Console()]
});
module.exports = logger;