const prisma = require('../utils/prismaClient');

// Admin: unique guests derived from booking history, with stay count and total spend.
async function listGuests(req, res) {
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: 'desc' },
    select: { guestName: true, guestEmail: true, total: true },
  });

  const byEmail = new Map();
  for (const b of bookings) {
    const key = b.guestEmail.toLowerCase();
    if (!byEmail.has(key)) {
      byEmail.set(key, { name: b.guestName, email: b.guestEmail, stays: 0, totalSpend: 0 });
    }
    const g = byEmail.get(key);
    g.stays += 1;
    g.totalSpend += b.total;
  }

  res.json({ guests: Array.from(byEmail.values()) });
}

// Admin: overview numbers for the dashboard - occupancy, booking counts, revenue.
async function getStats(req, res) {
  const rooms = await prisma.room.findMany({ select: { beds: true, bedsAvailable: true } });
  const bookings = await prisma.booking.findMany({ select: { status: true, total: true } });

  const totalBeds = rooms.reduce((sum, r) => sum + r.beds, 0);
  const openBeds = rooms.reduce((sum, r) => sum + r.bedsAvailable, 0);
  const occupied = totalBeds - openBeds;
  const occupancyRate = totalBeds > 0 ? Math.round((occupied / totalBeds) * 100) : 0;
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const totalRevenue = bookings.reduce((sum, b) => sum + b.total, 0);

  res.json({
    totalBeds,
    openBeds,
    occupied,
    occupancyRate,
    totalBookings: bookings.length,
    pendingCount,
    totalRevenue,
  });
}

module.exports = { listGuests, getStats };
