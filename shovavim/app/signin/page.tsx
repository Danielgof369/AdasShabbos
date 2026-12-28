import SigninForm from "./SigninForm";

export const metadata = { title: "Sign in" };

export default async function Signin({ searchParams }: { searchParams: Promise<{ bad?: string }> }) {
  const { bad } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <h1 className="font-display text-4xl text-navy">Sign in</h1>
      {bad && <p className="error mt-4">That link doesn’t work. Ask for a new one here.</p>}
      <p className="mb-6 mt-2 text-ink-soft">Enter your email and we’ll send you the link to your page.</p>
      <SigninForm />
    </div>
  );
}
