# flaky-agent-demo-vitest

Demo repository for [FLAKY-AGENT](https://github.com/PierreKhouzam/FLAKY-AGENT) showcasing **debounce and animation timing** flakiness patterns with Vitest.

## Test suite

| Test | Type | Pattern |
|------|------|---------|
| search input debounces within 200ms | Broken | 500ms debounce always misses 200ms deadline |
| autocomplete debounce fires after ~300ms | Flaky | Real timer jitter around 300ms boundary |
| window resize handler debounces at 150ms boundary | Flaky | Timer jitter at 150ms boundary |
| debounce cancels previous call correctly | Stable | Generous 200ms deadline |
| animation completes within generous deadline | Stable | 500ms deadline for 50ms animation |

## Run

```bash
npm install
npm test
# Produces reports/test-results.json
```
