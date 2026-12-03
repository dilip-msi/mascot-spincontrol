import { describe, expect, it } from "vitest";
import { formatDate } from "@/lib/format";

describe("formatDate", () => {
  it("formats CMS dates like the live site", () => {
    expect(formatDate("2025-02-03")).toBe("February 3, 2025");
    expect(formatDate("2024-01-12")).toBe("January 12, 2024");
  });

  it("does not shift the day across time zones", () => {
    expect(formatDate("2023-12-31")).toBe("December 31, 2023");
    expect(formatDate("2024-01-01")).toBe("January 1, 2024");
  });

  it("returns unparseable input unchanged", () => {
    expect(formatDate("not a date")).toBe("not a date");
    expect(formatDate("")).toBe("");
  });
});
