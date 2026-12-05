import { NextResponse } from "next/server";
import { groq } from "next-sanity";
import { client } from "@/sanity/client";
import { addDays, todayInDakar } from "@/lib/dates";
import { VISIT } from "@/lib/site";

export const dynamic = "force-dynamic";

const SLOTS = groq`*[
  _type == "visitSlot" && status == "open" && date >= $from && date <= $to
] | order(date asc, time asc) {
  "id": _id, date, time,
  "left": coalesce(capacity, 0) - coalesce(reserved, 0)
}`;

export type SlotDTO = { id: string; date: string; time: string; left: number };

/** Open visit slots for the next two weeks, starting tomorrow (Dakar time). */
export async function GET() {
  const today = todayInDakar();
  const from = addDays(today, 1);
  const to = addDays(today, VISIT.daysShown);
  try {
    const slots = await client.fetch<SlotDTO[]>(SLOTS, { from, to }, { cache: "no-store" });
    return NextResponse.json(
      { from, days: VISIT.daysShown, closedWeekdays: VISIT.closedWeekdays, slots: slots.map((s) => ({ ...s, left: Math.max(0, s.left) })) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("[slots]", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
