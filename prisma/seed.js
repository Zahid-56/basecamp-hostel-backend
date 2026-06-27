require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const bcrypt = require('bcryptjs');

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const rooms = [
  {
    name: 'The Wanderer Dorm',
    type: 'mixed_dorm',
    floor: 2,
    beds: 8,
    bedsAvailable: 3,
    price: 1800,
    rating: 4.7,
    reviews: 132,
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=1200',
    description:
      "Our most social space — eight bunks, big windows, and a balcony that catches the evening sun. Popular with long-stay travelers.",
    amenities: ['Free Wifi', 'Lockers', 'AC', 'Shared Bath'],
  },
  {
    name: 'Quiet Corner Dorm',
    type: 'female_dorm',
    floor: 1,
    beds: 6,
    bedsAvailable: 1,
    price: 2100,
    rating: 4.9,
    reviews: 87,
    image: 'https://images.unsplash.com/photo-1521783988139-89397d761dce?q=80&w=1200',
    description:
      'A female-only dorm tucked at the back of the building, away from street noise. Each bunk has its own reading light and curtain.',
    amenities: ['Free Wifi', 'Lockers', 'AC', 'Reading Light'],
  },
  {
    name: 'Private Twin Room',
    type: 'private',
    floor: 3,
    beds: 2,
    bedsAvailable: 2,
    price: 4500,
    rating: 4.8,
    reviews: 54,
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=1200',
    description:
      'Two single beds, a desk, and your own bathroom. Good for friends traveling together who still want hostel prices.',
    amenities: ['Free Wifi', 'AC', 'Private Bath', 'Work Desk'],
  },
  {
    name: 'Rooftop Pod Bunks',
    type: 'mixed_dorm',
    floor: 4,
    beds: 10,
    bedsAvailable: 6,
    price: 1500,
    rating: 4.5,
    reviews: 201,
    image: 'https://images.unsplash.com/photo-1576675466969-38eeae4b41f6?q=80&w=1200',
    description:
      'Capsule-style pod bunks one floor below our rooftop terrace. Our cheapest beds, and our fastest to sell out.',
    amenities: ['Free Wifi', 'Lockers', 'Fan', 'Rooftop Access'],
  },
  {
    name: 'Solo Traveler Single',
    type: 'private',
    floor: 2,
    beds: 1,
    bedsAvailable: 1,
    price: 3200,
    rating: 4.6,
    reviews: 39,
    image: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?q=80&w=1200',
    description: 'A small private room built for one. Quiet, simple, and right next to the common kitchen.',
    amenities: ['Free Wifi', 'AC', 'Work Desk'],
  },
  {
    name: 'Basecamp Dorm',
    type: 'mixed_dorm',
    floor: 1,
    beds: 4,
    bedsAvailable: 0,
    price: 2200,
    rating: 4.8,
    reviews: 76,
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=1200',
    description:
      'A smaller four-bed dorm for travelers who want the social side without the crowd. Books out fast in peak season.',
    amenities: ['Free Wifi', 'Lockers', 'AC', 'Shared Bath'],
  },
];

async function main() {
  console.log('Seeding rooms...');
  for (const room of rooms) {
    const { amenities, ...roomData } = room;
    await prisma.room.create({
      data: {
        ...roomData,
        amenities: { create: amenities.map((label) => ({ label })) },
      },
    });
  }

  console.log('Seeding admin account...');
  await prisma.user.upsert({
    where: { email: 'admin@basecamp.test' },
    update: {},
    create: {
      name: 'Front Desk',
      email: 'admin@basecamp.test',
      password: await bcrypt.hash('admin123', 10),
      role: 'admin',
    },
  });

  console.log('Seed complete. Admin login: admin@basecamp.test / admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
