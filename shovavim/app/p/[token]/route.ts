import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { baseUrl } from "@/lib/campaign";
import { personCookie } from "@/lib/session";

/** Personal link: sign in, then move to a URL with no token in it. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ token: string }> }) {
  const { token } = await ctx.params;
  const person = await prisma.person.findUnique({ where: { token }, select: { token: true } });
  const res = NextResponse.redirect(`${baseUrl()}${person ? "/me" : "/signin?bad=1"}`);
  if (person) res.cookies.set(personCookie.name, person.token, personCookie.options);
  return res;
}
