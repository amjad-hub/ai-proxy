import { eq } from "drizzle-orm";
import { db } from "../../core/database.js";
import { users } from "../../db/schema.js";
import { config } from "../../core/config.js";
import { execSync } from "child_process";

export function getBandwidthLimit(plan: "free" | "paid"): number {
  return plan === "paid" ? config.bandwidth.paid : config.bandwidth.free;
}

export function applyTrafficShaping(interfaceName: string, plan: "free" | "paid") {
  const limit = getBandwidthLimit(plan);
  const limitMbit = `${limit}mbit`;

  try {
    execSync(`tc qdisc del dev ${interfaceName} root 2>/dev/null || true`);
    execSync(`tc qdisc add dev ${interfaceName} root tbf rate ${limitMbit} burst ${limit * 16}kbit latency 50ms`);
  } catch (err) {
    console.error(`Traffic shaping failed for ${interfaceName}:`, err);
  }
}

export async function checkBandwidthUsage(userId: string): Promise<{ used: number; limit: number }> {
  const [user] = await db.select({ plan: users.plan }).from(users).where(eq(users.id, userId)).limit(1);
  if (!user) throw new Error("User not found");
  return { used: 0, limit: getBandwidthLimit(user.plan as "free" | "paid") };
}
