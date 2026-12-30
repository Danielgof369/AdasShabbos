import { prisma } from "@/lib/db";
import { PageTop } from "@/components/art";
import { unsubscribeAction } from "@/app/actions";

export const metadata = { title: "Emails" };

export default async function Unsubscribe({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const p = await prisma.person.findUnique({ where: { token }, select: { emailOptIn: true } });
  return (
    <>
      <PageTop title="Emails" />
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-4">
      {!p ? (
        <p className="mt-3">This link doesn’t match anyone, so there’s nothing to stop.</p>
      ) : (
        <form action={unsubscribeAction} className="mt-3 space-y-5">
          <p>
            {p.emailOptIn
              ? "Stop the twice-weekly emails? You can still check in on the site."
              : "You won’t get any more weekly emails."}
          </p>
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="on" value={p.emailOptIn ? "0" : "1"} />
          <button className={p.emailOptIn ? "btn" : "btn-quiet"}>{p.emailOptIn ? "Stop the emails" : "Turn them back on"}</button>
        </form>
      )}
      </div>
    </>
  );
}
