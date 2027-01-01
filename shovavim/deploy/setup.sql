-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Family" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Family_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Person" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "quickKey" TEXT,
    "familyId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "isChild" BOOLEAN NOT NULL DEFAULT false,
    "email" TEXT,
    "remind" TEXT,
    "joinedAt" TIMESTAMP(3),
    "lastLinkAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Person_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Option" (
    "id" TEXT NOT NULL,
    "pillar" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "detail" TEXT NOT NULL DEFAULT '',
    "notePrompt" TEXT,
    "ideas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "childIdeas" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "audience" TEXT NOT NULL DEFAULT 'adult',
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Option_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Commitment" (
    "id" TEXT NOT NULL,
    "personId" TEXT NOT NULL,
    "optionId" TEXT,
    "customTitle" TEXT,
    "note" TEXT,
    "startWeek" INTEGER NOT NULL,
    "droppedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Commitment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Checkin" (
    "commitmentId" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "week" INTEGER NOT NULL,
    "kept" BOOLEAN NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Checkin_pkey" PRIMARY KEY ("commitmentId","day")
);

-- CreateTable
CREATE TABLE "WeekNote" (
    "week" INTEGER NOT NULL,
    "text" TEXT NOT NULL,

    CONSTRAINT "WeekNote_pkey" PRIMARY KEY ("week")
);

-- CreateTable
CREATE TABLE "SendLog" (
    "personId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "week" INTEGER NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SendLog_pkey" PRIMARY KEY ("personId","kind","week")
);

-- CreateIndex
CREATE UNIQUE INDEX "Person_token_key" ON "Person"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Person_quickKey_key" ON "Person"("quickKey");

-- CreateIndex
CREATE UNIQUE INDEX "Person_email_key" ON "Person"("email");

-- CreateIndex
CREATE INDEX "Person_familyId_idx" ON "Person"("familyId");

-- CreateIndex
CREATE INDEX "Commitment_personId_idx" ON "Commitment"("personId");

-- AddForeignKey
ALTER TABLE "Person" ADD CONSTRAINT "Person_familyId_fkey" FOREIGN KEY ("familyId") REFERENCES "Family"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Commitment" ADD CONSTRAINT "Commitment_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Commitment" ADD CONSTRAINT "Commitment_optionId_fkey" FOREIGN KEY ("optionId") REFERENCES "Option"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Checkin" ADD CONSTRAINT "Checkin_commitmentId_fkey" FOREIGN KEY ("commitmentId") REFERENCES "Commitment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SendLog" ADD CONSTRAINT "SendLog_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Commitment list
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r01', 'machshava', 'Start the day with gratitude', 'Say Modeh Ani slowly and thoughtfully, with an awareness of the gratitude being expressed.', NULL, '{}', '{}', 'both', 1, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r02', 'machshava', 'End the day with forgiveness', 'Make a point of saying the paragraph in Krias Shema Al Hamitah about forgiving anyone who may have wronged you.', NULL, '{}', '{}', 'both', 2, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r03', 'bayis', 'Strengthen your knowledge of Taharas Hamishpacha', 'Commit to reviewing or learning a specific area of Hilchos Taharas Hamishpacha.', NULL, '{"Relearn one area I haven’t reviewed since our wedding","Learn from a sefer for ten minutes, twice a week","Listen to one shiur a week","Ask the Rav a question I’ve been putting off"}', '{}', 'adult', 3, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r04', 'yisrael', 'Create a new digital boundary', 'Take one practical step toward healthier technology use, such as blocking a website, installing a filter, setting screen-free hours, or establishing designated times when your phone is put away.', NULL, '{"Install a filter","No phone for the first 30 minutes of the day","Phone away from dinner until the kids are asleep","Delete one app that pulls me in","No screens after 10:30 at night"}', '{}', 'adult', 4, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r05', 'yisrael', 'Commit to consistent learning', 'Choose a sefer, a mussar topic, or an area of Torah learning, and study it consistently throughout Shovavim.', 'What will you learn?', '{"Mesillas Yesharim, ten minutes a day","Two halachos of shemiras halashon a day","One mishnah a day","Shnayim mikra v’echad targum, a little each day"}', '{"One mishnah a day","Five minutes of Chumash a day","One halacha a day"}', 'both', 5, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r06', 'bayis', 'Invest in your marriage', 'Make a conscious effort to do or say one thoughtful, kind, or encouraging thing for your spouse every day.', NULL, '{"One sincere thank-you every day","A kind message in the middle of the day","Give one specific compliment","Do one of their usual jobs without mentioning it","Ten minutes to talk, just the two of us"}', '{}', 'adult', 6, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r07', 'bayis', 'Be more present with your family', 'Set aside dedicated, distraction-free time each day to connect with your spouse or children.', 'When will you do it?', '{"Twenty minutes with the kids, phone in another room","An unhurried bedtime","A short walk together","One-on-one time with a different child each day"}', '{}', 'adult', 7, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r08', 'yisrael', 'Elevate your speech', 'Stop using certain words, expressions, or language that you would be uncomfortable saying in front of your Rebbe.', NULL, '{"Cut out one word that doesn’t belong in my mouth","No put-downs, even as a joke","No lashon hara at the table","No raising my voice at home"}', '{"No name-calling","No “shut up” or “stupid”","No making fun of anyone","Speak nicely to my brothers and sisters"}', 'both', 8, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r09', 'yisrael', 'Say one bracha slowly, with kavana', 'Pick a bracha, like Asher Yatzar, and commit to saying it slowly and with kavana.', 'Which bracha?', '{"Asher Yatzar",Shehakol,"The first bracha of bentching","The first bracha of Shemoneh Esrei"}', '{"Asher Yatzar",Shehakol,Hamotzi,"The first bracha of bentching"}', 'both', 9, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r10', 'machshava', 'Strengthen shemiras einayim', 'Identify an area where you can be more careful about what you look at. For example, avoid a place or website that you know will be a challenge.', NULL, '{"Avoid a street or place I know is a challenge","No browsing alone late at night","Unfollow accounts that don’t belong in my feed","Stay off one site or app","Be more selective about what I watch"}', '{}', 'adult', 10, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r11', 'bayis', 'Learn daily with your spouse or child', 'Commit to learning something together every day.', 'What will you learn together?', '{"Two halachos at dinner","Five minutes on the parsha each night","One mishnah together at bedtime","A few lines of a mussar sefer"}', '{}', 'adult', 11, true);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('p01', 'yisrael', 'Keep your phone out of davening', 'Leave it in the car, at home, or switched off for the whole tefillah.', NULL, '{}', '{}', 'adult', 12, false);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('p02', 'machshava', 'Charge your phone outside the bedroom', 'Let the last and first thing you look at each day be something else.', NULL, '{}', '{}', 'adult', 13, false);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('p03', 'machshava', 'Judge one person favorably each day', 'When something bothers you, stop and find a good explanation for it.', NULL, '{}', '{}', 'both', 14, false);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('p04', 'bayis', 'Come home fully', 'End the call before you walk in, and greet everyone by name.', NULL, '{}', '{}', 'adult', 15, false);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('p05', 'bayis', 'A family meal with no phones', 'Everyone’s phone goes in another room until the meal is over.', NULL, '{}', '{}', 'both', 16, false);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('p06', 'bayis', 'Thank a parent every day', 'Find one real thing they did for you, and say thank you for it.', NULL, '{}', '{}', 'child', 17, false);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('p07', 'bayis', 'Help before you’re asked', 'Do one helpful thing at home each day without anyone telling you.', NULL, '{}', '{"Set or clear the table","Help a younger brother or sister","Put away something that isn’t mine"}', 'child', 18, false);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('p08', 'yisrael', 'Learn five minutes with a parent', 'Parsha, mishnayos, or a story. You pick.', 'What will you learn?', '{}', '{"The parsha",Mishnayos,"A story about a tzaddik"}', 'child', 19, false);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('p09', 'machshava', 'A screen-free hour every day', 'Choose an hour and find something better to do with it.', 'Which hour?', '{}', '{"Right after school","After dinner","The hour before bed"}', 'child', 20, false);
INSERT INTO public."Option" (id, pillar, title, detail, "notePrompt", ideas, "childIdeas", audience, "sortOrder", active) VALUES ('r12', 'machshava', 'Watch a short Vayimaen video every day', 'Sign up by email or WhatsApp for their daily video on shemiras einayim, then watch it each day. https://www.vayimaen.org/signup', 'When will you watch it?', '{"Right after Shacharis","With my morning coffee","On my lunch break","Right after dinner"}', '{}', 'adult', 21, true);
