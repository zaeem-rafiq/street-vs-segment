import { describe, expect, it } from "vitest";
import { priceNote } from "./GapCard";

describe("priceNote", () => {
  it("says trading has closed while the result is not final", () => {
    const note = priceNote({
      yesPercent: 34,
      source: "saved",
      lastTradeTime: "2026-11-14T17:00:00Z",
      spreadPoints: null,
      settlement: null,
      awaitingResult: true,
    });
    expect(note).toBe("Trading closed, result not final yet · price shown is from Nov 14");
  });
});
