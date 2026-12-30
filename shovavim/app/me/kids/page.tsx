import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireMe } from "@/lib/session";
import { liveOptions } from "@/lib/options";
import { withCommitments } from "@/lib/people";
import { PageTop } from "@/components/art";
import PersonPanel from "@/components/PersonPanel";

export const metadata = { title: "The children" };

export default async function KidsPage() {
  const me = await requireMe();
  if (me.isChild) redirect("/me");
  const kids = await prisma.person.findMany({
    where: { familyId: me.familyId, isChild: true, email: null },
    orderBy: { createdAt: "asc" },
    include: withCommitments,
  });
  if (!kids.length) redirect("/me");
  const options = await liveOptions(true);
  return (
    <>
      <PageTop title="The children" back={<Link href="/me" className="mb-3 inline-block underline underline-offset-4">Back</Link>} />
      <div className="mx-auto max-w-2xl px-4 pb-16">
      {kids.map((k) => (
        <section key={k.id} className="mb-10">
          <h2 className="mb-3 font-display text-3xl text-navy">{k.firstName}</h2>
          <PersonPanel person={k} options={options} />
        </section>
      ))}
      </div>
    </>
  );
}
