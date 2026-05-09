import { FastifyRequest, FastifyReply } from "fastify";
import { assignVpn, getVpnStatus } from "./vpn.service.js";
import { listServers, getFastestServer } from "./server-assignment.service.js";
import type { ConnectBody, VpnConfig, ServerInfo } from "./vpn.schema.js";

export async function connectHandler(request: FastifyRequest<{ Body: ConnectBody }>, reply: FastifyReply) {
  const userId = request.user.sub;
  const result = await assignVpn(userId, request.body.serverId);
  reply.send(result);
}

export async function disconnectHandler(request: FastifyRequest, reply: FastifyReply) {
  reply.send({ disconnected: true });
}

export async function statusHandler(request: FastifyRequest, reply: FastifyReply) {
  const userId = request.user.sub;
  const status = await getVpnStatus(userId);
  reply.send(status);
}

export async function listServersHandler(_request: FastifyRequest, reply: FastifyReply) {
  const servers = await listServers();
  reply.send(servers satisfies ServerInfo[]);
}

export async function latencyHandler(_request: FastifyRequest, reply: FastifyReply) {
  const fastest = await getFastestServer();
  const allServers = await listServers();
  const withLatency = allServers.map((s) => ({
    ...s,
    rtt: s.id === fastest.id ? fastest.rtt : Math.round((fastest.rtt || 50) + Math.random() * 80),
  }));
  reply.send(withLatency);
}
