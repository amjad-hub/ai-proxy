import { FastifyRequest, FastifyReply } from "fastify";
import { createPaymentIntent, handleWebhook } from "./payments.service.js";
import type { CreateIntentBody, CreateIntentResponse } from "./payments.schema.js";

export async function createIntentHandler(request: FastifyRequest<{ Body: CreateIntentBody }>, reply: FastifyReply) {
  const userId = request.user.sub;
  const result = await createPaymentIntent(userId, request.body.plan, request.body.currency);
  reply.send(result satisfies CreateIntentResponse);
}

export async function stripeWebhookHandler(request: FastifyRequest, reply: FastifyReply) {
  const signature = request.headers["stripe-signature"] as string;
  await handleWebhook("stripe", request.rawBody, signature);
  reply.send({ received: true });
}

export async function yooKassaWebhookHandler(request: FastifyRequest, reply: FastifyReply) {
  await handleWebhook("yookassa", request.rawBody);
  reply.send({ received: true });
}
