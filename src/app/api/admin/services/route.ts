import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { services } from "@/db/schema";
import { asc } from "drizzle-orm";
import { requireAdminOrResponse } from "@/lib/auth/requireAdmin";

export async function GET() {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const rows = await db.select().from(services).orderBy(asc(services.sortOrder));
  return NextResponse.json(rows);
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const durationMinutes = Number(body?.durationMinutes);
  if (!name || !durationMinutes) {
    return NextResponse.json({ error: "name en durationMinutes zijn verplicht" }, { status: 400 });
  }

  const [row] = await db
    .insert(services)
    .values({
      name,
      description: body?.description || null,
      durationMinutes,
      price: body?.price != null ? Number(body.price) : null,
      currency: body?.currency || "SRD",
      isActive: body?.isActive !== false,
      sortOrder: Number(body?.sortOrder) || 0,
    })
    .returning();

  return NextResponse.json(row, { status: 201 });
}

export const dynamic = "force-dynamic";
