// A stand-in for Kalshi's public API, so the browser tests do not change when a real market
// closes. It knows the fixture markets below; every other ticker is a 404, like Kalshi.
import { createServer } from "node:http";

const settled = (strike, result) => ({
  ticker: `FIXTURE-SETTLED-T${strike}`,
  status: "finalized",
  result,
  settlement_ts: "2026-11-30T13:53:40Z",
  floor_strike: strike,
  strike_type: "greater",
  // What Kalshi leaves behind on a settled market: the old last trade and an empty book.
  last_price_dollars: result === "yes" ? "0.9900" : "0.0100",
  yes_bid_dollars: "0.0000",
  yes_ask_dollars: "1.0000",
});
const open = {
  ticker: "KXNYCRENTSY-26-T4",
  status: "active",
  result: "",
  floor_strike: 4,
  strike_type: "greater",
  last_price_dollars: "0.5600",
  yes_bid_dollars: "0.5400",
  yes_ask_dollars: "0.5800",
};
// Closed with a result Kalshi can still change, so it keeps the same leftover quote.
const determined = { ...settled(5, "no"), ticker: "FIXTURE-CLOSED-T5", status: "determined" };
const events = { "FIXTURE-SETTLED": [settled(3, "yes"), settled(4, "no")], "KXNYCRENTSY-26": [open], "FIXTURE-CLOSED": [determined] };
const markets = Object.values(events).flat();

createServer((request, response) => {
  const url = new URL(request.url, "http://localhost");
  const send = (status, body) => {
    response.writeHead(status, { "content-type": "application/json" });
    response.end(JSON.stringify(body));
  };
  if (url.pathname === "/health") return send(200, {});
  if (url.pathname === "/markets/trades") return send(200, { trades: [{ created_time: "2026-11-14T17:00:00Z" }] });
  if (url.pathname === "/markets") return send(200, { markets: events[url.searchParams.get("event_ticker")] ?? [] });
  const market = markets.find(({ ticker }) => url.pathname === `/markets/${ticker}`);
  return market ? send(200, { market }) : send(404, { error: "not found" });
}).listen(Number(process.env.PORT));
