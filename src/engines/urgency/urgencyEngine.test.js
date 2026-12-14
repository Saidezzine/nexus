import test from "node:test";
import assert from "node:assert/strict";
import { calculateBuffer, calculateActivityBuffer } from "./bufferCalculator.js";
import { evaluateJourney, URGENCY } from "./urgencyEngine.js";
import { evaluateActivity } from "../recommendation/recommendationEngine.js";

test("buffer: example from the concept (12 min, 4 walk, 2 safety)", () => {
  assert.equal(calculateBuffer({ timeToDeparture: 12, walkingTime: 4 }), 6);
});

test("urgency modes", () => {
  assert.equal(evaluateJourney({ timeToDeparture: 12, walkingTime: 4 }).urgency, URGENCY.CALM);
  assert.equal(evaluateJourney({ timeToDeparture: 8, walkingTime: 4 }).urgency, URGENCY.TIGHT);
  assert.equal(evaluateJourney({ timeToDeparture: 6, walkingTime: 4 }).urgency, URGENCY.CRITICAL);
  assert.equal(evaluateJourney({ timeToDeparture: 2, walkingTime: 4 }).urgency, URGENCY.CRITICAL);
});

test("activity buffer formula", () => {
  assert.equal(
    calculateActivityBuffer({ timeToDeparture: 12, walkingTime: 4, walkToActivity: 1, queue: 2, walkBack: 1, safetyBuffer: 2 }),
    2
  );
});

test("activity fits / does not fit", () => {
  const cafe = { name: "Café", type: "coffee", walkTo: 1, queue: 2, walkBack: 1 };
  assert.equal(evaluateActivity({ timeToDeparture: 12, walkingTime: 4 }, cafe).fits, true);
  assert.equal(evaluateActivity({ timeToDeparture: 8, walkingTime: 4 }, cafe).fits, false);
});
