import path from "path";
import { PrismaClient } from "./generated/prisma/client";

// Resolve absolute path so Prisma can find the SQLite file regardless of __dirname
process.env.DATABASE_URL = `file:${path.join(process.cwd(), "prisma/dev.db")}`;

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
