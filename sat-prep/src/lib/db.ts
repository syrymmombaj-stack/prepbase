import { PrismaClient } from "@prisma/client";

// Чтобы в dev-режиме Next.js не создавал новый PrismaClient на каждый hot-reload
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
