import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageTop } from "@/components/art";
import { unsubscribeAction } from "@/app/actions";

export const metadata = { title: "Emails" };

export default async function Unsubscribe({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const p = await prisma.person.findUnique({ where: { token }, select: { remind: true } });
  return (
    <>
      <PageTop title="Emails" />
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-4">
      {!p ? (
        <p className="mt-3">This link doesn’t match anyone, so there’s nothing to stop.</p>
      ) : p.remind && p.remind !== "none" ? (
        <form action={unsubscribeAction} className="mt-3 space-y-5">
          <p>You can still check in on the site without reminders.</p>
          <input type="hidden" name="token" value={token} />
          <div className="flex flex-wrap items-center gap-5">
            <button className="btn">Stop all reminders</button>
            <Link href={`/p/${token}`} prefetch={false} className="link">Change how often</Link>
          </div>
        </form>
      ) : (
        <p className="mt-3">
          You won’t get any reminders. <Link href={`/p/${token}`} prefetch={false} className="link">Open your page</Link> to turn them back on.
        </p>
      )}
      </div>
    </>
  );
}
