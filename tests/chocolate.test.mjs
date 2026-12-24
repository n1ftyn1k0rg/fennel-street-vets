import assert from "node:assert/strict";
import test from "node:test";
import { checkChocolate } from "../js/chocolate.js";
import { clinicInfo } from "../js/clinic.js";

const check = (over = {}) => checkChocolate({ type: "milk", grams: 100, dogKg: 10, ...over });

test("works out the dose by hand-checked arithmetic", () => {
  assert.equal(check().doseMgPerKg, 23); // 100 g x 2.3 / 10 kg
  assert.equal(check({ type: "dark" }).doseMgPerKg, 56); // 100 x 5.6 / 10
  assert.equal(check({ type: "baking", grams: 30 }).doseMgPerKg, 46.5); // 30 x 15.5 / 10
  assert.equal(check({ type: "cocoa_powder", grams: 10 }).doseMgPerKg, 28.5);
  assert.equal(check({ type: "white" }).doseMgPerKg, 0.4);
});

test("a cocoa percentage raises the dose, and never lowers it", () => {
  assert.equal(check({ type: "dark", cocoaPercent: 70 }).doseMgPerKg, 108.5); // 100 x 15.5 x 0.7 / 10
  assert.equal(check({ type: "dark", cocoaPercent: 10 }).doseMgPerKg, 56);
  // White bars count cocoa butter, which holds almost none of the toxin.
  assert.equal(check({ type: "white", cocoaPercent: 30 }).doseMgPerKg, 0.4);
});

test("each side of each published threshold", () => {
  // cocoa powder in a 28.5 kg dog: 1 g is exactly 1 mg/kg
  const level = (dose) => check({ type: "cocoa_powder", dogKg: 28.5, grams: dose }).level;
  assert.equal(level(19.9), "below_usual_signs");
  assert.equal(level(20), "mild_signs");
  assert.equal(level(39.9), "mild_signs");
  assert.equal(level(40), "heart");
  assert.equal(level(59.9), "heart");
  assert.equal(level(60), "seizures");
});

test("a dose that only rounds up to a threshold stays below it", () => {
  const near = check({ type: "cocoa_powder", dogKg: 28.5, grams: 19.96 });
  assert.equal(near.level, "below_usual_signs");
  assert.equal(near.doseMgPerKg, 19.9); // shown rounded down, so text and level agree
});

test("dark chocolate without a percentage says the figure may be too low", () => {
  assert.match(check({ type: "dark" }).caution, /percentage/);
  assert.equal(check({ type: "dark", cocoaPercent: 70 }).caution, null);
});

test("every answer carries a phone line, the source and a limit on what it is", () => {
  for (const grams of [1, 100, 900]) {
    const answer = check({ grams });
    assert.match(answer.advice, /call|ring/i);
    assert.match(answer.source.url, /^https:\/\/www\.merckvetmanual\.com\//);
    assert.match(answer.realEmergencyLine, /\(888\) 426-4435/);
  }
});

test("refuses bad input without guessing", () => {
  for (const bad of [
    { type: "carob" }, { grams: 0 }, { grams: -5 }, { grams: 5001 }, { grams: NaN }, { grams: "100" },
    { dogKg: 0.4 }, { dogKg: 121 }, { dogKg: undefined }, { type: "dark", cocoaPercent: 0 }, { type: "dark", cocoaPercent: 101 },
  ]) {
    const answer = check(bad);
    assert.equal(answer.ok, false, JSON.stringify(bad));
    assert.ok(answer.reason.length > 10);
    assert.equal(answer.doseMgPerKg, undefined);
  }
});

test("opening hours follow the clock", () => {
  assert.equal(clinicInfo(new Date(2027, 0, 6, 10, 0)).openNow, true); // Wednesday
  assert.equal(clinicInfo(new Date(2027, 0, 6, 18, 30)).openNow, false);
  assert.equal(clinicInfo(new Date(2027, 0, 9, 11, 59)).openNow, true); // Saturday
  assert.equal(clinicInfo(new Date(2027, 0, 9, 12, 0)).openNow, false);
  assert.equal(clinicInfo(new Date(2027, 0, 10, 10, 0)).openNow, false); // Sunday
});
