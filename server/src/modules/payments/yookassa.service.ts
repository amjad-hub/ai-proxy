import { YooKassa } from "@webzaytsev/yookassa-ts-sdk";
import { config } from "../../core/config.js";
import { PaymentError } from "../../core/errors.js";

const yooKassa = YooKassa({
  shop_id: config.yookassa.shopId,
  secret_key: config.yookassa.secretKey,
});

const PRICE_MAP = {
  rub: { free: 0, paid: 99900 }, // kopecks (₽999)
} as const;

export async function createYooKassaPayment(userId: string, plan: "free" | "paid", currency: "rub") {
  const amount = PRICE_MAP[currency][plan];
  if (amount === 0) return { url: "/" };

  const payment = await yooKassa.payments.create({
    amount: { value: (amount / 100).toFixed(2), currency: "RUB" },
    confirmation: { type: "redirect", return_url: `${process.env.APP_URL || "http://localhost:1420"}/billing?success=true` },
    description: `ProxyVPN ${plan} — RUB`,
    metadata: { userId, plan },
  });

  if (!payment.confirmation?.confirmation_url) throw new PaymentError("Failed to create YooKassa payment");
  return { url: payment.confirmation.confirmation_url };
}

export function parseYooKassaWebhook(body: any) {
  if (body.event === "payment.succeeded") {
    return {
      userId: body.object.metadata?.userId,
      plan: body.object.metadata?.plan,
      providerPaymentId: body.object.id,
      amount: Math.round(parseFloat(body.object.amount.value) * 100),
      currency: "rub",
    };
  }
  return null;
}
