import test from "node:test";
import assert from "node:assert/strict";
import {
  AMBIENT_EFFECTS,
  VIDEO_ASPECT_PRESETS,
  computeEnvelopeTimeline,
  computeZoneAnimation,
  createAmbientParticles,
  easeInOutCubic,
  easeOutCubic,
} from "./videoExporter.js";

test("easeOutCubic and easeInOutCubic clamp inputs cleanly", () => {
  assert.equal(easeOutCubic(-1), 0);
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutCubic(2), 1);
  assert.ok(easeOutCubic(0.5) > 0.5 && easeOutCubic(0.5) < 1);

  assert.equal(easeInOutCubic(-0.5), 0);
  assert.equal(easeInOutCubic(0), 0);
  assert.equal(easeInOutCubic(0.5), 0.5);
  assert.equal(easeInOutCubic(1), 1);
  assert.equal(easeInOutCubic(1.5), 1);
});

test("computeEnvelopeTimeline sequences seal, flap, slide, and dismissal", () => {
  const sealed = computeEnvelopeTimeline(0.1);
  assert.equal(sealed.sealFade, 1);
  assert.equal(sealed.flapOpen, 0);
  assert.equal(sealed.cardSlide, 0);
  assert.equal(sealed.envDismiss, 0);

  const opening = computeEnvelopeTimeline(1.5);
  assert.ok(opening.sealFade < 1);
  assert.ok(opening.flapOpen > 0 && opening.flapOpen < 1);

  const revealed = computeEnvelopeTimeline(4.0);
  assert.equal(revealed.sealFade, 0);
  assert.equal(revealed.flapOpen, 1);
  assert.equal(revealed.cardSlide, 1);
  assert.equal(revealed.envDismiss, 1);
  assert.equal(revealed.cardExpand, 1);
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

test("createAmbientParticles is deterministic and handles none/sparkle/snow", () => {
  assert.deepEqual(createAmbientParticles(20, "none"), []);
  const s1 = createAmbientParticles(12, "sparkle");
  const s2 = createAmbientParticles(12, "sparkle");
  assert.equal(s1.length, 12);
  assert.deepEqual(s1, s2);

  const snow = createAmbientParticles(16, "snow");
  assert.equal(snow.length, 16);
  assert.ok(snow.every((p) => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1));
  assert.equal(AMBIENT_EFFECTS.length, 3);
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
