# Misses

Bugs found after a unit was reported done, and what changed so they are caught next time.

| Date | What broke | Found by | Layer that should have caught it | What changed |
|---|---|---|---|---|
| 2026-12-22 | A gas market that settled No on November 30 was still shown as live: "Kalshi prices read just now", gap +58 points | Claude, testing a review skill on a copy of the project | e2e: the browser tests read real Kalshi, and no test had a settled market | The site reads Kalshi's result and labels settled markets. The browser tests use a stand-in for Kalshi that includes a settled market |
