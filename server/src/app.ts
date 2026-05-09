import Fastify from "fastify";
import cors from "@fastify/cors";
import fjwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import { config } from "./core/config.js";
import { logger } from "./core/logger.js";
import { AppError } from "./core/errors.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { paymentRoutes } from "./modules/payments/payments.routes.js";
import { vpnRoutes } from "./modules/vpn/vpn.routes.js";

export async function buildApp() {
  const app = Fastify({ logger });

  await app.register(cors, { origin: true, credentials: true });
  await app.register(fjwt, { secret: config.jwt.secret });
  await app.register(rateLimit, { max: 100, timeWindow: "1 minute" });

  app.addContentTypeParser("application/json", { parseAs: "buffer" }, (_req, body, done) => {
    try {
      done(null, JSON.parse(body.toString()));
    } catch (err) {
      done(err as Error, undefined);
    }
  });

  app.addHook("onSend", async (_req, reply, payload) => {
    if (reply.statusCode >= 400) {
      logger.warn({ statusCode: reply.statusCode, payload }, "Request error");
    }
    return payload;
  });

  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof AppError) {
      reply.status(error.statusCode).send({ error: error.message, code: error.code });
    } else if (error.statusCode === 429) {
      reply.status(429).send({ error: "Rate limit exceeded" });
    } else {
      logger.error(error, "Unhandled error");
      reply.status(500).send({ error: "Internal server error" });
    }
  });

  app.register(authRoutes, { prefix: "/api/v1" });
  app.register(paymentRoutes, { prefix: "/api/v1" });
  app.register(vpnRoutes, { prefix: "/api/v1" });

  app.get("/health", async () => ({ status: "ok", timestamp: Date.now() }));

  return app;
}
