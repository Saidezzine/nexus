import test from "node:test";
import assert from "node:assert/strict";
import { evaluateSnapshot } from "./decisionEngine.js";
import { scenarios } from "../../data/scenarios.js";
import { mockPlaces } from "../../data/mockPlaces.js";
import { linzHbf } from "../../data/mockStations.js";

const run = (id, overrides = {}) => {
  const s = scenarios.find((x) => x.id === id);
  return evaluateSnapshot({
    timeToDeparture: s.minutesToDeparture + s.delayMinutes,
    graph: linzHbf,
    station: { ...s.station, platformNode: `platform_${s.platform}`, ...overrides.station },
    passenger: { ...s.passenger, ...overrides.passenger },
    places: mockPlaces,
  });
};
const verdictOf = (res, type) => res.recommendations.find((r) => r.place.type === type).verdict;

test("expected urgency for every scenario", () => {
  const expected = {
    standard: "calm",
    relaxed: "calm",
    rush: "tight",
    slow: "tight",
    "stepfree-lift-out": "tight",
    delayed: "calm",
    "last-call": "critical",
  };
  for (const [id, urgency] of Object.entries(expected)) {
    assert.equal(run(id).status.urgency, urgency, id);
  }
});

test("a slower walking speed is what turns the slow scenario tight", () => {
  assert.equal(run("slow", { passenger: { walkingSpeed: 1 } }).status.urgency, "calm");
});

test("walking time now comes from the route", () => {
  const r = run("standard");
  assert.equal(r.walk.distanceM, 280);
  assert.ok(Math.abs(r.walk.minutes - (280 / 72) * 1.05) < 0.01);
});

test("elevator out: the step-free passenger takes the longer ramp", () => {
  const r = run("stepfree-lift-out");
  assert.equal(r.walk.distanceM, 420);
  assert.ok(r.walk.notes.some((n) => /ramp/i.test(n)));
  assert.equal(r.nearestElevator, null);
});

test("a platform change recalculates the route and turns calm into tight", () => {
  const r = run("standard", { station: { platformNode: "platform_9" } });
  assert.equal(r.walk.distanceM, 520);
  assert.equal(r.status.urgency, "tight");
});

test("no usable route: critical with a staff-help message, not a crash", () => {
  const r = run("stepfree-lift-out", { station: { blockedEdges: ["e16"] } });
  assert.equal(r.status.unreachable, true);
  assert.equal(r.status.urgency, "critical");
  assert.equal(r.route.found, false);
  assert.match(r.status.guidance, /staff/i);
});

test("standard evening: a quick coffee fits, as in the concept", () => {
  const cafe = run("standard").recommendations.find((r) => r.place.type === "coffee");
  assert.equal(cafe.verdict, "quick");
  assert.equal(cafe.fits, true);
});

test("early arrival: coffee is comfortably fine", () => {
  assert.equal(verdictOf(run("relaxed"), "coffee"), "go");
});

test("rush hour and last call: nothing fits", () => {
  for (const id of ["rush", "last-call"]) {
    assert.ok(run(id).recommendations.every((r) => !r.fits), id);
  }
});

test("delay is accounted for: delayed scenario has room again", () => {
  assert.equal(run("delayed").status.urgency, "calm");
});

test("every recommendation carries an explanation and none pressures a purchase", () => {
  for (const s of scenarios) {
    for (const r of run(s.id).recommendations) {
      assert.ok(r.reason.length > 20);
      assert.ok(!/buy|hurry up|limited offer/i.test(r.reason));
    }
  }
});
