import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireMe } from "@/lib/session";
import { liveOptions } from "@/lib/options";
import { withCommitments } from "@/lib/people";
import PersonPanel from "@/components/PersonPanel";

export const metadata = { title: "My page" };

export default async function PrivatePage() {
  const me = await requireMe();
  const person = await prisma.person.findUniqueOrThrow({ where: { id: me.id }, include: withCommitments });
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/me" className="link text-sm">Back</Link>
      <h1 className="mb-6 mt-3 font-display text-4xl text-navy">My commitments</h1>
      <PersonPanel person={person} options={await liveOptions(me.isChild)} />
    </div>
  );
}
