import test from "node:test";
import assert from "node:assert/strict";
import { findRoute } from "./pathfinding.js";
import { nearestFacility } from "./routeOptimizer.js";
import { linzHbf as g } from "../../data/mockStations.js";

const close = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} not within ${eps} of ${b}`);

test("default route to platform 4 takes the escalator, 280 m", () => {
  const r = findRoute(g, "entrance", "platform_4");
  assert.equal(r.found, true);
  assert.deepEqual(r.nodeIds, ["entrance", "hall", "junction", "esc_bottom", "esc_top", "landing", "platform_4"]);
  assert.equal(r.distanceM, 280);
  close(r.minutes, 280 / 72);
  assert.equal(r.stepFree, false);
});

test("step-free route uses the elevator and includes its wait", () => {
  const r = findRoute(g, "entrance", "platform_4", { stepFree: true });
  assert.equal(r.stepFree, true);
  assert.ok(r.kinds.includes("elevator"));
  assert.ok(!r.kinds.includes("stairs") && !r.kinds.includes("escalator"));
  assert.equal(r.distanceM, 275);
  close(r.minutes, 275 / 72 + 1);
});

test("elevator out of service: step-free falls back to the longer ramp", () => {
  const r = findRoute(g, "entrance", "platform_4", { stepFree: true, elevatorAvailable: false });
  assert.ok(r.kinds.includes("ramp"));
  assert.equal(r.distanceM, 420);
  close(r.minutes, 420 / 72);
});

test("no step-free path when elevator and ramp are both unavailable", () => {
  const r = findRoute(g, "entrance", "platform_4", { stepFree: true, elevatorAvailable: false, blockedEdges: ["e16"] });
  assert.equal(r.found, false);
  assert.equal(r.minutes, Infinity);
});

test("a closed escalator reroutes via the stairs, which cost extra time", () => {
  const r = findRoute(g, "entrance", "platform_4", { blockedEdges: ["e7"] });
  assert.ok(r.kinds.includes("stairs"));
  close(r.transitionExtra, (20 / 72) * 0.4);
});

test("congestion and walking speed scale the time", () => {
  const base = findRoute(g, "entrance", "platform_4").minutes;
  close(findRoute(g, "entrance", "platform_4", { congestion: 1 }).minutes, base * 1.5);
  close(findRoute(g, "entrance", "platform_4", { speedFactor: 0.5 }).minutes, base * 2);
});

test("platform 9 is a longer walk than platform 4", () => {
  const r = findRoute(g, "entrance", "platform_9");
  assert.equal(r.distanceM, 520);
});

test("unknown nodes are not found", () => {
  assert.equal(findRoute(g, "entrance", "nowhere").found, false);
});

test("nearest elevator, and none when it is out of service", () => {
  const near = nearestFacility(g, "entrance", "elevator");
  assert.equal(near.to, "lift_bottom");
  assert.equal(near.distanceM, 190);
  assert.equal(nearestFacility(g, "entrance", "elevator", { elevatorAvailable: false }), null);
});
