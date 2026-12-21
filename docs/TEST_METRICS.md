# Test Metrics

Date: 2026-12-21

## Commands

```bash
npm test
node --experimental-test-coverage --test
```

## Overall result

- Test files: 2
- Test cases: 16
- Passed: 16
- Failed: 0
- Pass rate: 100%
- Total duration: 562.299 ms for the latest test run
- Coverage command: 597.727 ms; 16/16 cases passed
- Statement coverage: 66.56%
- Branch coverage: 78.85%

## Per module

| Service or module | Test count | Pass/fail | Statement coverage | Branch coverage |
|---|---:|---:|---:|---:|
| Production/error handling tests | 3 | 3/0 | errorHandler 71.79% | errorHandler 52.63% |
| Authentication route/UI tests | 2 | 2/0 | auth.js 100%, authController 20.44% | auth.js 100% |
| PWA manifest and root worker test | 1 | 1/0 | Not isolated | Not isolated |
| Offline reconnect and service-worker wiring | 1 | 1/0 | Not isolated | Not isolated |
| Automatic sync feedback | 1 | 1/0 | Not isolated | Not isolated |
| Frontend/backend workflow coverage | 1 | 1/0 | Not isolated | Not isolated |
| Complaint validation | 4 | 4/0 | 96.67% | 90.91% |
| Haversine and India bounds | 3 | 3/0 | 100% | 100% |

## Endpoint latency

Measured locally on 2026-12-21 with a running Node/Express server and local MongoDB. Each endpoint used 30 sequential requests.

| Endpoint | Runs | Average ms | p95 ms | Minimum ms | Maximum ms |
|---|---:|---:|---:|---:|---:|
| `GET /api/health` | 30 | 5.53 | 16.99 | 1.02 | 20.32 |
| `GET /api/complaints` | 30 | 11.12 | 10.33 | 6.97 | 90.71 |
| `GET /api/complaints/map` | 30 | 2.76 | 3.35 | 1.92 | 8.09 |
| `GET /api/users/leaderboard` | 30 | 3.09 | 4.26 | 2.27 | 8.33 |
| `GET /api/chatbot/data` | 30 | 1.13 | 1.48 | 0.83 | 1.59 |

Throughput: 100 `GET /api/health` requests at concurrency 10 completed in 56.94 ms: 100 successes, 0 errors, 1,756.28 requests/second.

