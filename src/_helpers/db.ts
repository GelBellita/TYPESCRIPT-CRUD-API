// src/_helpers/db.ts
import mysql from 'mysql2/promise';
import { Sequelize } from 'sequelize';

export interface Database {
  User: any; // We'll type this properly after creating the model
}

export const db: Database = {} as Database;

// Settings come from environment variables. DB_DIALECT=sqlite runs a
// self-contained demo database (used for the hosted version on Render).
const settings = {
  dialect: process.env.DB_DIALECT || 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'typescript_crud_api',
  storage: process.env.DB_STORAGE || ':memory:',
};

export async function initialize(): Promise<void> {
  let sequelize: Sequelize;

  if (settings.dialect === 'sqlite') {
    sequelize = new Sequelize({ dialect: 'sqlite', storage: settings.storage, logging: false });
  } else {
    const { host, port, user, password, database } = settings;

    // Create database if it doesn't exist
    const connection = await mysql.createConnection({ host, port, user, password });
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\`;`);
    await connection.end();

    sequelize = new Sequelize(database, user, password, { host, port, dialect: 'mysql' });
  }

  // Initialize models
  const { default: userModel } = await import('../users/user.model');
  db.User = userModel(sequelize);

  // Sync models with database
  await sequelize.sync({ alter: true });

  console.log('✅ Database initialized and models synced');
}
