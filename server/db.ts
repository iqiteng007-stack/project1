import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import fs from "fs";

neonConfig.webSocketConstructor = ws;

// Check for DATABASE_URL in /tmp/replitdb first (deployed environment), then fall back to environment variable
let databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  try {
    // In deployed/production environments, Replit stores the DATABASE_URL in this file
    databaseUrl = fs.readFileSync('/tmp/replitdb', 'utf8').trim();
  } catch (error) {
    // File doesn't exist, continue with undefined databaseUrl
  }
}

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

export const pool = new Pool({ connectionString: databaseUrl });
export const db = drizzle({ client: pool, schema });
