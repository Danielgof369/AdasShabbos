import { baseUrl, SITE } from "@/lib/campaign";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Every email is deliberately discreet: a neutral subject, and never the name
 * of a commitment. Someone glancing at a phone learns nothing.
 */
export async function sendEmail(
  person: { email: string | null; token: string },
  subject: string,
  body: string
): Promise<boolean> {
  if (!person.email) return false;
  const text = `${body}\n\n${SITE.shul}, ${SITE.city}\nStop these emails: ${baseUrl()}/unsubscribe/${person.token}`;

  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production" && !process.env.EMAIL_CONSOLE) {
      console.error("[email] RESEND_API_KEY is not set, nothing was sent");
      return false;
    }
    console.log(`[email] to=${person.email} subject=${subject}\n${text}\n`);
    return true;
  }

  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM,
          to: [person.email],
          subject,
          text,
          ...(process.env.EMAIL_REPLY_TO ? { reply_to: process.env.EMAIL_REPLY_TO } : {}),
        }),
      });
      if (res.ok) return true;
      console.error(`[email] Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
      if (res.status !== 429 && res.status < 500) return false;
    } catch (e) {
      console.error("[email] request failed", e);
    }
    await sleep(1200 * (attempt + 1));
  }
  return false;
}

export const personalLink = (token: string) => `${baseUrl()}/p/${token}`;

export function sendWelcome(p: { email: string | null; token: string; firstName: string }) {
  return sendEmail(
    p,
    "Your page is ready",
    `Hi ${p.firstName},\n\nThank you for joining ${SITE.name}. This is your personal link. Please don't forward it, because it opens your page:\n${personalLink(p.token)}\n\nYou can mark each day there, or put a daily check-in on your phone's home screen. We'll write at most twice a week: on Sunday if last week has days to fill in, and a short note midweek.`
  );
}

export function sendInvite(
  p: { email: string | null; token: string; firstName: string },
  from: string
) {
  return sendEmail(
    p,
    `${from} added you to ${SITE.name}`,
    `Hi ${p.firstName},\n\n${from} signed your family up for ${SITE.name}. You have your own page, and what you choose there isn't shown to your family:\n${personalLink(p.token)}\n\nIf it's not for you, ignore this email and we won't write again.`
  );
}

export function sendLink(p: { email: string | null; token: string; firstName: string }) {
  return sendEmail(
    p,
    "Your sign-in link",
    `Hi ${p.firstName},\n\nHere is the link to your page:\n${personalLink(p.token)}\n\nIf you didn't ask for it, you can ignore this email.`
  );
}
