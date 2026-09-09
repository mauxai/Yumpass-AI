import type { PrismaClient } from "@prisma/client";

export async function seedLanguages(prisma: PrismaClient) {
  // English (Default)
  await prisma.language.upsert({
    where: { code: "en" },
    update: {},
    create: {
      code: "en",
      name: "English",
      nativeName: "English",
      direction: "ltr",
      isDefault: true,
      isActive: true,
    },
  });

  // Assamese
  await prisma.language.upsert({
    where: { code: "as" },
    update: {},
    create: {
      code: "as",
      name: "Assamese",
      nativeName: "অসমীয়া",
      direction: "ltr",
      isDefault: false,
      isActive: true,
    },
  });

  return await prisma.language.count();
}
