'use strict';
require('dotenv').config();
const app = require('./app');
const db = require('./models');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await db.sequelize.authenticate();
    logger.info('Database connection established.');
    app.listen(PORT, () => logger.info(`Server running on http://localhost:${PORT}`));
  } catch (err) {
    logger.error(`Unable to start server: ${err.message}`);
    process.exit(1);
  }
})();
