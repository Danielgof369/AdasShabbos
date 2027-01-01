import { campaignOver } from "@/lib/campaign";
import { liveOptions } from "@/lib/options";
import { PageTop } from "@/components/art";
import SignupForm from "./SignupForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign up" };

export default async function SignupPage() {
  return (
    <>
      <PageTop title="Choose your one thing">One thing you’ll really keep is better than five you won’t.</PageTop>
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-4">
      {campaignOver() ? (
        <p className="mt-3">Shovavim is over for this year, so signups are closed.</p>
      ) : (
        <SignupForm options={await liveOptions()} />
      )}
      </div>
    </>
  );
}
