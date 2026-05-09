import Stripe from "stripe";
import { config } from "../../core/config.js";
import { PaymentError } from "../../core/errors.js";

const stripe = new Stripe(config.stripe.secretKey, {
  apiVersion: "2026-04-22.dahlia",
});

const PRICE_MAP = {
  usd: { free: 0, paid: 999 }, // cents ($9.99)
} as const;

export async function createStripeCheckout(userId: string, plan: "free" | "paid", currency: "usd") {
  const amount = PRICE_MAP[currency][plan];
  if (amount === 0) return { url: "/" };

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{ price_data: { currency, product_data: { name: `ProxyVPN ${plan}` }, unit_amount: amount }, quantity: 1 }],
    metadata: { userId, plan },
    success_url: `${process.env.APP_URL || "http://localhost:1420"}/billing?success=true`,
    cancel_url: `${process.env.APP_URL || "http://localhost:1420"}/billing?canceled=true`,
  });

  if (!session.url) throw new PaymentError("Failed to create checkout session");
  return { url: session.url };
}

export async function handleStripeWebhook(rawBody: Buffer, signature: string) {
  const event = stripe.webhooks.constructEvent(rawBody, signature, config.stripe.webhookSecret);
  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    return {
      userId: session.metadata?.userId,
      plan: session.metadata?.plan,
      providerPaymentId: session.id,
      amount: session.amount_total || 0,
      currency: "usd",
    };
  }
  return null;
}
