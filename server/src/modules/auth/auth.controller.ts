import { FastifyRequest, FastifyReply } from "fastify";
import { registerUser, loginUser } from "./auth.service.js";
import type { RegisterBody, LoginBody, AuthResponse } from "./auth.schema.js";

export async function registerHandler(request: FastifyRequest<{ Body: RegisterBody }>, reply: FastifyReply) {
  const { email, password } = request.body;
  const user = await registerUser(email, password);
  const token = reply.jwtSign({ sub: user.id, email: user.email, plan: user.plan });
  reply.status(201).send({ token, user: { id: user.id, email: user.email, plan: user.plan } } satisfies AuthResponse);
}

export async function loginHandler(request: FastifyRequest<{ Body: LoginBody }>, reply: FastifyReply) {
  const { email, password } = request.body;
  const user = await loginUser(email, password);
  const token = reply.jwtSign({ sub: user.id, email: user.email, plan: user.plan });
  reply.send({ token, user: { id: user.id, email: user.email, plan: user.plan } } satisfies AuthResponse);
}
