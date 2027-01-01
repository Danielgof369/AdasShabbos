import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/db";

const PERSON = "shov_person";
const ADMIN = "shov_admin";

const base = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
// Short on purpose: families share computers, and every email has a fresh link.
export const personCookie = { name: PERSON, options: { ...base, maxAge: 2 * 60 * 60 } };

export function newToken(): string {
  return randomBytes(24).toString("base64url");
}

export async function setPerson(token: string) {
  (await cookies()).set(PERSON, token, personCookie.options);
}

export async function clearPerson() {
  (await cookies()).delete(PERSON);
}

export async function getMe() {
  const token = (await cookies()).get(PERSON)?.value;
  return token ? prisma.person.findUnique({ where: { token }, include: { family: true } }) : null;
}

export async function requireMe() {
  const me = await getMe();
  if (!me) redirect("/signin");
  return me;
}

/** You manage yourself; parents also manage children who have no email. */
export function canManage(
  me: { id: string; familyId: string; isChild: boolean },
  p: { id: string; familyId: string; isChild: boolean; email: string | null }
): boolean {
  if (me.id === p.id) return true;
  return !me.isChild && p.isChild && !p.email && me.familyId === p.familyId;
}

function adminValue(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  return pw ? createHmac("sha256", pw).update("shovavim-admin").digest("hex") : null;
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function isAdmin(): Promise<boolean> {
  const want = adminValue();
  const got = (await cookies()).get(ADMIN)?.value;
  return !!want && !!got && same(got, want);
}

export async function grantAdmin(password: string): Promise<boolean> {
  const want = adminValue();
  if (!want || !same(password, process.env.ADMIN_PASSWORD!)) return false;
  (await cookies()).set(ADMIN, want, { ...base, maxAge: 7 * 86_400 });
  return true;
}

export async function revokeAdmin() {
  (await cookies()).delete(ADMIN);
}
