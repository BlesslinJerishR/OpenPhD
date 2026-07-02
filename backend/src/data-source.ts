import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { User } from './entities/user.entity';
import { Paper } from './entities/paper.entity';
import { PaperVersion } from './entities/paper-version.entity';
import { PaperAttestation } from './entities/paper-attestation.entity';
import { InitSchema1719900000000 } from './migrations/InitSchema';

config();

export const AppDataSource = new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'openphd',
  entities: [User, Paper, PaperVersion, PaperAttestation],
  migrations: [InitSchema1719900000000],
  synchronize: false,
  logging: false,
  timezone: 'Z',
});
