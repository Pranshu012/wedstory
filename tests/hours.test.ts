import { test } from "node:test";
import assert from "node:assert/strict";
import { lightAt } from "../lib/hours";
test("Local ceremony time determines the scene even at band edges", () => {
  for (const [time, expected] of Object.entries({
    "00:00": "night",
    "05:59": "night",
    "06:00": "morning",
    "10:59": "morning",
    "11:00": "noon",
    "15:59": "noon",
    "16:00": "gold",
    "18:59": "gold",
    "19:00": "night",
    "23:59": "night",
    "24:00": "neutral",
    "12:65": "neutral",
    "": "neutral",
  }))
    assert.equal(lightAt(time), expected);
});
