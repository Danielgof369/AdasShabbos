import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireMe } from "@/lib/session";
import { liveOptions } from "@/lib/options";
import { withCommitments } from "@/lib/people";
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
    <div className="mx-auto max-w-2xl px-4 py-10">
      <Link href="/me" className="link text-sm">Back</Link>
      <h1 className="mt-3 font-display text-4xl text-navy">The children</h1>
      {kids.map((k) => (
        <section key={k.id} className="mt-8">
          <h2 className="mb-3 font-display text-2xl text-navy">{k.firstName}</h2>
          <PersonPanel person={k} options={options} />
        </section>
      ))}
    </div>
  );
}
