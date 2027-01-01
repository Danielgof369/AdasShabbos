import { PageTop } from "@/components/art";
import SigninForm from "./SigninForm";

export const metadata = { title: "Sign in" };

export default async function Signin({ searchParams }: { searchParams: Promise<{ bad?: string }> }) {
  const { bad } = await searchParams;
  return (
    <>
      <PageTop title="Sign in">Enter your email and we’ll send you the link to your page.</PageTop>
      <div className="mx-auto max-w-2xl px-4 pb-16 pt-4">
      {bad && <p className="error mb-5">That link doesn’t work. Ask for a new one here.</p>}
      <SigninForm />
      </div>
    </>
  );
}
