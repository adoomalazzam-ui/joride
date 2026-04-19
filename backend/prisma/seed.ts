import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean up
  await prisma.booking.deleteMany();
  await prisma.rideRequest.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.driver.deleteMany();
  await prisma.user.deleteMany();

  // =====================
  // Create Drivers
  // =====================
  const hassan = await prisma.user.create({
    data: {
      id: 'driver-hassan',
      name: 'حسن طوقان',
      phone: '+9629867123456',
      role: 'DRIVER',
      driverProfile: {
        create: {
          carType: 'تويوتا كامري 2022',
          carPlate: 'أ ب ج 1234',
          currentLat: 32.5568,  // Irbid center
          currentLng: 35.8469,
          photoUrl: null,
          rating: 4.8,
        },
      },
    },
  });

  const ahmad = await prisma.user.create({
    data: {
      id: 'driver-ahmad',
      name: 'أحمد السالم',
      phone: '+9629867654321',
      role: 'DRIVER',
      driverProfile: {
        create: {
          carType: 'هيونداي سوناتا 2021',
          carPlate: 'د هـ و 5678',
          currentLat: 31.9539,  // Amman center
          currentLng: 35.9106,
          photoUrl: null,
          rating: 4.6,
        },
      },
    },
  });

  // =====================
  // Create Passengers
  // =====================
  const passenger1 = await prisma.user.create({
    data: {
      id: 'pass-ali',
      name: 'علي المحمود',
      phone: '+962791111111',
      role: 'PASSENGER',
    },
  });

  const passenger2 = await prisma.user.create({
    data: {
      id: 'pass-fatima',
      name: 'فاطمة الخطيب',
      phone: '+962792222222',
      role: 'PASSENGER',
    },
  });

  const passenger3 = await prisma.user.create({
    data: {
      id: 'pass-sami',
      name: 'سامي العبدالله',
      phone: '+962793333333',
      role: 'PASSENGER',
    },
  });

  const passenger4 = await prisma.user.create({
    data: {
      id: 'pass-nour',
      name: 'نور الرشيد',
      phone: '+962794444444',
      role: 'PASSENGER',
    },
  });

  console.log('✅ Users and Drivers created.');

  // =====================
  // Create Trips (Ready Trips - Irbid → Amman)
  // =====================
  const trip1 = await prisma.trip.create({
    data: {
      id: 'trip-1',
      driverId: hassan.id,
      originCity: 'إربد',
      destinationCity: 'عمان',
      departureTime: new Date('2026-04-20T08:00:00'),
      totalSeats: 4,
      availableSeats: 2,
      status: 'SCHEDULED',
      basePrice: 5.0,
      startLat: 32.5568,
      startLng: 35.8469,
    },
  });

  const trip2 = await prisma.trip.create({
    data: {
      id: 'trip-2',
      driverId: hassan.id,
      originCity: 'إربد',
      destinationCity: 'عمان',
      departureTime: new Date('2026-04-20T09:30:00'),
      totalSeats: 4,
      availableSeats: 4,
      status: 'SCHEDULED',
      basePrice: 5.0,
      startLat: 32.5568,
      startLng: 35.8469,
    },
  });

  const trip3 = await prisma.trip.create({
    data: {
      id: 'trip-3',
      driverId: ahmad.id,
      originCity: 'عمان',
      destinationCity: 'إربد',
      departureTime: new Date('2026-04-20T07:00:00'),
      totalSeats: 4,
      availableSeats: 3,
      status: 'SCHEDULED',
      basePrice: 5.0,
      startLat: 31.9539,
      startLng: 35.9106,
    },
  });

  // =====================
  // Create Bookings for Trip 1 (with route planning result)
  // =====================
  await prisma.booking.create({
    data: {
      tripId: trip1.id,
      passengerId: passenger1.id,
      seats: 1,
      pickupLat: 32.5450,
      pickupLng: 35.8500,
      pickupAddress: 'حي الحسين، إربد',
      dropoffLat: 31.9800,
      dropoffLng: 35.9050,
      dropoffAddress: 'وسط البلد، عمان',
      estimatedPickupTime: new Date('2026-04-20T07:54:00'),
      stopOrder: 1,
    },
  });

  await prisma.booking.create({
    data: {
      tripId: trip1.id,
      passengerId: passenger2.id,
      seats: 1,
      pickupLat: 32.5600,
      pickupLng: 35.8350,
      pickupAddress: 'منطقة الراضي، إربد',
      dropoffLat: 31.9700,
      dropoffLng: 35.8900,
      dropoffAddress: 'شارع الرابع، عمان',
      estimatedPickupTime: new Date('2026-04-20T07:59:00'),
      stopOrder: 2,
    },
  });

  // =====================
  // Create Pending Ride Requests (for Driver to accept)
  // =====================
  await prisma.rideRequest.create({
    data: {
      id: 'req-1',
      passengerId: passenger3.id,
      originCity: 'إربد',
      destCity: 'عمان',
      pickupLat: 32.5520,
      pickupLng: 35.8600,
      pickupAddress: 'جامعة اليرموك، إربد',
      dropoffLat: 31.9600,
      dropoffLng: 35.9200,
      dropoffAddress: 'مستشفى الجامعة الأردنية، عمان',
      requestedTime: new Date('2026-04-21T08:00:00'),
      seats: 1,
      status: 'PENDING',
    },
  });

  await prisma.rideRequest.create({
    data: {
      id: 'req-2',
      passengerId: passenger4.id,
      originCity: 'إربد',
      destCity: 'عمان',
      pickupLat: 32.5300,
      pickupLng: 35.8550,
      pickupAddress: 'منطقة الحواضر، إربد',
      dropoffLat: 31.9900,
      dropoffLng: 35.8800,
      dropoffAddress: 'منطقة الشميساني، عمان',
      requestedTime: new Date('2026-04-21T08:00:00'),
      seats: 2,
      status: 'PENDING',
    },
  });

  await prisma.rideRequest.create({
    data: {
      id: 'req-3',
      passengerId: passenger1.id,
      originCity: 'عمان',
      destCity: 'إربد',
      pickupLat: 31.9700,
      pickupLng: 35.9100,
      pickupAddress: 'مجمع الجامعة، عمان',
      dropoffLat: 32.5400,
      dropoffLng: 35.8400,
      dropoffAddress: 'البارحة، إربد',
      requestedTime: new Date('2026-04-21T16:00:00'),
      seats: 1,
      status: 'PENDING',
    },
  });

  console.log('✅ Trips, Bookings and Ride Requests created.');
  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
