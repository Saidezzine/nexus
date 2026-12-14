import test from "node:test";
import assert from "node:assert/strict";
import { estimateWalkingTime } from "./walkingTime.js";
import { safetyAllowanceFor } from "./urgencyEngine.js";

const close = (a, b, eps = 0.01) => assert.ok(Math.abs(a - b) < eps, `${a} not within ${eps} of ${b}`);

test("normal pace, empty station: 72 m takes 1 min", () => {
  close(estimateWalkingTime({ distanceM: 72 }).minutes, 1);
});

test("slower walkers take proportionally longer", () => {
  const normal = estimateWalkingTime({ distanceM: 280 }).minutes;
  const slow = estimateWalkingTime({ distanceM: 280, speedFactor: 0.5 }).minutes;
  close(slow, normal * 2);
});

test("full congestion adds 50%", () => {
  const empty = estimateWalkingTime({ distanceM: 280 }).minutes;
  const packed = estimateWalkingTime({ distanceM: 280, congestion: 1 }).minutes;
  close(packed, empty * 1.5);
});

test("step-free: elevator wait vs. out-of-service detour", () => {
  const ok = estimateWalkingTime({ distanceM: 280, stepFree: true, elevatorAvailable: true });
  const out = estimateWalkingTime({ distanceM: 280, stepFree: true, elevatorAvailable: false });
  close(ok.accessibilityExtra, 1);
  close(out.accessibilityExtra, 3);
  assert.ok(out.notes.some((n) => /out of service/i.test(n)));
});

test("safety allowance grows with crowds and step-free routing", () => {
  assert.equal(safetyAllowanceFor({}), 2);
  assert.equal(safetyAllowanceFor({ congestion: 0.8 }), 3);
  assert.equal(safetyAllowanceFor({ congestion: 0.8, stepFree: true }), 4);
});
