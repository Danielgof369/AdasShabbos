# The Shovavim Project (Adas Torah)

Families take on one practical step in kedusha for the weeks of Shovavim.
This is a separate app from the Elul site in the parent folder: its own
database, its own Vercel project, its own domain.

## How it works

- One person signs up and can add the family. Every adult, and any child with
  an email, gets their own private link. Younger children are managed by parents.
- **Daily check-in:** "Did you keep it today?", yes or no. The same question works
  for doing something and for refraining from something. Nothing can be marked from
  Friday 4:30pm until 7pm on Motzei Shabbos (Los Angeles).
- Weeks turn over at 7pm on Motzei Shabbos. A finished week can still be filled in
  for 8 days, or 14 after the last week.
- **Home screen:** `/q/<key>` is a check-in page people can add to their phone. It needs
  no sign-in, so its key can only mark days, and it never shows a name or a commitment.
- Reminders: each person picks daily (evenings, never Friday night), twice a week, once a week
  or none. The check-in page also has a message to paste into a personal AI agent. Nothing is preselected, and someone who hasn't chosen gets none. They never name a commitment.
- `/admin`: edit the list, write the weekly message, see totals, send reminders.
  It shows how many people hold each commitment (nothing exact under five), never who.
  (Whoever has the database password could still look, so keep that to one person.)
- Most items have tap-to-choose examples, separate for adults and children,
  editable in `/admin`. People can also write their own.
- Rabbi Revah's 11 items are live. Nine extra ideas are hidden until switched on.
- A web link in an item’s description is shown as a button (Vayimaen’s daily video uses this).

## Launch

1. Create a **new** Neon database. Paste `deploy/setup.sql` into its SQL editor and run it once.
2. In Vercel, import this repo as a **new project** with Root Directory `shovavim`.
   If the code isn't on the default branch yet, choose its branch under
   Settings > Environments > Production.
3. Add the variables from `.env.example`. Use long random values for
   `ADMIN_PASSWORD` and `CRON_SECRET`. Set `NEXT_PUBLIC_BASE_URL` to the real
   address, then redeploy, and redeploy again whenever it changes.
4. In Resend, verify the sending domain and set `RESEND_API_KEY` and `EMAIL_FROM`.
   Check that your plan's daily limit covers one email per person. Daily reminders make this the usual load.
5. Sign up yourself and confirm that the email arrives.

5787 is a leap year, so the campaign runs eight weeks (Shovavim Tat), Shemos through
Tetzaveh. For another year, set `CAMPAIGN_SHABBOS_DATES` (see `.env.example`).

## Development

    npm install
    npm run db:push && npm run db:seed
    npm run dev
    npm test
