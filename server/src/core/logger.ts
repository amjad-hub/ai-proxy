import pino from "pino";
import { config } from "./config.js";

export const logger = pino({
  level: config.env === "production" ? "info" : "debug",
  transport: config.env !== "production" ? { target: "pino-pretty" } : undefined,
  redact: ["req.headers.authorization", "body.password", "body.secret_key"],
});
