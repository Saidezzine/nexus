import test from "node:test";
import assert from "node:assert/strict";
import { findRoute } from "./pathfinding.js";
import { alternativeRoutes, describeRoute, pointAlongRoute, routeNotes } from "./routeOptimizer.js";
import { linzHbf as g } from "../../data/mockStations.js";

test("alternatives: fastest and step-free differ, passenger preference comes first", () => {
  const normal = alternativeRoutes(g, "entrance", "platform_4", {});
  assert.deepEqual(normal.map((a) => a.id), ["fastest", "step-free"]);
  const stepFree = alternativeRoutes(g, "entrance", "platform_4", { stepFree: true });
  assert.equal(stepFree[0].id, "step-free");
});

test("alternatives merge when both are the same path", () => {
  const alts = alternativeRoutes(g, "entrance", "cafe", {});
  assert.equal(alts.length, 1);
  assert.match(alts[0].label, /step-free/i);
});

test("no alternatives when the destination is unreachable", () => {
  assert.equal(alternativeRoutes(g, "entrance", "lift_bottom", { elevatorAvailable: false }).length, 0);
});

test("turn-by-turn merges walking and names the transition", () => {
  const steps = describeRoute(findRoute(g, "entrance", "platform_4"), g);
  assert.deepEqual(steps.map((s) => s.kind), ["walk", "escalator", "walk"]);
  assert.equal(steps[0].text, "Walk 180 m to Escalator");
  assert.equal(steps[1].text, "Take the escalator up");
  assert.equal(steps[2].text, "Walk 75 m to Platform 4");
});

test("point along route runs from start to destination", () => {
  const r = findRoute(g, "entrance", "platform_4");
  const start = pointAlongRoute(r, g, 0);
  const end = pointAlongRoute(r, g, 1);
  assert.deepEqual(start, { x: g.nodes.entrance.x, y: g.nodes.entrance.y });
  assert.deepEqual(end, { x: g.nodes.platform_4.x, y: g.nodes.platform_4.y });
});

test("route notes explain the ramp fallback", () => {
  const c = { stepFree: true, elevatorAvailable: false };
  const notes = routeNotes(findRoute(g, "entrance", "platform_4", c), c);
  assert.ok(notes.some((n) => /ramp/i.test(n)));
});
