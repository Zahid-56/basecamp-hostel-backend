const { z } = require('zod');
const prisma = require('../utils/prismaClient');

const createBookingSchema = z.object({
  roomId: z.string().min(1),
  guestName: z.string().min(1, 'Name is required.'),
  guestEmail: z.string().email('Enter a valid email.'),
  checkIn: z.string().min(1, 'Check-in date is required.'),
  checkOut: z.string().min(1, 'Check-out date is required.'),
  beds: z.number().int().positive(),
});

function toPublicBooking(booking) {
  return {
    id: booking.id,
    roomId: booking.roomId,
    guestName: booking.guestName,
    guestEmail: booking.guestEmail,
    checkIn: booking.checkIn,
    checkOut: booking.checkOut,
    beds: booking.beds,
    total: booking.total,
    status: booking.status,
    createdAt: booking.createdAt,
  };
}

// Creates a booking and decrements room.bedsAvailable atomically, so two
// people booking the last bed at the same time can't both succeed.
async function createBooking(req, res) {
  const parsed = createBookingSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { roomId, guestName, guestEmail, checkIn, checkOut, beds } = parsed.data;

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  if (isNaN(checkInDate) || isNaN(checkOutDate) || checkOutDate <= checkInDate) {
    return res.status(400).json({ error: 'Check-out must be after check-in.' });
  }
  const nights = Math.round((checkOutDate - checkInDate) / 86400000);

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const room = await tx.room.findUnique({ where: { id: roomId } });
      if (!room) {
        throw Object.assign(new Error('Room not found.'), { status: 404 });
      }
      if (room.bedsAvailable < beds) {
        throw Object.assign(
          new Error(`Only ${room.bedsAvailable} bed(s) left in this room.`),
          { status: 409 }
        );
      }

      await tx.room.update({
        where: { id: roomId },
        data: { bedsAvailable: room.bedsAvailable - beds },
      });

      return tx.booking.create({
        data: {
          roomId,
          userId: req.user?.id ?? null,
          guestName,
          guestEmail,
          checkIn: checkInDate,
          checkOut: checkOutDate,
          beds,
          total: nights * beds * room.price,
          status: 'pending',
        },
      });
    });

    res.status(201).json({ booking: toPublicBooking(booking) });
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: err.message || 'Could not create booking.' });
  }
}

// The logged-in guest's own bookings.
async function myBookings(req, res) {
  const bookings = await prisma.booking.findMany({
    where: { guestEmail: req.user.email },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ bookings: bookings.map(toPublicBooking) });
}

// Admin: every booking on file.
async function listBookings(req, res) {
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: 'desc' },
  });
  res.json({ bookings: bookings.map(toPublicBooking) });
}

const statusSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled']),
});

// Admin: confirm or cancel a booking. Cancelling restores the room's
// bedsAvailable count; re-confirming a cancelled booking takes a bed again.
async function updateBookingStatus(req, res) {
  const parsed = statusSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }
  const { status } = parsed.data;

  try {
    const updated = await prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({ where: { id: req.params.id } });
      if (!booking) {
        throw Object.assign(new Error('Booking not found.'), { status: 404 });
      }

      const wasCancelled = booking.status === 'cancelled';
      const willBeCancelled = status === 'cancelled';

      if (wasCancelled && !willBeCancelled) {
        const room = await tx.room.findUnique({ where: { id: booking.roomId } });
        if (room.bedsAvailable < booking.beds) {
          throw Object.assign(new Error('Not enough beds left to restore this booking.'), { status: 409 });
        }
        await tx.room.update({
          where: { id: booking.roomId },
          data: { bedsAvailable: room.bedsAvailable - booking.beds },
        });
      } else if (!wasCancelled && willBeCancelled) {
        const room = await tx.room.findUnique({ where: { id: booking.roomId } });
        await tx.room.update({
          where: { id: booking.roomId },
          data: { bedsAvailable: room.bedsAvailable + booking.beds },
        });
      }

      return tx.booking.update({ where: { id: req.params.id }, data: { status } });
    });

    res.json({ booking: toPublicBooking(updated) });
  } catch (err) {
    const status = err.status || 500;
    if (status === 500) console.error(err);
    res.status(status).json({ error: err.message || 'Could not update booking.' });
  }
}

module.exports = { createBooking, myBookings, listBookings, updateBookingStatus };
