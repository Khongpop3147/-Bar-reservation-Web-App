import { PrismaClient, Role } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { hash } from "bcryptjs";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding database...");

  // ──────────────────────────────────────────
  // Create Admin User
  // ──────────────────────────────────────────
  const adminPassword = await hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@bar.com" },
    update: {},
    create: {
      email: "admin@bar.com",
      name: "Admin",
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });
  console.log(`✅ Admin user created: ${admin.email}`);

  // ──────────────────────────────────────────
  // Create Test User
  // ──────────────────────────────────────────
  const userPassword = await hash("user123", 12);
  const user = await prisma.user.upsert({
    where: { email: "user@test.com" },
    update: {},
    create: {
      email: "user@test.com",
      name: "Test User",
      passwordHash: userPassword,
      role: Role.USER,
    },
  });
  console.log(`✅ Test user created: ${user.email}`);

  // ──────────────────────────────────────────
  // Create Bar Manager User
  // ──────────────────────────────────────────
  const managerPassword = await hash("manager123", 12);
  const manager = await prisma.user.upsert({
    where: { email: "manager@bar.com" },
    update: {},
    create: {
      email: "manager@bar.com",
      name: "Bar Manager",
      passwordHash: managerPassword,
      role: Role.BAR_MANAGER,
    },
  });
  console.log(`✅ Manager user created: ${manager.email}`);

  // ──────────────────────────────────────────
  // Create Bars
  // ──────────────────────────────────────────
  const barsData = [
    {
      name: "The Velvet Lounge",
      description:
        "สัมผัสบรรยากาศสุดหรูกับค็อกเทลระดับพรีเมียม เสียงเพลงแจ๊สสดๆ ท่ามกลางแสงไฟอบอุ่นและเฟอร์นิเจอร์กำมะหยี่สีเข้ม ให้คุณดื่มด่ำกับค่ำคืนที่ไม่เหมือนใคร",
      imageUrl: "/images/bars/velvet-lounge.jpg",
      location: "สุขุมวิท ซอย 11, กรุงเทพฯ",
      openTime: "18:00",
      closeTime: "02:00",
    },
    {
      name: "Neon District",
      description:
        "บาร์สไตล์ Cyberpunk ที่ผสมผสานแสงนีออนกับเครื่องดื่มสุดครีเอทีฟ พร้อม DJ set สุดมันส์ทุกคืนวันศุกร์-เสาร์ เหมาะสำหรับคนรุ่นใหม่ที่ชอบความแปลกใหม่",
      imageUrl: "/images/bars/neon-district.jpg",
      location: "เอกมัย ซอย 5, กรุงเทพฯ",
      openTime: "19:00",
      closeTime: "03:00",
    },
    {
      name: "The Rooftop Garden",
      description:
        "รูฟท็อปบาร์วิวพาโนรามา 360 องศา กลางกรุงเทพฯ พร้อมสวนเขียวขจีและค็อกเทลผสมสมุนไพรไทย ให้คุณสัมผัสลมเย็นๆ ยามค่ำคืนพร้อมวิวสกายไลน์สุดอลังการ",
      imageUrl: "/images/bars/rooftop-garden.jpg",
      location: "สีลม ซอย 2, กรุงเทพฯ",
      openTime: "17:00",
      closeTime: "01:00",
    },
    {
      name: "Whiskey & Rye",
      description:
        "บาร์วิสกี้แท้สไตล์ Speakeasy ซ่อนตัวอยู่หลังประตูลับ มีวิสกี้หายากกว่า 200 ชนิดจากทั่วโลก พร้อมบรรยากาศย้อนยุคสมัย Prohibition ที่จะพาคุณย้อนเวลา",
      imageUrl: "/images/bars/whiskey-rye.jpg",
      location: "ทองหล่อ ซอย 10, กรุงเทพฯ",
      openTime: "18:00",
      closeTime: "02:00",
    },
    {
      name: "Lunar Bay",
      description:
        "บาร์ริมน้ำบรรยากาศสุดชิล ตกแต่งด้วยแสงจันทร์และเทียนไข เหมาะสำหรับดื่มค็อกเทลเบาๆ ฟังเสียงคลื่น พร้อมเมนูอาหารทะเลสดๆ คู่เครื่องดื่ม",
      imageUrl: "/images/bars/lunar-bay.jpg",
      location: "เจริญกรุง ซอย 36, กรุงเทพฯ",
      openTime: "17:00",
      closeTime: "00:00",
    },
    {
      name: "Black Orchid",
      description:
        "ไนท์คลับ & บาร์สุดเอ็กซ์คลูซีฟ ตกแต่งด้วยดอกกล้วยไม้ดำและคริสตัล พร้อมเครื่องดื่มซิกเนเจอร์ที่ออกแบบมาเฉพาะร้าน เปิดให้บริการเฉพาะสมาชิกและผู้จองล่วงหน้า",
      imageUrl: "/images/bars/black-orchid.jpg",
      location: "สาทร ซอย 12, กรุงเทพฯ",
      openTime: "20:00",
      closeTime: "04:00",
    },
  ];

  const createdBars: string[] = [];

  for (const barData of barsData) {
    const bar = await prisma.bar.create({ data: barData });
    createdBars.push(bar.id);

    // Create tables for each bar
    const tableConfigs = [
      { tableNumber: 1, seats: 2, pricePerNight: 500 },
      { tableNumber: 2, seats: 2, pricePerNight: 500 },
      { tableNumber: 3, seats: 4, pricePerNight: 800 },
      { tableNumber: 4, seats: 4, pricePerNight: 800 },
      { tableNumber: 5, seats: 6, pricePerNight: 1200 },
      { tableNumber: 6, seats: 6, pricePerNight: 1200 },
      { tableNumber: 7, seats: 8, pricePerNight: 1800 },
      { tableNumber: 8, seats: 10, pricePerNight: 2500 },
    ];

    await prisma.barTable.createMany({
      data: tableConfigs.map((t) => ({
        barId: bar.id,
        ...t,
      })),
    });

    console.log(`✅ Bar created: ${bar.name} (8 tables)`);
  }

  // ──────────────────────────────────────────
  // Assign Manager to first bar
  // ──────────────────────────────────────────
  if (createdBars.length > 0) {
    await prisma.barManager.create({
      data: {
        userId: manager.id,
        barId: createdBars[0],
      },
    });
    console.log(`✅ Manager assigned to: ${barsData[0].name}`);
  }

  console.log("\n🎉 Seeding completed!");
  console.log("──────────────────────────────────");
  console.log("Admin login:   admin@bar.com / admin123");
  console.log("Manager login: manager@bar.com / manager123");
  console.log("User login:    user@test.com / user123");
  console.log("──────────────────────────────────");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

