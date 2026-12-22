import { describe, expect, it } from "vitest";
import { priceNote } from "./GapCard";

describe("priceNote", () => {
  it("says trading has closed while the result is not published", () => {
    const note = priceNote({
      yesPercent: 5,
      source: "live",
      lastTradeTime: "2026-11-30T04:50:00Z",
      spreadPoints: 100,
      settlement: null,
      awaitingResult: true,
    });
    expect(note).toBe("Trading closed, result not published yet · Last trade Nov 29, 10:50 PM CST");
  });
});
