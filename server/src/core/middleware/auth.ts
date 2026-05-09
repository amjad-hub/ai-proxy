import { FastifyReply, FastifyRequest } from "fastify";
import { AuthError } from "../errors.js";

export async function authGuard(request: FastifyRequest, _reply: FastifyReply) {
  try {
    await request.jwtVerify();
  } catch {
    throw new AuthError();
  }
}
