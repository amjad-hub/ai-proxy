import { eq } from "drizzle-orm";
import { db } from "../../core/database.js";
import { users, connections } from "../../db/schema.js";
import { config } from "../../core/config.js";
import { getFastestServer, getServerById } from "./server-assignment.service.js";
import { applyTrafficShaping, checkBandwidthUsage } from "./bandwidth.service.js";

function generateWgKey(): string {
  // In production: execSync("wg genkey").toString().trim()
  return "generated-wireguard-key";
}

function buildWgConfig(clientPrivKey: string, serverPubKey: string, serverEndpoint: string, allowedIp: string): string {
  return `[Interface]
PrivateKey = ${clientPrivKey}
Address = ${allowedIp}/24
DNS = 1.1.1.1

[Peer]
PublicKey = ${serverPubKey}
Endpoint = ${serverEndpoint}
AllowedIPs = 0.0.0.0/0, ::/0
PersistentKeepalive = 25`;
}

export async function assignVpn(userId: string, serverId?: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) throw new Error("User not found");

  const server = serverId
    ? await getServerById(serverId)
    : await getFastestServer();

  if (!user.plan) throw new Error("User has no plan");

  const privateKey = generateWgKey();
  const allowedIp = `10.0.0.${Math.floor(Math.random() * 254) + 1}`;

  await db.insert(connections).values({
    userId,
    serverId: server.id,
    privateKey,
    allowedIp,
  });

  applyTrafficShaping("wg0", user.plan as "free" | "paid");

  return {
    config: buildWgConfig(privateKey, server.publicKey, server.endpoint, allowedIp),
    server: { id: server.id, region: server.region, host: server.host },
    bandwidth: config.bandwidth[user.plan as "free" | "paid"],
  };
}

export async function getVpnStatus(userId: string) {
  const bandwidth = await checkBandwidthUsage(userId);
  const [active] = await db.select()
    .from(connections)
    .where(eq(connections.userId, userId))
    .limit(1);

  return {
    connected: !!active && !active.disconnectedAt,
    bandwidth,
    server: active ? { id: active.serverId, allowedIp: active.allowedIp } : null,
  };
}
