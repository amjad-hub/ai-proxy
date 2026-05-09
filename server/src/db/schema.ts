import { pgTable, uuid, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  plan: varchar("plan", { length: 16 }).notNull().default("free"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const vpnServers = pgTable("vpn_servers", {
  id: uuid("id").defaultRandom().primaryKey(),
  region: varchar("region", { length: 64 }).notNull(),
  host: varchar("host", { length: 255 }).notNull(),
  publicKey: varchar("public_key", { length: 255 }).notNull(),
  endpoint: varchar("endpoint", { length: 255 }).notNull(),
  active: boolean("active").default(true).notNull(),
});

export const connections = pgTable("connections", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  serverId: uuid("server_id").references(() => vpnServers.id).notNull(),
  privateKey: varchar("private_key", { length: 255 }).notNull(),
  allowedIp: varchar("allowed_ip", { length: 64 }).notNull(),
  bytesIn: integer("bytes_in").default(0).notNull(),
  bytesOut: integer("bytes_out").default(0).notNull(),
  connectedAt: timestamp("connected_at").defaultNow().notNull(),
  disconnectedAt: timestamp("disconnected_at"),
});

export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  provider: varchar("provider", { length: 32 }).notNull(), // stripe | yookassa
  providerPaymentId: varchar("provider_payment_id", { length: 255 }),
  currency: varchar("currency", { length: 8 }).notNull(), // usd | rub
  amount: integer("amount").notNull(), // cents
  status: varchar("status", { length: 32 }).notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
