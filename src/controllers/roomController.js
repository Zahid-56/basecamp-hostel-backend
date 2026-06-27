const prisma = require('../utils/prismaClient');

function toPublicRoom(room) {
  return {
    id: room.id,
    name: room.name,
    type: room.type,
    floor: room.floor,
    beds: room.beds,
    bedsAvailable: room.bedsAvailable,
    price: room.price,
    rating: room.rating,
    reviews: room.reviews,
    image: room.image,
    description: room.description,
    amenities: room.amenities.map((a) => a.label),
  };
}

async function listRooms(req, res) {
  const rooms = await prisma.room.findMany({
    include: { amenities: true },
    orderBy: { createdAt: 'asc' },
  });
  res.json({ rooms: rooms.map(toPublicRoom) });
}

async function getRoom(req, res) {
  const room = await prisma.room.findUnique({
    where: { id: req.params.id },
    include: { amenities: true },
  });
  if (!room) {
    return res.status(404).json({ error: 'Room not found.' });
  }
  res.json({ room: toPublicRoom(room) });
}

module.exports = { listRooms, getRoom };
