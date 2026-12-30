import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireMe } from "@/lib/session";
import { liveOptions } from "@/lib/options";
import { withCommitments } from "@/lib/people";
import { PageTop } from "@/components/art";
import PersonPanel from "@/components/PersonPanel";

export const metadata = { title: "My page" };

export default async function PrivatePage() {
  const me = await requireMe();
  const person = await prisma.person.findUniqueOrThrow({ where: { id: me.id }, include: withCommitments });
  return (
    <>
      <PageTop title="My commitments" back={<Link href="/me" className="mb-3 inline-block underline underline-offset-4">Back</Link>} />
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-4">
      <PersonPanel person={person} options={await liveOptions(me.isChild)} />
      </div>
    </>
  );
}
