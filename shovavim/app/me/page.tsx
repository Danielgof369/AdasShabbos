import Link from "next/link";
import { prisma } from "@/lib/db";
import { canManage, requireMe } from "@/lib/session";
import { deleteMeAction, signOutAction } from "@/app/actions";
import { PageTop } from "@/components/art";
import ConfirmSubmit from "@/components/ConfirmSubmit";

export const metadata = { title: "My page" };

/** Shows no commitments, so it is safe to open with children nearby. */
export default async function Me({ searchParams }: { searchParams: Promise<{ new?: string; mail?: string }> }) {
  const q = await searchParams;
  const me = await requireMe();
  const family = await prisma.person.findMany({ where: { familyId: me.familyId }, orderBy: { createdAt: "asc" } });
  const kids = family.filter((p) => p.id !== me.id && canManage(me, p));
  const separate = family.filter((p) => p.id !== me.id && !canManage(me, p));

  return (
    <>
      <PageTop title={q.new ? `You’re in, ${me.firstName}` : `Hello, ${me.firstName}`} />
      <div className="mx-auto max-w-2xl space-y-6 px-4 pb-16 pt-4">
      {q.new &&
        (q.mail === "0" ? (
          <p role="alert" className="error">
            Your signup is saved, but at least one email didn’t go out. If yours doesn’t arrive, use Sign in to get a
            new link. Anyone you invited can do the same with their own email.
          </p>
        ) : (
          <p role="status" className="card">We’ve emailed your personal link. That’s how you’ll get back here after Shabbos.</p>
        ))}
      <Link href="/me/private" className="card block hover:ring-2 hover:ring-gold">
        <span className="font-display text-2xl text-navy">My commitments</span>
        <span className="mt-1 block text-ink-soft">Only you can see these.</span>
      </Link>
      {kids.length > 0 && (
        <Link href="/me/kids" className="card block hover:ring-2 hover:ring-gold">
          <span className="font-display text-2xl text-navy">The children</span>
          <span className="mt-1 block text-ink-soft">{kids.map((k) => k.firstName).join(", ")}. Open this one together.</span>
        </Link>
      )}
      {separate.length > 0 && (
        <section>
          <h2 className="font-semibold text-navy">Also in the {me.family.name} family</h2>
          <ul className="mt-2 space-y-1 text-ink-soft">
            {separate.map((p) => (
              <li key={p.id}>
                {p.firstName}: {p.joinedAt ? "has joined, with a private page" : "invited, hasn’t chosen yet"}
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="flex flex-wrap items-center gap-5 border-t border-parchment pt-6">
        <form action={signOutAction}><button className="btn-quiet">Sign out</button></form>
        <form action={deleteMeAction}>
          <ConfirmSubmit
            className="link text-sm"
            message="Delete your information for good? If you're the only adult in the family, this removes the younger children too."
          >
            Delete my information
          </ConfirmSubmit>
        </form>
      </div>
      </div>
    </>
  );
}
