import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.string().optional().default('development'),
  PORT: z.coerce.number().int().positive().optional().default(4000),
  MONGO_URI: z
    .string()
    .optional()
    .default('mongodb://127.0.0.1:27017/shikshatrack'),
  JWT_SECRET: z.string().optional().default('dev_secret_change_me'),
  CORS_ORIGIN: z.string().optional().default('http://localhost:5173'),
  SEED_DEMO_DATA: z
    .string()
    .optional()
    .default('true')
    .transform((v) => v.toLowerCase() === 'true'),
});

export const env = envSchema.parse(process.env);
