import { FastifyInstance } from "fastify";
import { authGuard } from "../../core/middleware/auth.js";
import { connectHandler, disconnectHandler, statusHandler, listServersHandler, latencyHandler } from "./vpn.controller.js";

export async function vpnRoutes(app: FastifyInstance) {
  app.get("/servers", { preHandler: [authGuard] }, listServersHandler);
  app.get("/servers/latency", { preHandler: [authGuard] }, latencyHandler);
  app.post("/vpn/connect", { preHandler: [authGuard] }, connectHandler);
  app.post("/vpn/disconnect", { preHandler: [authGuard] }, disconnectHandler);
  app.get("/vpn/status", { preHandler: [authGuard] }, statusHandler);
}
