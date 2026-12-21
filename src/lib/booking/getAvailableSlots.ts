import { db } from "@/db";
import { availability, blockedPeriods, bookings, services } from "@/db/schema";
import { and, eq, gte, lte, ne } from "drizzle-orm";

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(m: number): string {
  const h = Math.floor(m / 60)
    .toString()
    .padStart(2, "0");
  const min = (m % 60).toString().padStart(2, "0");
  return `${h}:${min}`;
}

export async function getAvailableSlots(dateStr: string, serviceId: number): Promise<string[]> {
  const [service] = await db.select().from(services).where(eq(services.id, serviceId)).limit(1);
  if (!service || !service.isActive) return [];

  const date = new Date(`${dateStr}T00:00:00`);
  const dayOfWeek = date.getUTCDay();

  const [dayAvailability] = await db
    .select()
    .from(availability)
    .where(and(eq(availability.dayOfWeek, dayOfWeek), eq(availability.isOpen, true)))
    .limit(1);
  if (!dayAvailability) return [];

  const blocked = await db
    .select()
    .from(blockedPeriods)
    .where(and(lte(blockedPeriods.startDate, dateStr), gte(blockedPeriods.endDate, dateStr)));
  if (blocked.length > 0) return [];

  const existingBookings = await db
    .select()
    .from(bookings)
    .where(and(eq(bookings.date, dateStr), ne(bookings.status, "cancelled")));

  const duration = service.durationMinutes;
  const step = dayAvailability.slotDurationMinutes;
  const openStart = timeToMinutes(dayAvailability.startTime);
  const openEnd = timeToMinutes(dayAvailability.endTime);

  const slots: string[] = [];
  for (let start = openStart; start + duration <= openEnd; start += step) {
    const end = start + duration;
    const overlapping = existingBookings.filter((b) => {
      const bStart = timeToMinutes(b.startTime);
      const bEnd = timeToMinutes(b.endTime);
      return bStart < end && start < bEnd;
    });
    if (overlapping.length < dayAvailability.maxBookingsPerSlot) {
      slots.push(minutesToTime(start));
    }
  }

  return slots;
}
