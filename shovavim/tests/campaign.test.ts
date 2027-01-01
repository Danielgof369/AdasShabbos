import test from "node:test";
import assert from "node:assert/strict";
import { audienceFits, currentWeek, daysKept, isShabbos, openWeeks, toRemind, weekBlocks, WEEKS } from "../lib/campaign";
import { splitLink } from "../lib/link";
import { cleanEmail, cleanName } from "../lib/validate";

const at = (s: string) => new Date(`${s}-08:00`);

test("weeks turn over on Motzei Shabbos, not before", () => {
  assert.equal(WEEKS.length, 8);
  assert.equal(currentWeek(at("2026-12-28T12:00:00")), 1);
  assert.equal(currentWeek(at("2027-01-02T18:59:00")), 1);
  assert.equal(currentWeek(at("2027-01-02T19:00:00")), 2);
  assert.equal(currentWeek(at("2027-02-06T19:00:00")), 7);
  assert.equal(currentWeek(at("2027-02-20T19:00:00")), 9);
  assert.equal(WEEKS[7].name, "Tetzaveh");
});

test("check-ins never open during Shabbos and close on time", () => {
  assert.deepEqual(openWeeks(at("2027-01-02T12:00:00")), []);
  assert.deepEqual(openWeeks(at("2027-01-02T19:00:00")), [1]);
  assert.deepEqual(openWeeks(at("2027-01-09T20:00:00")), [1, 2]);
  assert.deepEqual(openWeeks(at("2027-01-12T09:00:00")), [2]);
  assert.deepEqual(openWeeks(at("2027-03-05T09:00:00")), [8]);
  assert.deepEqual(openWeeks(at("2027-03-08T09:00:00")), []);
});

test("days open one at a time, never on Shabbos, and only from the day someone joined", () => {
  const c = { startWeek: 1, createdAt: at("2026-12-29T10:00:00"), checkins: [] };
  const open = (s: string) => weekBlocks(c, at(s)).map((b) => [b.week, b.days.filter((d) => d.open).map((d) => d.name).join()]);
  assert.deepEqual(open("2026-12-30T23:30:00"), [[1, "Tuesday,Wednesday"]]);
  assert.deepEqual(open("2027-01-01T16:30:00"), []);
  assert.deepEqual(open("2027-01-02T18:59:00"), []);
  assert.deepEqual(open("2027-01-02T19:00:00"), [[1, "Tuesday,Wednesday,Thursday,Friday,Shabbos"]]);
  assert.equal(open("2027-01-03T08:00:00").length, 2);
  assert.deepEqual(open("2027-01-11T08:00:00").map((b) => b[0]), [2 + 1, 2]);
  assert.equal(weekBlocks(c, at("2027-01-03T08:00:00"))[0].days[0].day, "2027-01-03");
  assert.equal(isShabbos(at("2027-01-01T16:29:00")), false);
});

test("a week with nothing marked is not a week of zero", () => {
  assert.equal(daysKept([], 1), undefined);
  assert.equal(daysKept([{ week: 1, kept: false }], 1), 0);
  assert.equal(daysKept([{ week: 1, kept: true }, { week: 2, kept: true }], 1), 1);
});

test("children never match adult items", () => {
  assert.equal(audienceFits("adult", true), false);
  assert.equal(audienceFits("both", true), true);
  assert.equal(audienceFits("child", false), false);
});

test("names can't carry links into emails", () => {
  assert.equal(cleanName("Visit https://evil.com\nnow"), "Visit httpsevilcomnow");
  assert.equal(cleanName("משה O’Brien-Levy"), "משה O’Brien-Levy");
  assert.equal(cleanEmail("a@b.com, c@d.com"), null);
  assert.equal(cleanEmail(" A@B.com "), "a@b.com");
});

test("only a listed reminder choice is accepted", () => {
  assert.equal(toRemind("daily"), "daily");
  assert.equal(toRemind("hourly"), null);
  assert.equal(toRemind(undefined), null);
});

test("a link in a description becomes a button, and only https counts", () => {
  assert.deepEqual(splitLink("Sign up here: https://www.vayimaen.org/signup"), {
    text: "Sign up here:",
    url: "https://www.vayimaen.org/signup",
    host: "vayimaen.org",
  });
  assert.deepEqual(splitLink("No link here"), { text: "No link here" });
  assert.equal(splitLink("javascript:alert(1) http://a.com").url, undefined);
});
