import test from "node:test";
import assert from "node:assert/strict";
import { audienceFits, currentWeek, openWeeks, WEEKS } from "../lib/campaign";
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
