import { eq } from "drizzle-orm";
import { db } from "../../core/database.js";
import { users, payments } from "../../db/schema.js";
import { AppError } from "../../core/errors.js";
import { createStripeCheckout, handleStripeWebhook } from "./stripe.service.js";
import { createYooKassaPayment, parseYooKassaWebhook } from "./yookassa.service.js";

export async function createPaymentIntent(userId: string, plan: "free" | "paid", currency: "usd" | "rub") {
  if (plan === "free") {
    await db.update(users).set({ plan: "free" }).where(eq(users.id, userId));
    return { url: "/" };
  }

  const result = currency === "usd"
    ? await createStripeCheckout(userId, plan, currency)
    : await createYooKassaPayment(userId, plan, currency);

  await db.insert(payments).values({ userId, provider: currency === "usd" ? "stripe" : "yookassa", currency, amount: 0, status: "pending" });
  return result;
}

export async function handleWebhook(provider: "stripe" | "yookassa", rawBody: Buffer, signature?: string) {
  let data: { userId?: string; plan?: string; providerPaymentId?: string; amount: number; currency: string } | null = null;

  if (provider === "stripe") {
    if (!signature) throw new AppError(400, "Missing stripe signature");
    data = await handleStripeWebhook(rawBody, signature);
  } else {
    data = parseYooKassaWebhook(JSON.parse(rawBody.toString()));
  }

  if (data?.userId && data?.plan) {
    await db.update(users).set({ plan: data.plan }).where(eq(users.id, data.userId));
    await db.insert(payments).values({
      userId: data.userId,
      provider,
      providerPaymentId: data.providerPaymentId,
      currency: data.currency,
      amount: data.amount,
      status: "succeeded",
    });
  }
}
