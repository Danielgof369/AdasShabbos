import { campaignOver } from "@/lib/campaign";
import { liveOptions } from "@/lib/options";
import SignupForm from "./SignupForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign up" };

export default async function SignupPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display text-4xl text-navy">Sign up</h1>
      {campaignOver() ? (
        <p className="mt-3">Shovavim is over for this year, so signups are closed.</p>
      ) : (
        <>
          <p className="mb-8 mt-2 text-ink-soft">One thing you’ll really keep is better than five you won’t.</p>
          <SignupForm options={await liveOptions()} />
        </>
      )}
    </div>
  );
}
