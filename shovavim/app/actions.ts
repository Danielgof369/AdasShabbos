"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { audienceFits, campaignOver, currentWeek, isShabbos, toRemind, weekBlocks } from "@/lib/campaign";
import { cleanEmail, cleanName, cleanText } from "@/lib/validate";
import { canManage, clearPerson, newToken, requireMe, setPerson } from "@/lib/session";
import { sendInvite, sendLink, sendWelcome } from "@/lib/email";

export type Pick = { optionId: string | null; customTitle?: string; note?: string };
export type SignupInput = {
  familyName: string;
  firstName: string;
  email: string;
  remind: string | null;
  picks: Pick[];
  others: { firstName: string; isChild: boolean; email: string; picks: Pick[] }[];
};
export type Result = { error?: string; ok?: string };

const MAX_PICKS = 5;

/** Checks picks against the live list, so a child can never get an adult item. */
async function resolvePicks(picks: Pick[], isChild: boolean) {
  if (!Array.isArray(picks) || picks.length > MAX_PICKS) return null;
  const options = new Map(
    (await prisma.option.findMany({ where: { active: true } })).map((o) => [o.id, o])
  );
  const out: { optionId: string | null; customTitle: string | null; note: string | null; startWeek: number }[] = [];
  const startWeek = currentWeek();
  for (const p of picks) {
    if (p.optionId) {
      const o = options.get(String(p.optionId));
      if (!o || !audienceFits(o.audience, isChild)) return null;
      if (out.some((x) => x.optionId === o.id)) continue;
      out.push({
        optionId: o.id,
        customTitle: null,
        note: cleanText(p.note, 120) || null,
        startWeek,
      });
    } else {
      const customTitle = cleanText(p.customTitle, 120);
      if (!customTitle) return null;
      out.push({ optionId: null, customTitle, note: null, startWeek });
    }
  }
  return out;
}

export async function signupAction(input: SignupInput): Promise<Result> {
  if (campaignOver()) return { error: "Signups are closed for this year." };
  const familyName = cleanName(input?.familyName);
  const firstName = cleanName(input?.firstName);
  const email = cleanEmail(input?.email);
  if (!familyName) return { error: "Please enter your family name." };
  if (!firstName) return { error: "Please enter your first name." };
  if (!email) return { error: "Please enter a valid email." };
  const picks = await resolvePicks(input.picks, false);
  if (!picks?.length) return { error: `Choose one to ${MAX_PICKS} things to take on.` };

  const remind = toRemind(input.remind);
  if (!remind) return { error: "Choose how often you’d like a reminder, or none." };

  if (!Array.isArray(input.others) || input.others.length > 12) {
    return { error: "That's more people than one signup can hold." };
  }
  const emails = new Set([email]);
  const others = [];
  for (const o of input.others) {
    const name = cleanName(o.firstName);
    if (!name) return { error: "Please give everyone a first name." };
    const isChild = o.isChild === true;
    const hasEmail = !!String(o.email ?? "").trim();
    const theirs = hasEmail ? cleanEmail(o.email) : null;
    if (hasEmail && !theirs) return { error: `Please check ${name}'s email.` };
    if (!isChild && !theirs) return { error: `${name} needs an email, so they can have a private page.` };
    if (theirs && emails.has(theirs)) {
      return { error: `${name} needs a different email. Each private page has its own.` };
    }
    if (theirs) emails.add(theirs);
    const childPicks = theirs ? [] : await resolvePicks(o.picks, true);
    if (!childPicks || (!theirs && !childPicks.length)) return { error: `Choose something for ${name}.` };
    others.push({ name, isChild, email: theirs, picks: childPicks });
  }

  const existing = await prisma.person.findUnique({ where: { email } });
  if (existing) {
    await mailLink(existing);
    return { error: "That email is already signed up. We've sent its sign-in link, so please check your inbox." };
  }
  const taken = new Set(
    (await prisma.person.findMany({ where: { email: { in: [...emails] } }, select: { email: true } })).map((p) => p.email)
  );

  const now = new Date();
  const family = await prisma.family
    .create({
      data: {
        name: familyName,
        people: {
          create: [
            { token: newToken(), firstName, email, remind, joinedAt: now, lastLinkAt: now, commitments: { create: picks } },
            ...others
              // Someone who already signed up on their own keeps their own page.
              .filter((o) => !o.email || !taken.has(o.email))
              .map((o) => ({
                token: newToken(),
                firstName: o.name,
                isChild: o.isChild,
                email: o.email,
                joinedAt: o.email ? null : now,
                commitments: { create: o.picks },
              })),
          ],
        },
      },
      include: { people: true },
    })
    .catch((e) => {
      console.error("[signup] failed", e);
      return null;
    });
  if (!family) return { error: "Something went wrong and nothing was saved. Please try again." };

  const me = family.people.find((p) => p.email === email)!;
  await setPerson(me.token);
  const sent = await Promise.all([
    sendWelcome(me),
    ...family.people.filter((p) => p.email && p.id !== me.id).map((p) => sendInvite(p, firstName)),
  ]);
  redirect(sent.every(Boolean) ? "/me?new=1" : "/me?new=1&mail=0");
}

async function mailLink(p: { id: string; email: string | null; token: string; firstName: string }) {
  // At most one link a minute per person, so the form can't be used to spam.
  const claimed = await prisma.person.updateMany({
    where: { id: p.id, OR: [{ lastLinkAt: null }, { lastLinkAt: { lt: new Date(Date.now() - 60_000) } }] },
    data: { lastLinkAt: new Date() },
  });
  if (claimed.count) await sendLink(p);
}

export async function requestLinkAction(_: Result, form: FormData): Promise<Result> {
  const email = cleanEmail(form.get("email"));
  if (!email) return { error: "Please enter a valid email." };
  const person = await prisma.person.findUnique({ where: { email } });
  if (person) await mailLink(person);
  // Same answer either way: this page must not reveal who has signed up.
  return { ok: "If that email is signed up, a sign-in link is on its way. Check spam if it isn't there in a minute." };
}

export async function signOutAction() {
  await clearPerson();
  redirect("/");
}

export async function addPicksAction(personId: string, picks: Pick[]): Promise<Result> {
  const me = await requireMe();
  if (campaignOver()) return { error: "The campaign has finished." };
  const person = await prisma.person.findUnique({
    where: { id: String(personId) },
    include: { commitments: { where: { droppedAt: null } } },
  });
  if (!person || !canManage(me, person)) return { error: "That page isn't yours to change." };
  const resolved = await resolvePicks(picks, person.isChild);
  if (!resolved?.length) return { error: "Choose at least one thing." };
  const fresh = resolved.filter((r) => !r.optionId || !person.commitments.some((c) => c.optionId === r.optionId));
  if (person.commitments.length + fresh.length > MAX_PICKS) {
    return { error: `${MAX_PICKS} at a time is the most. A small thing kept is worth more.` };
  }
  await prisma.person.update({
    where: { id: person.id },
    data: { joinedAt: person.joinedAt ?? new Date(), commitments: { create: fresh } },
  });
  revalidatePath("/me", "layout");
  return { ok: "Added." };
}

async function ownCommitment(commitmentId: string) {
  const me = await requireMe();
  const c = await prisma.commitment.findUnique({ where: { id: String(commitmentId) }, include: { person: true } });
  return c && canManage(me, c.person) ? c : null;
}

/** With a quickKey (the home-screen page), only that person's own days can be marked. */
export async function markDayAction(commitmentId: string, day: string, kept: boolean, quickKey?: string): Promise<Result> {
  const c = quickKey
    ? await prisma.commitment.findFirst({ where: { id: String(commitmentId), person: { quickKey: String(quickKey) } } })
    : await ownCommitment(commitmentId);
  if (!c || c.droppedAt) return { error: "That check-in isn't yours to change." };
  if (typeof kept !== "boolean") return { error: "Choose yes or no." };
  if (isShabbos()) return { error: "Check-ins open again after Shabbos, at 7:00 pm." };
  const block = weekBlocks({ ...c, checkins: [] }).find((b) => b.days.some((d) => d.day === day && d.open));
  if (!block) return { error: "That day isn't open for marking." };
  await prisma.checkin.upsert({
    where: { commitmentId_day: { commitmentId: c.id, day } },
    create: { commitmentId: c.id, day, week: block.week, kept },
    update: { kept },
  });
  revalidatePath("/me", "layout");
  return { ok: "Saved" };
}

export async function setRemindAction(choice: string): Promise<Result> {
  const me = await requireMe();
  const remind = toRemind(choice);
  if (!remind) return { error: "Choose one of the options." };
  await prisma.person.update({ where: { id: me.id }, data: { remind } });
  revalidatePath("/me", "layout");
  return { ok: "Saved" };
}

export async function openQuickAction() {
  const me = await requireMe();
  const key = me.quickKey ?? newToken();
  if (!me.quickKey) await prisma.person.update({ where: { id: me.id }, data: { quickKey: key } });
  redirect(`/q/${key}`);
}

/** Stops every home-screen icon made so far. */
export async function resetQuickAction() {
  const me = await requireMe();
  await prisma.person.update({ where: { id: me.id }, data: { quickKey: null } });
  revalidatePath("/me", "layout");
}

export async function dropCommitmentAction(form: FormData) {
  const c = await ownCommitment(String(form.get("id")));
  if (c) await prisma.commitment.update({ where: { id: c.id }, data: { droppedAt: new Date() } });
  revalidatePath("/me", "layout");
}

/** Removes me and, if I'm the last adult, the children I look after. */
export async function deleteMeAction() {
  const me = await requireMe();
  await prisma.$transaction(async (tx) => {
    await tx.person.delete({ where: { id: me.id } });
    const adults = await tx.person.count({ where: { familyId: me.familyId, isChild: false } });
    if (adults === 0) await tx.person.deleteMany({ where: { familyId: me.familyId, email: null } });
    if ((await tx.person.count({ where: { familyId: me.familyId } })) === 0) {
      await tx.family.delete({ where: { id: me.familyId } });
    }
  });
  await clearPerson();
  redirect("/?removed=1");
}

export async function unsubscribeAction(form: FormData) {
  const token = String(form.get("token"));
  await prisma.person.updateMany({ where: { token }, data: { remind: "none" } });
  revalidatePath(`/unsubscribe/${token}`);
}
