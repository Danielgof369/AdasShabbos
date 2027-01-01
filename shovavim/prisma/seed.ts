import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

type Seed = {
  id: string;
  pillar: "yisrael" | "bayis" | "machshava";
  title: string;
  detail: string;
  audience: "adult" | "child" | "both";
  notePrompt?: string;
  ideas?: string[];
  childIdeas?: string[];
  active?: boolean;
};

// Rabbi Revah's list, live from day one.
const approved: Seed[] = [
  { id: "r01", pillar: "machshava", audience: "both", title: "Start the day with gratitude", detail: "Say Modeh Ani slowly and thoughtfully, with an awareness of the gratitude being expressed." },
  { id: "r02", pillar: "machshava", audience: "both", title: "End the day with forgiveness", detail: "Make a point of saying the paragraph in Krias Shema Al Hamitah about forgiving anyone who may have wronged you." },
  { id: "r03", pillar: "bayis", audience: "adult", title: "Strengthen your knowledge of Taharas Hamishpacha", detail: "Commit to reviewing or learning a specific area of Hilchos Taharas Hamishpacha.", ideas: ["Relearn one area I haven’t reviewed since our wedding", "Learn from a sefer for ten minutes, twice a week", "Listen to one shiur a week", "Ask the Rav a question I’ve been putting off"] },
  { id: "r04", pillar: "yisrael", audience: "adult", title: "Create a new digital boundary", detail: "Take one practical step toward healthier technology use, such as blocking a website, installing a filter, setting screen-free hours, or establishing designated times when your phone is put away.", ideas: ["Install a filter", "No phone for the first 30 minutes of the day", "Phone away from dinner until the kids are asleep", "Delete one app that pulls me in", "No screens after 10:30 at night"] },
  { id: "r05", pillar: "yisrael", audience: "both", title: "Commit to consistent learning", detail: "Choose a sefer, a mussar topic, or an area of Torah learning, and study it consistently throughout Shovavim.", notePrompt: "What will you learn?", ideas: ["Mesillas Yesharim, ten minutes a day", "Two halachos of shemiras halashon a day", "One mishnah a day", "Shnayim mikra v’echad targum, a little each day"], childIdeas: ["One mishnah a day", "Five minutes of Chumash a day", "One halacha a day"] },
  { id: "r06", pillar: "bayis", audience: "adult", title: "Invest in your marriage", detail: "Make a conscious effort to do or say one thoughtful, kind, or encouraging thing for your spouse every day.", ideas: ["One sincere thank-you every day", "A kind message in the middle of the day", "Give one specific compliment", "Do one of their usual jobs without mentioning it", "Ten minutes to talk, just the two of us"] },
  { id: "r07", pillar: "bayis", audience: "adult", title: "Be more present with your family", detail: "Set aside dedicated, distraction-free time each day to connect with your spouse or children.", notePrompt: "When will you do it?", ideas: ["Twenty minutes with the kids, phone in another room", "An unhurried bedtime", "A short walk together", "One-on-one time with a different child each day"] },
  { id: "r08", pillar: "yisrael", audience: "both", title: "Elevate your speech", detail: "Stop using certain words, expressions, or language that you would be uncomfortable saying in front of your Rebbe.", ideas: ["Cut out one word that doesn’t belong in my mouth", "No put-downs, even as a joke", "No lashon hara at the table", "No raising my voice at home"], childIdeas: ["No name-calling", "No “shut up” or “stupid”", "No making fun of anyone", "Speak nicely to my brothers and sisters"] },
  { id: "r09", pillar: "yisrael", audience: "both", title: "Say one bracha slowly, with kavana", detail: "Pick a bracha, like Asher Yatzar, and commit to saying it slowly and with kavana.", notePrompt: "Which bracha?", ideas: ["Asher Yatzar", "Shehakol", "The first bracha of bentching", "The first bracha of Shemoneh Esrei"], childIdeas: ["Asher Yatzar", "Shehakol", "Hamotzi", "The first bracha of bentching"] },
  { id: "r10", pillar: "machshava", audience: "adult", title: "Strengthen shemiras einayim", detail: "Identify an area where you can be more careful about what you look at. For example, avoid a place or website that you know will be a challenge.", ideas: ["Avoid a street or place I know is a challenge", "No browsing alone late at night", "Unfollow accounts that don’t belong in my feed", "Stay off one site or app", "Be more selective about what I watch"] },
  { id: "r11", pillar: "bayis", audience: "adult", title: "Learn daily with your spouse or child", detail: "Commit to learning something together every day.", notePrompt: "What will you learn together?", ideas: ["Two halachos at dinner", "Five minutes on the parsha each night", "One mishnah together at bedtime", "A few lines of a mussar sefer"] },
];

// Extra ideas. These stay hidden until switched on in /admin.
const proposed: Seed[] = [
  { id: "p01", pillar: "yisrael", audience: "adult", title: "Keep your phone out of davening", detail: "Leave it in the car, at home, or switched off for the whole tefillah." },
  { id: "p02", pillar: "machshava", audience: "adult", title: "Charge your phone outside the bedroom", detail: "Let the last and first thing you look at each day be something else." },
  { id: "p03", pillar: "machshava", audience: "both", title: "Judge one person favorably each day", detail: "When something bothers you, stop and find a good explanation for it." },
  { id: "p04", pillar: "bayis", audience: "adult", title: "Come home fully", detail: "End the call before you walk in, and greet everyone by name." },
  { id: "p05", pillar: "bayis", audience: "both", title: "A family meal with no phones", detail: "Everyone’s phone goes in another room until the meal is over." },
  { id: "p06", pillar: "bayis", audience: "child", title: "Thank a parent every day", detail: "Find one real thing they did for you, and say thank you for it." },
  { id: "p07", pillar: "bayis", audience: "child", title: "Help before you’re asked", detail: "Do one helpful thing at home each day without anyone telling you.", childIdeas: ["Set or clear the table", "Help a younger brother or sister", "Put away something that isn’t mine"] },
  { id: "p08", pillar: "yisrael", audience: "child", title: "Learn five minutes with a parent", detail: "Parsha, mishnayos, or a story. You pick.", notePrompt: "What will you learn?", childIdeas: ["The parsha", "Mishnayos", "A story about a tzaddik"] },
  { id: "p09", pillar: "machshava", audience: "child", title: "A screen-free hour every day", detail: "Choose an hour and find something better to do with it.", notePrompt: "Which hour?", childIdeas: ["Right after school", "After dinner", "The hour before bed"] },
];

// Last, so the items above keep their order.
const added: Seed[] = [
  { id: "r12", pillar: "machshava", audience: "adult", title: "Watch a short Vayimaen video every day", detail: "Sign up by email or WhatsApp for their daily video on shemiras einayim, then watch it each day. https://www.vayimaen.org/signup", notePrompt: "When will you watch it?", ideas: ["Right after Shacharis", "With my morning coffee", "On my lunch break", "Right after dinner"] },
];

async function main() {
  const all = [...approved.map((o) => ({ ...o, active: true })), ...proposed.map((o) => ({ ...o, active: false })), ...added.map((o) => ({ ...o, active: true }))];
  // skipDuplicates: re-running never overwrites edits made in /admin.
  const { count } = await prisma.option.createMany({
    data: all.map((o, i) => ({ ...o, sortOrder: i + 1 })),
    skipDuplicates: true,
  });
  console.log(`Added ${count} options`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
