import assert from "node:assert/strict";
import test from "node:test";
import {
  evaluateDesignContent,
  isValidDesignId,
  validateDesign,
} from "./designValidation.js";

const validDesign = {
  category: "holiday",
  title: "Winter Dinner",
  editionLabel: "Winter Edition",
  description: "A festive invitation.",
  tags: ["Winter", "Dinner"],
  themeColor: "#1B3B2B",
  accentColor: "#C5A059",
  sealColor: "#8B2635",
  videoSrc: "",
};

test("validates and normalizes built-in and dynamic custom designs", () => {
  const builtInResult = validateDesign("holiday-01", {
    ...validDesign,
    isBuiltIn: true,
    price: 199,
    assetUrl: "data:image/svg+xml;utf8,%3Csvg%3E%3C/svg%3E",
    textZones: [
      {
        id: "headline",
        label: "Headline",
        value: "Winter Gala",
        x: 50,
        y: 35,
        maxWidth: 80,
        fontSize: 32,
        color: "#1C1917",
        align: "center",
      },
    ],
  });

  assert.equal(builtInResult.error, undefined);
  assert.equal(builtInResult.value.slotId, "holiday-01");
  assert.equal(builtInResult.value.isBuiltIn, true);
  assert.equal(builtInResult.value.price, 199);
  assert.equal(builtInResult.value.textZones.length, 1);

  const customResult = validateDesign("holiday-custom-1733500000000", {
    ...validDesign,
    title: "  Winter Dinner  ",
    assetUrl: "/templates/my-card.png",
  });

  assert.equal(customResult.error, undefined);
  assert.equal(customResult.value.slotId, "holiday-custom-1733500000000");
  assert.equal(customResult.value.title, "Winter Dinner");
  assert.equal(customResult.value.category, "holiday");
  assert.equal(customResult.value.assetUrl, "/templates/my-card.png");

  const babyResult = validateDesign("baby-01", {
    ...validDesign,
    category: "baby",
    title: "Blush Gingham Baby Shower",
  });
  assert.equal(babyResult.error, undefined);
  assert.equal(babyResult.value.category, "baby");
});

test("rejects invalid design IDs and unsupported categories", () => {
  assert.equal(isValidDesignId("holiday-01"), true);
  assert.equal(isValidDesignId("bad id/1"), false);
  assert.match(validateDesign("../bad", validDesign).error, /Design ID/);
  assert.match(
    validateDesign("holiday-02", { ...validDesign, category: "unknown" }).error,
    /Category/,
  );
});

test("rejects invalid colors, non-http video sources, and unsafe asset URLs", () => {
  assert.match(
    validateDesign("holiday-02", { ...validDesign, themeColor: "green" }).error,
    /hex colors/,
  );
  assert.match(
    validateDesign("holiday-02", { ...validDesign, videoSrc: "javascript:alert(1)" })
      .error,
    /http or https/,
  );
  assert.match(
    validateDesign("holiday-02", { ...validDesign, assetUrl: "javascript:alert(1)" })
      .error,
    /Asset URL/,
  );
  assert.match(
    validateDesign("holiday-02", {
      ...validDesign,
      assetUrl: "data:text/html,<script>alert(1)</script>",
    }).error,
    /Asset URL/,
  );
});

test("evaluates design content for blocked terms and creator rights", () => {
  const cleanEval = evaluateDesignContent({
    ...validDesign,
    assetUrl: "/templates/winter.png",
    rightsConfirmed: true,
  });
  assert.equal(cleanEval.passed, true);
  assert.equal(cleanEval.warnings.length, 0);

  const flaggedEval = evaluateDesignContent({
    ...validDesign,
    title: "Best Casino Night",
    rightsConfirmed: false,
  });
  assert.equal(flaggedEval.passed, false);
  assert.deepEqual(flaggedEval.flaggedTerms, ["casino"]);
});
