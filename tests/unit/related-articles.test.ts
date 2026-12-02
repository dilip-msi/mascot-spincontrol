import { describe, expect, it } from "vitest";
import { pickContinueReading } from "@/lib/related-articles";

// The 13 live posts, newest first, named by position.
const posts = Array.from({ length: 13 }, (_, i) => `p${i + 1}`);

describe("pickContinueReading", () => {
  // What the live site shows under "Continue reading" for each post (read from the live pages).
  it.each([
    ["p1", ["p2", "p3"]],
    ["p2", ["p3", "p4", "p1"]],
    ["p3", ["p4", "p1", "p2"]],
    ["p4", ["p5", "p1", "p3"]],
    ["p5", ["p6", "p1", "p4"]],
    ["p6", ["p7", "p1", "p5"]],
    ["p8", ["p9", "p1", "p7"]],
    ["p9", ["p10", "p1", "p8"]],
    ["p10", ["p11", "p1", "p9"]],
    ["p11", ["p12", "p1", "p10"]],
    ["p12", ["p13", "p1", "p11"]],
    ["p13", ["p1", "p12"]],
  ])("for %s matches the live site", (current, expected) => {
    expect(pickContinueReading(posts, current)).toEqual(expected);
  });

  it("never includes the current post or duplicates", () => {
    for (const current of posts) {
      const picked = pickContinueReading(posts, current);
      expect(picked).not.toContain(current);
      expect(new Set(picked).size).toBe(picked.length);
      expect(picked.length).toBeLessThanOrEqual(3);
    }
  });

  it("handles small blogs", () => {
    expect(pickContinueReading(["a"], "a")).toEqual([]);
    expect(pickContinueReading(["a", "b"], "a")).toEqual(["b"]);
    expect(pickContinueReading(["a", "b"], "b")).toEqual(["a"]);
  });

  it("falls back to the newest posts for an unknown post", () => {
    expect(pickContinueReading(posts, "nope")).toEqual(["p1", "p2", "p3"]);
  });
});
