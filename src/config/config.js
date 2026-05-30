'use strict';
require('dotenv').config();

const dialect = process.env.DB_DIALECT || 'mysql';

const base =
  dialect === 'sqlite'
    ? { dialect: 'sqlite', storage: process.env.DB_STORAGE || ':memory:', logging: false }
    : {
        username: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: false,
      };

const common = { ...base, define: { timestamps: true } };

module.exports = {
  development: { ...common },
  test: { ...common },
  production: { ...common },
};
