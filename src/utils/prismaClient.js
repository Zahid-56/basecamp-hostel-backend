const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

// Prisma 7 requires a driver adapter rather than connecting with just a
// connection string passed straight to PrismaClient.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

// A single shared Prisma client instance for the whole app.
// Creating a new one per request would exhaust database connections.
const prisma = new PrismaClient({ adapter });

module.exports = prisma;
