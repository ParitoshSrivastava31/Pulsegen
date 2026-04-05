import test from "node:test";
import assert from "node:assert/strict";
import { determineSensitivity } from "./sensitivity.js";

test("classifies neutral metadata as safe", () => {
  assert.equal(determineSensitivity({ title: "Quarterly update", description: "Townhall" }), "safe");
});

test("flags risky metadata keywords", () => {
  assert.equal(determineSensitivity({ description: "Contains weapon training footage" }), "flagged");
});
