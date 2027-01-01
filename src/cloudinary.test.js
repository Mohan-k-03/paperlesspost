import test from "node:test";
import assert from "node:assert/strict";
import {
  getCloudinaryDownloadUrl,
  getCloudinaryVideoThumbnail,
  isCloudinaryVideoUrl,
  parseTagInput,
} from "./cloudinary.js";

const SAMPLE_VIDEO =
  "https://res.cloudinary.com/demo/video/upload/v1700000000/noel-invite.mp4";

test("isCloudinaryVideoUrl detects Cloudinary video upload URLs", () => {
  assert.equal(isCloudinaryVideoUrl(SAMPLE_VIDEO), true);
  assert.equal(
    isCloudinaryVideoUrl("https://res.cloudinary.com/demo/image/upload/a.jpg"),
    false,
  );
  assert.equal(isCloudinaryVideoUrl("https://example.com/invite.mp4"), false);
  assert.equal(isCloudinaryVideoUrl(""), false);
});

test("getCloudinaryVideoThumbnail derives jpg poster frame URL", () => {
  assert.equal(
    getCloudinaryVideoThumbnail(SAMPLE_VIDEO),
    "https://res.cloudinary.com/demo/video/upload/so_1,f_jpg,q_auto/v1700000000/noel-invite.jpg",
  );
  assert.equal(getCloudinaryVideoThumbnail("https://example.com/a.mp4"), "");
});

test("getCloudinaryDownloadUrl adds fl_attachment once", () => {
  const dl = getCloudinaryDownloadUrl(SAMPLE_VIDEO);
  assert.equal(
    dl,
    "https://res.cloudinary.com/demo/video/upload/fl_attachment/v1700000000/noel-invite.mp4",
  );
  assert.equal(getCloudinaryDownloadUrl(dl), dl);
});

test("parseTagInput deduplicates, trims, and limits tags", () => {
  assert.deepEqual(
    parseTagInput(" Classic Wedding, Photo Cameo, classic wedding, , Gold Foil "),
    ["Classic Wedding", "Photo Cameo", "Gold Foil"],
  );
  assert.equal(parseTagInput("a,b,c,d,e,f,g,h,i,j", { maxTags: 4 }).length, 4);
});
