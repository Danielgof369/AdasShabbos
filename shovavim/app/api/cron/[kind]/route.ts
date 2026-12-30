import { NextRequest, NextResponse } from "next/server";
import { KINDS, runReminders } from "@/lib/reminders";

export const maxDuration = 300;

export async function GET(req: NextRequest, ctx: { params: Promise<{ kind: string }> }) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const asked = (await ctx.params).kind;
  const kind = KINDS.find((k) => k === asked);
  if (!kind) {
    return NextResponse.json({ error: "Unknown reminder" }, { status: 404 });
  }
  return NextResponse.json(await runReminders(kind));
}
