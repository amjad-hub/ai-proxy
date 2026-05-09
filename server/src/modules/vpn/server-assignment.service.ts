import { eq, sql } from "drizzle-orm";
import { db } from "../../core/database.js";
import { vpnServers } from "../../db/schema.js";

export async function listServers() {
  return db.select({ id: vpnServers.id, region: vpnServers.region, host: vpnServers.host })
    .from(vpnServers).where(eq(vpnServers.active, true));
}

export async function getFastestServer(clientIp?: string) {
  const servers = await listServers();

  if (servers.length === 0) throw new Error("No servers available");

  // Sort by simulated latency (production: real ping probes)
  const scored = await Promise.all(servers.map(async (srv) => {
    const rtt = await pingHost(srv.host);
    return { ...srv, rtt };
  }));

  scored.sort((a, b) => a.rtt - b.rtt);
  return scored[0];
}

export async function getServerById(id: string) {
  const [server] = await db.select().from(vpnServers).where(eq(vpnServers.id, id)).limit(1);
  if (!server) throw new Error("Server not found");
  return server;
}

async function pingHost(host: string): Promise<number> {
  const start = Date.now();
  try {
    const ac = new AbortController();
    const timeout = setTimeout(() => ac.abort(), 3000);
    const res = await fetch(`http://${host}:8080/ping`, { signal: ac.signal });
    clearTimeout(timeout);
    if (res.ok) return Date.now() - start;
  } catch {}
  return 9999;
}
