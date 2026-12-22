// The strike ladder: Kalshi's Yes price at every strike of one market family, next to the share
// of the panel's own estimates that land above each strike. Read-only; nothing trades.
import { dollarsToPercent, hasEnded, kalshiBaseUrl, resultOf } from "./kalshi";

// A settled strike carries its result, and its yesPercent is then 100 or 0. A `closed` strike has
// no final Yes or No result, so its yesPercent is the last price before trading ended.
export type LadderRung = { strike: number; yesPercent: number; result?: "Yes" | "No"; closed?: true };

type KalshiStrikeMarket = {
  floor_strike?: number | null;
  strike_type?: string | null;
  status?: string | null;
  result?: string | null;
  last_price_dollars?: string | null;
  yes_bid_dollars?: string | null;
  yes_ask_dollars?: string | null;
};

const CACHE_MS = 60_000;
const TIMEOUT_MS = 4_000;
const cache = new Map<string, { at: number; rungs: LadderRung[] }>();

// "KXAAAGASM-26NOV30-3.70" -> "KXAAAGASM-26NOV30": Kalshi's market ticker is the event ticker
// plus one strike suffix.
export function eventTickerOf(ticker: string): string {
  const cut = ticker.lastIndexOf("-");
  return cut > 0 ? ticker.slice(0, cut) : ticker;
}

// Only "greater than" strikes with a result or a real price: the last trade, else a two-sided quote.
export function rungsFromMarkets(markets: KalshiStrikeMarket[]): LadderRung[] {
  const rungs: LadderRung[] = [];
  for (const market of markets) {
    if (market.strike_type !== "greater" || typeof market.floor_strike !== "number") continue;
    const result = resultOf(market);
    if (result) {
      rungs.push({ strike: market.floor_strike, yesPercent: result === "Yes" ? 100 : 0, result });
      continue;
    }
    const last = dollarsToPercent(market.last_price_dollars);
    const bid = dollarsToPercent(market.yes_bid_dollars);
    const ask = dollarsToPercent(market.yes_ask_dollars);
    let yesPercent: number | null = null;
    if (last !== null && last > 0) yesPercent = last;
    else if (bid !== null && ask !== null && bid > 0 && ask < 100 && ask >= bid) yesPercent = (bid + ask) / 2;
    if (yesPercent === null) continue;
    rungs.push({ strike: market.floor_strike, yesPercent, ...(hasEnded(market) && { closed: true as const }) });
  }
  return rungs.sort((a, b) => a.strike - b.strike);
}

async function getMarkets(url: string): Promise<KalshiStrikeMarket[] | null> {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) return null;
  return ((await response.json()) as { markets?: KalshiStrikeMarket[] }).markets ?? [];
}

export async function fetchStrikeLadder(ticker: string): Promise<LadderRung[]> {
  const event = eventTickerOf(ticker);
  const hit = cache.get(event);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.rungs;
  try {
    const query = `markets?event_ticker=${encodeURIComponent(event)}&limit=100`;
    let markets = await getMarkets(`${kalshiBaseUrl()}/${query}`);
    // Kalshi moves settled strikes to its archive some weeks after they settle.
    if (markets?.length === 0) markets = await getMarkets(`${kalshiBaseUrl()}/historical/${query}`);
    if (!markets) return [];
    const rungs = rungsFromMarkets(markets);
    cache.set(event, { at: Date.now(), rungs });
    return rungs;
  } catch {
    return [];
  }
}

// Share of panel estimates strictly above the strike, in percent (Kalshi's "greater" rule).
export function panelShareAbove(values: number[], strike: number): number {
  if (values.length === 0) return 0;
  const above = values.filter((value) => value > strike).length;
  return (above / values.length) * 100;
}

export function clearLadderCache(): void {
  cache.clear();
}
