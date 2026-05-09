import { FastifyInstance } from "fastify";
import { authGuard } from "../../core/middleware/auth.js";
import { createIntentHandler, stripeWebhookHandler, yooKassaWebhookHandler } from "./payments.controller.js";

export async function paymentRoutes(app: FastifyInstance) {
  app.post("/payments/create-intent", { preHandler: [authGuard] }, createIntentHandler);
  app.post("/payments/webhook/stripe", { config: { rawBody: true } }, stripeWebhookHandler);
  app.post("/payments/webhook/yookassa", { config: { rawBody: true } }, yooKassaWebhookHandler);
}
