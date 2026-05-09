import "dotenv/config";

export const config = {
  env: process.env.NODE_ENV || "development",
  port: parseInt(process.env.PORT || "3001", 10),
  db: { url: process.env.DATABASE_URL || "postgres://proxyvpn:proxyvpn@localhost:5432/proxyvpn" },
  redis: { url: process.env.REDIS_URL || "redis://localhost:6379" },
  jwt: { secret: process.env.JWT_SECRET || "dev-secret" },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || "",
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  },
  yookassa: {
    shopId: process.env.YOOKASSA_SHOP_ID || "",
    secretKey: process.env.YOOKASSA_SECRET_KEY || "",
  },
  bandwidth: { free: 1, paid: 10 }, // Mbps
} as const;
