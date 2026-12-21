import "dotenv/config";
import { db } from "./index";
import { users, availability, services } from "./schema";
import { hashPassword } from "../lib/auth/password";
import { eq } from "drizzle-orm";

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME || "Admin";

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL en ADMIN_PASSWORD moeten gezet zijn in .env.local");
  }

  const passwordHash = await hashPassword(password);

  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing) {
    await db
      .update(users)
      .set({ passwordHash, name, sessionVersion: existing.sessionVersion + 1 })
      .where(eq(users.id, existing.id));
    console.log(`Admin-account bijgewerkt: ${email}`);
  } else {
    await db.insert(users).values({ email, passwordHash, name, role: "admin" });
    console.log(`Admin-account aangemaakt: ${email}`);
  }

  const existingAvailability = await db.select().from(availability);
  if (existingAvailability.length === 0) {
    await db.insert(availability).values(
      [1, 2, 3, 4, 5].map((dayOfWeek) => ({
        dayOfWeek,
        startTime: "09:00",
        endTime: "17:00",
        isOpen: true,
        slotDurationMinutes: 30,
        maxBookingsPerSlot: 1,
      }))
    );
    console.log("Standaard beschikbaarheid (ma-vr 09:00-17:00) aangemaakt.");
  }

  const existingServices = await db.select().from(services);
  if (existingServices.length === 0) {
    await db.insert(services).values({
      name: "Intake gesprek",
      description: "Kennismaking en algemeen advies.",
      durationMinutes: 30,
      price: null,
      currency: "SRD",
      isActive: true,
      sortOrder: 0,
    });
    console.log("Voorbeelddienst 'Intake gesprek' aangemaakt.");
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
