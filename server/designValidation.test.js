import assert from "node:assert/strict";
import test from "node:test";
import { validateDesign } from "./designValidation.js";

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

test("validates and normalizes a design for its custom slot", () => {
  const result = validateDesign("holiday-02", {
    ...validDesign,
    title: "  Winter Dinner  ",
  });

  assert.equal(result.error, undefined);
  assert.equal(result.value.title, "Winter Dinner");
  assert.equal(result.value.category, "holiday");
});

test("rejects built-in or unknown slots and mismatched categories", () => {
  assert.match(validateDesign("holiday-01", validDesign).error, /Unknown/);
  assert.match(
    validateDesign("holiday-02", { ...validDesign, category: "wedding" }).error,
    /category/,
  );
});

test("rejects invalid colors and non-http video sources", () => {
  assert.match(
    validateDesign("holiday-02", { ...validDesign, themeColor: "green" }).error,
    /hex colors/,
  );
  assert.match(
    validateDesign("holiday-02", { ...validDesign, videoSrc: "javascript:alert(1)" })
      .error,
    /http or https/,
  );
});
