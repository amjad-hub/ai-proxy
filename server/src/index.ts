import { buildApp } from "./app.js";
import { config } from "./core/config.js";
import { logger } from "./core/logger.js";

async function main() {
  const app = await buildApp();

  try {
    await app.listen({ port: config.port, host: "0.0.0.0" });
    logger.info(`Server running on port ${config.port}`);
  } catch (err) {
    logger.error(err, "Failed to start server");
    process.exit(1);
  }
}

main();
