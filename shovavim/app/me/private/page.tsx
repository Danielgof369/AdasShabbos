import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireMe } from "@/lib/session";
import { liveOptions } from "@/lib/options";
import { withCommitments } from "@/lib/people";
import { PageTop } from "@/components/art";
import { openQuickAction } from "@/app/actions";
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
        {person.commitments.length > 0 && (
          <section className="mt-6 rounded-3xl bg-gold-pale p-5 sm:p-7">
            <h2 className="font-display text-2xl text-navy">Answer in one tap</h2>
            <p className="mt-1">Put the daily question on your phone’s home screen. It won’t show what you chose.</p>
            <form action={openQuickAction} className="mt-4"><button className="btn">Add to my phone</button></form>
          </section>
        )}
      </div>
    </>
  );
}
