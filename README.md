# API Testing + AI Insights

[![API quality checks](https://github.com/Ardaka/api-testing-ai-insights/actions/workflows/api-tests.yml/badge.svg)](https://github.com/Ardaka/api-testing-ai-insights/actions/workflows/api-tests.yml)

A compact Orders API, contract-focused Playwright tests, and an AI-assisted failure triage tool.

![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/API_tests-Playwright-2EAD33)
![GitHub Models](https://img.shields.io/badge/AI-GitHub_Models-6D5EF6?logo=github)

## What this demonstrates

- Positive, negative, auth, validation, and idempotency API checks
- Runtime contract validation with Zod
- Test isolation against a local Express API
- OpenAPI documentation
- JSON and HTML reports in CI
- AI-assisted failure grouping with a safe offline fallback

## Run locally

```bash
npm install
npm test
npm run analyze
```

Run everything together:

```bash
npm run test:report
```

## Coverage map

| Risk | Check |
|---|---|
| Service unavailable or wrong version | Health contract |
| Incorrect calculation | Create order and verify total |
| Unauthorized access | Missing bearer token |
| Bad input accepted | Field-level validation errors |
| Duplicate order on retry | Idempotency key |

## How the AI part works

```text
Playwright JSON report → failed checks only → GitHub Models → grouped triage summary
                                      ↘ no token → rule-based local summary
```

The analyzer supports GitHub Models through `GITHUB_TOKEN`; no secret is required for normal tests. See [AI analysis details](docs/AI-ANALYSIS.md).

## Interview demo (2 minutes)

1. Show `orders-api.spec.ts` and the Zod contracts.
2. Explain the idempotency test as a real production risk.
3. Run `npm run test:report`.
4. Show how the report becomes a concise triage summary and explain that AI suggests—engineers verify.

## Project structure

```text
src/server.ts                  demo Orders API
tests/orders-api.spec.ts       API scenarios
tests/contracts.ts             executable response contracts
src/ai/analyze-failures.ts     AI/offline report analyzer
openapi.yaml                   API description
```

## License

MIT

