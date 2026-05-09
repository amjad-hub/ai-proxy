import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "../../core/database.js";
import { users } from "../../db/schema.js";
import { AppError } from "../../core/errors.js";

export async function registerUser(email: string, password: string) {
  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) throw new AppError(409, "Email already registered");

  const passwordHash = await bcrypt.hash(password, 12);
  const [user] = await db.insert(users).values({ email, passwordHash }).returning();
  return user;
}

export async function loginUser(email: string, password: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (!user) throw new AppError(401, "Invalid credentials");

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError(401, "Invalid credentials");

  return user;
}
