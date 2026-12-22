import { describe, expect, it } from "vitest";
import { priceNote } from "./GapCard";

describe("priceNote", () => {
  it("says trading has closed while there is no final result", () => {
    const note = priceNote({
      yesPercent: 34,
      source: "saved",
      lastTradeTime: "2026-11-14T17:00:00Z",
      spreadPoints: null,
      settlement: null,
      awaitingResult: true,
    });
    expect(note).toBe("Trading closed, no final Yes or No result · price shown is from Nov 14");
  });
});
