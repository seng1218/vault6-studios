import test from "node:test";
import assert from "node:assert/strict";
import { awayText, checkHours, clock, openNow, readHours, storeSchema, USUAL_HOURS } from "../src/lib/store.ts";

/** A moment on a clock in Malaysia */
const at = (day, time) => new Date(`${day}T${time}:00+08:00`);
const says = (day, time, hours = USUAL_HOURS) => openNow(hours, at(day, time)).text;

// 29 December 2026 is a Tuesday, 1 January 2027 a Friday
test("the shop says if it is open, by Malaysian time", () => {
  assert.equal(says("2026-12-29", "09:59"), "Opens today at 10 am");
  assert.equal(says("2026-12-29", "10:00"), "Open now, until 4 pm");
  assert.equal(says("2026-12-29", "15:59"), "Open now, until 4 pm");
  assert.equal(says("2026-12-29", "16:00"), "Closed now. Opens tomorrow at 10 am");
  assert.equal(says("2027-01-02", "21:59"), "Open now, until 10 pm");
  assert.equal(says("2027-01-03", "00:30"), "Opens today at 10 am");
  assert.equal(openNow(USUAL_HOURS, at("2026-12-29", "12:00")).open, true);
  assert.equal(openNow(USUAL_HOURS, at("2026-12-29", "17:00")).open, false);
});

test("closed days and holidays are skipped", () => {
  const weekends = { ...USUAL_HOURS, weekday: null };
  assert.equal(says("2026-12-29", "12:00", weekends), "Closed now. Opens Saturday at 10 am");
  const away = { ...USUAL_HOURS, away: { from: "2027-02-06", to: "2027-02-14" } };
  assert.equal(says("2027-02-05", "17:00", away), "Closed now. Opens 15 February at 10 am");
  assert.equal(says("2027-02-14", "12:00", away), "Closed now. Opens tomorrow at 10 am");
  assert.equal(says("2027-02-15", "12:00", away), "Open now, until 4 pm");
  assert.equal(awayText(away, at("2027-02-14", "23:59")), "Closed from 6 February 2027 to 14 February 2027.");
  assert.equal(awayText(away, at("2027-02-15", "00:00")), null);
  assert.equal(awayText({ ...away, away: { from: "2027-02-06", to: "2027-02-06" } }, at("2027-01-01", "12:00")), "Closed on 6 February 2027.");
  assert.equal(says("2026-12-29", "12:00", { weekday: null, weekend: null, away: null }), "Closed for now");
});

test("hours that make no sense are not saved", () => {
  assert.deepEqual(checkHours(USUAL_HOURS), USUAL_HOURS);
  for (const bad of [null, {}, { ...USUAL_HOURS, weekday: { open: "16:00", close: "10:00" } }, { ...USUAL_HOURS, weekend: { open: "", close: "22:00" } }, { ...USUAL_HOURS, weekend: { open: "9am", close: "22:00" } },
    { ...USUAL_HOURS, away: { from: "2027-02-06", to: "" } }, { ...USUAL_HOURS, away: { from: "2027-02-08", to: "2027-02-06" } }, { ...USUAL_HOURS, away: { from: "2027-02-31", to: "2027-03-02" } }]) {
    assert.equal(typeof checkHours(bad), "string", JSON.stringify(bad));
  }
  assert.deepEqual(readHours(undefined), USUAL_HOURS);
  assert.deepEqual(readHours("{broken"), USUAL_HOURS);
  assert.equal(readHours(JSON.stringify({ ...USUAL_HOURS, weekday: null })).weekday, null);
});

test("times read as people say them, and maps get the same hours", () => {
  assert.deepEqual(["00:15", "10:00", "12:00", "16:30"].map(clock), ["12:15 am", "10 am", "12 pm", "4:30 pm"]);
  const days = storeSchema("https://shop.example", USUAL_HOURS).openingHoursSpecification;
  assert.deepEqual(days.map((d) => [d.dayOfWeek.length, d.opens, d.closes]), [[5, "10:00", "16:00"], [2, "10:00", "22:00"]]);
  assert.equal(storeSchema("https://shop.example", { ...USUAL_HOURS, weekday: null }).openingHoursSpecification.length, 1);
});
