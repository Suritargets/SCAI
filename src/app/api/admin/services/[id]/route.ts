import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { services } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdminOrResponse } from "@/lib/auth/requireAdmin";

export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  const id = Number(params.id);
  const body = await request.json().catch(() => null);

  const updates: Record<string, unknown> = {};
  for (const key of ["name", "description", "durationMinutes", "price", "currency", "isActive", "sortOrder"]) {
    if (body && key in body) updates[key] = body[key];
  }

  const [row] = await db.update(services).set(updates).where(eq(services.id, id)).returning();
  if (!row) return NextResponse.json({ error: "Dienst niet gevonden" }, { status: 404 });
  return NextResponse.json(row);
}

export async function DELETE(_request: NextRequest, { params }: { params: { id: string } }) {
  const auth = await requireAdminOrResponse();
  if (auth instanceof NextResponse) return auth;

  try {
    await db.delete(services).where(eq(services.id, Number(params.id)));
  } catch {
    // Foreign key: er bestaan nog afspraken voor deze dienst
    return NextResponse.json(
      { error: "Deze dienst heeft afspraken en kan niet worden verwijderd. Zet de dienst op inactief." },
      { status: 409 }
    );
  }
  return NextResponse.json({ ok: true });
}
