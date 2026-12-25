import test from "node:test";
import assert from "node:assert/strict";
import {
  VIDEO_ASPECT_PRESETS,
  computeZoneAnimation,
  easeOutCubic,
} from "./videoExporter.js";

test("easeOutCubic clamps inputs and eases smoothly from 0 to 1", () => {
  assert.equal(easeOutCubic(-1), 0);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutCubic(2), 1);
  assert.ok(easeOutCubic(0.5) > 0.5 && easeOutCubic(0.5) < 1);
});

test("computeZoneAnimation staggers text zones cleanly", () => {
  const firstStart = computeZoneAnimation(0.1, 0, 4);
  assert.equal(firstStart.opacity, 0);
  assert.ok(firstStart.offsetYRatio > 0);

  const firstMid = computeZoneAnimation(0.6, 0, 4);
  const lastMid = computeZoneAnimation(0.6, 3, 4);
  assert.ok(firstMid.opacity > lastMid.opacity);

  const allDone = computeZoneAnimation(4.0, 3, 4);
  assert.equal(allDone.opacity, 1);
  assert.equal(allDone.offsetYRatio, 0);
});

test("VIDEO_ASPECT_PRESETS defines 3:4 card and 9:16 Reels dimensions", () => {
  assert.deepEqual(VIDEO_ASPECT_PRESETS["3:4"], {
    id: "3:4",
    label: "3:4 Card",
    width: 1080,
    height: 1440,
  });
  assert.deepEqual(VIDEO_ASPECT_PRESETS["9:16"], {
    id: "9:16",
    label: "9:16 Reels",
    width: 1080,
    height: 1920,
  });
});
