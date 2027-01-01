import type { Metadata } from "next";
import Link from "next/link";
import { Assistant, Frank_Ruhl_Libre } from "next/font/google";
import { NoNudge } from "@/components/SignupNudge";
import { baseUrl, SITE } from "@/lib/campaign";
import { getMe } from "@/lib/session";
import "./globals.css";

const frank = Frank_Ruhl_Libre({ subsets: ["latin", "hebrew"], variable: "--font-frank" });
const assistant = Assistant({ subsets: ["latin", "hebrew"], variable: "--font-assistant" });

const description = "Eight weeks of Shovavim. One small, practical step in kedusha for everyone in the family.";
export const metadata: Metadata = {
  metadataBase: new URL(baseUrl()),
  title: { default: `${SITE.name} | ${SITE.shul}`, template: `%s | ${SITE.name}` },
  description,
  openGraph: { title: `${SITE.name} at ${SITE.shul}`, description, siteName: SITE.name },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const me = await getMe();
  return (
    <html lang="en" className={`${frank.variable} ${assistant.variable}`}>
      <body className="flex min-h-dvh flex-col antialiased">
        <header className="bg-navy-deep text-cream">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
            <Link href="/" className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-white.png" alt={SITE.shul} width={61} height={32} />
              <span className="font-display text-lg leading-tight">{SITE.name}</span>
            </Link>
            <Link href={me ? "/me" : "/signin"} className="shrink-0 py-2 text-sm text-gold-soft underline underline-offset-4">
              {me ? "My page" : "Sign in"}
            </Link>
          </div>
        </header>
        {me && <NoNudge />}
        <main className="flex-1">{children}</main>
        <footer className="bg-navy-deep px-4 py-10 text-center text-cream/85">
          {SITE.shul}, {SITE.city}
        </footer>
      </body>
    </html>
  );
}
