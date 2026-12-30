"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { PILLARS, WEEKS } from "@/lib/campaign";
import { cleanText } from "@/lib/validate";
import { grantAdmin, isAdmin, revokeAdmin } from "@/lib/session";
import { KINDS, runReminders } from "@/lib/reminders";

const lines = (v: unknown) =>
  String(v ?? "")
    .split("\n")
    .map((l) => cleanText(l, 120))
    .filter(Boolean)
    .slice(0, 10);

async function guard() {
  if (!(await isAdmin())) redirect("/admin");
}

export async function loginAction(form: FormData) {
  const ok = await grantAdmin(String(form.get("password") ?? ""));
  redirect(ok ? "/admin" : "/admin?bad=1");
}

export async function logoutAction() {
  await revokeAdmin();
  redirect("/admin");
}

export async function saveOptionAction(form: FormData) {
  await guard();
  const id = String(form.get("id") ?? "");
  const pillar = String(form.get("pillar"));
  const audience = String(form.get("audience"));
  const title = cleanText(form.get("title"), 120);
  if (!title || !PILLARS.some((p) => p.id === pillar) || !["adult", "child", "both"].includes(audience)) return;
  const data = {
    title,
    pillar,
    audience,
    detail: cleanText(form.get("detail"), 400),
    notePrompt: cleanText(form.get("notePrompt"), 80) || null,
    ideas: lines(form.get("ideas")),
    childIdeas: lines(form.get("childIdeas")),
    active: form.get("active") === "on",
  };
  if (id) await prisma.option.update({ where: { id }, data });
  else await prisma.option.create({ data: { ...data, sortOrder: 100 + (await prisma.option.count()) } });
  revalidatePath("/", "layout");
}

export async function saveNoteAction(form: FormData) {
  await guard();
  const week = Number(form.get("week"));
  if (!WEEKS.some((w) => w.n === week)) return;
  const text = String(form.get("text") ?? "").trim().slice(0, 2000);
  if (text) await prisma.weekNote.upsert({ where: { week }, create: { week, text }, update: { text } });
  else await prisma.weekNote.deleteMany({ where: { week } });
  revalidatePath("/", "layout");
}

export async function removeFamilyAction(form: FormData) {
  await guard();
  await prisma.family.deleteMany({ where: { id: String(form.get("id")) } });
  revalidatePath("/", "layout");
}

export async function runAction(form: FormData) {
  await guard();
  const r = await runReminders(KINDS.find((k) => k === form.get("kind")) ?? "midweek");
  const msg = r.note ?? `Sent ${r.sent}, skipped ${r.skipped}, failed ${r.failed}.`;
  redirect(`/admin?ran=${encodeURIComponent(msg)}`);
}
