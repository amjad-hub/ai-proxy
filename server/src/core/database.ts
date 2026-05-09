import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { config } from "./config.js";
import { logger } from "./logger.js";

const pool = new pg.Pool({ connectionString: config.db.url });

pool.on("error", (err) => {
  logger.error(err, "Database pool error");
});

export const db = drizzle(pool);
export { pool };
