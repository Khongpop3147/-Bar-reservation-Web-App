import prisma from "./src/lib/prisma";

async function main() {
  const tables = await prisma.barTable.findMany({
    include: {
      reservations: true
    }
  });
  console.log(JSON.stringify(tables, null, 2));
}

main();
