import { NextRequest, NextResponse } from "next/server";
import { getAvailableSlots } from "@/lib/booking/getAvailableSlots";

export async function GET(request: NextRequest) {
  const date = request.nextUrl.searchParams.get("date");
  const serviceId = Number(request.nextUrl.searchParams.get("serviceId"));

  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !serviceId) {
    return NextResponse.json({ error: "date en serviceId zijn verplicht" }, { status: 400 });
  }

  const slots = await getAvailableSlots(date, serviceId);
  return NextResponse.json({ slots });
}

export const dynamic = "force-dynamic";
