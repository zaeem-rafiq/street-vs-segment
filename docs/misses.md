# Misses

Bugs found after a unit was reported done, and what changed so they are caught next time.

| Date | What broke | Found by | Layer that should have caught it | What changed |
|---|---|---|---|---|
| 2026-12-22 | A gas market that settled No on November 30 was still shown as live: "Kalshi prices read just now", gap +58 points | Claude, testing a review skill on a copy of the project | e2e: the browser tests read real Kalshi, and no test had a settled market | The site reads Kalshi's result and labels settled markets. The browser tests use a stand-in for Kalshi that includes a settled market |
| 2026-12-22 | The fix for the row above called a market settled as soon as Kalshi posted a result, although Kalshi can still change it, and counted closed markets as open in the average | Devin Review, on the pull request, after Claude reported it ready | review: the reviewers were not given Kalshi's list of market states | Only a finalized market counts as settled. Unit tests cover each state between closing and the final result, and a browser test covers a closed market |
