# The Shovavim Project (Adas Torah)

Families take on one practical step in kedusha for the weeks of Shovavim.
This is a separate app from the Elul site in the parent folder: its own
database, its own Vercel project, its own domain.

## How it works

- One person signs up and can add the family. Every adult, and any child with
  an email, gets their own private link. Younger children are managed by parents.
- **Check-in:** "How many days did you keep it?", 0 to 7. The same question works
  for doing something and for refraining from something.
- Weeks turn over at 7pm on Motzei Shabbos (Los Angeles). Check-ins stay open
  8 days, or 14 after the last week.
- Emails: check-in on Sunday, a note on Wednesday. They never name a commitment.
- `/admin`: edit the list, write the weekly message, see totals, send reminders.
  It shows how many people hold each commitment, never who.
  (Whoever has the database password could still look, so keep that to one person.)
- Most items have tap-to-choose examples, separate for adults and children,
  editable in `/admin`. Sensitive items take no free text, only an example.
- Rabbi Revah's 11 items are live. Nine extra ideas are hidden until switched on.

## Launch

1. Create a **new** Neon database. Paste `deploy/setup.sql` into its SQL editor and run it once.
2. In Vercel, import this repo as a **new project** with Root Directory `shovavim`.
   If the code isn't on the default branch yet, choose its branch under
   Settings > Environments > Production.
3. Add the variables from `.env.example`. Use long random values for
   `ADMIN_PASSWORD` and `CRON_SECRET`. Set `NEXT_PUBLIC_BASE_URL` to the real
   address, then redeploy, and redeploy again whenever it changes.
4. In Resend, verify the sending domain and set `RESEND_API_KEY` and `EMAIL_FROM`.
   Check that your plan's daily limit covers one email per person.
5. Sign up yourself and confirm that the email arrives.

5787 is a leap year, so the campaign runs eight weeks (Shovavim Tat), Shemos through
Tetzaveh. For another year, set `CAMPAIGN_SHABBOS_DATES` (see `.env.example`).

## Development

    npm install
    npm run db:push && npm run db:seed
    npm run dev
    npm test
