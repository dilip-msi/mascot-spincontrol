import { describe, expect, it } from "vitest";
import { parseBold } from "@/lib/inline-format";

describe("parseBold", () => {
  it("returns plain text as one run", () => {
    expect(parseBold("Clinical trials matter")).toEqual([{ text: "Clinical trials matter", bold: false }]);
  });

  it("splits **bold** at the start", () => {
    expect(parseBold("**Introduction** - I am happy")).toEqual([
      { text: "Introduction", bold: true },
      { text: " - I am happy", bold: false },
    ]);
  });

  it("splits **bold** at the end (live cruelty-free excerpt)", () => {
    expect(parseBold("This underscores the **necessity for subjecting your**")).toEqual([
      { text: "This underscores the ", bold: false },
      { text: "necessity for subjecting your", bold: true },
    ]);
  });

  it("handles several bold runs", () => {
    expect(parseBold("a **b** c **d**").map((r) => r.bold)).toEqual([false, true, false, true]);
  });

  it("keeps unmatched markers as typed", () => {
    expect(parseBold("2 ** 3")).toEqual([{ text: "2 ** 3", bold: false }]);
    expect(parseBold("****")).toEqual([{ text: "****", bold: false }]);
  });

  it("returns nothing for empty text", () => {
    expect(parseBold("")).toEqual([]);
  });
});
