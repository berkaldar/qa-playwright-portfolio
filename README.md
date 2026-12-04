# QA Automation Portfolio: Playwright + TypeScript

[![CI](https://github.com/berkaldar/qa-playwright-portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/berkaldar/qa-playwright-portfolio/actions/workflows/ci.yml)

A small, complete test automation framework that covers UI end-to-end, REST API and accessibility testing in one
Playwright Test suite, with linting and a CI pipeline. It runs against public practice applications built for
test automation, so anyone can clone it and run it with no setup or accounts.

Author: Berk Kaldar

## What this repository shows

| Area                   | Where                                | What it covers                                                                                     |
| ---------------------- | ------------------------------------ | -------------------------------------------------------------------------------------------------- |
| UI end-to-end          | `tests/ui/`                          | Login (positive and negative), product sorting, cart, full checkout with price and tax checks      |
| Page Object Model      | `src/pages/`                         | One class per page; tests read as user steps, locators live in one place                           |
| Custom fixtures        | `src/fixtures.ts`                    | Page objects injected into tests, a logged-in state, an API client and an auth token               |
| Data-driven tests      | `test-data/`                         | Login cases, sort options, checkout form validation and baskets defined as data, one test per row  |
| API testing            | `tests/api/`, `src/api/`             | CRUD on a booking API with Playwright `request`, token auth, negative cases (403, 404)             |
| Accessibility          | `tests/a11y/`                        | `@axe-core/playwright` scan against WCAG 2.1 A/AA, violations attached to the report               |
| Cross-browser          | `playwright.config.ts`               | UI suite runs on Chromium, Firefox and WebKit                                                      |
| Configuration          | `.env.example`, `src/config.ts`      | Target URLs and demo credentials come from the environment; no secrets in the repository           |
| Code quality           | `eslint.config.mjs`, `tsconfig.json` | TypeScript `strict`, ESLint (type-checked rules + Playwright plugin), Prettier                     |
| Continuous integration | `.github/workflows/ci.yml`           | Type check and lint, tests split across two shards, one merged HTML report uploaded as an artifact |

### Applications under test

- **UI:** [Sauce Demo](https://www.saucedemo.com), a demo shop published by Sauce Labs for test automation practice.
- **API:** [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html), a booking API built for API
  testing practice.

Both are shared public services. The suite uses their published demo accounts and creates its own test data with
unique names, so parallel runs do not depend on each other.

## Project structure

```
.
├── .github/workflows/ci.yml     # CI: typecheck, lint, sharded tests, HTML report artifact
├── src/
│   ├── api/BookingClient.ts     # Thin API client; returns raw responses so tests own the assertions
│   ├── pages/                   # Page objects: Login, Inventory, Cart, Checkout
│   ├── config.ts                # Reads .env / environment variables with safe public defaults
│   └── fixtures.ts              # test.extend(): page objects, logged-in state, API client, auth token
├── test-data/                   # Data for data-driven tests and a booking builder
├── tests/
│   ├── ui/                      # login, inventory, checkout specs (Chromium, Firefox, WebKit)
│   ├── api/                     # booking API specs
│   └── a11y/                    # axe-core accessibility specs
├── playwright.config.ts         # Projects: api, chromium, firefox, webkit, a11y
└── .env.example                 # Every setting the suite reads
```

## How to run

Requirements: Node.js 22 or newer.

```bash
npm ci
npx playwright install --with-deps   # browsers (the --with-deps flag matters on Linux)
npm test                             # all projects
```

Useful scripts:

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm test`          | Runs every project (API, three browsers, a11y) |
| `npm run test:ui`   | UI suite on Chromium, Firefox and WebKit       |
| `npm run test:api`  | API suite only                                 |
| `npm run test:a11y` | Accessibility scans only                       |
| `npm run typecheck` | TypeScript compile check                       |
| `npm run lint`      | ESLint and Prettier check                      |
| `npm run report`    | Opens the HTML report of the last run          |

To point the suite at another environment, copy `.env.example` to `.env` and change the values. CI can set the same
variables as repository secrets or variables.

On failure, Playwright keeps a screenshot and video of the failed test and records a trace on the first retry; all of
them are in the HTML report.

## Design decisions

- **Locators:** the apps expose `data-test` attributes, so `testIdAttribute` is set to `data-test` and page objects
  use `getByTestId`, plus role-based locators for buttons (for example, the "Add to cart" button inside a product
  card found by its name).
- **Web-first assertions:** tests rely on `expect(...).toHaveText()` / `toHaveCount()` auto-waiting instead of fixed
  sleeps.
- **Independent tests:** every test creates its own state (fresh login, its own booking), so tests run fully in
  parallel and in any order.
- **Fixtures over hooks:** `loggedInInventory` and `authToken` are fixtures, so a test asks for the state it needs
  and only pays for what it uses.
- **Honest checks:** the checkout test compares the cart against the prices listed on the product page and checks
  that total = subtotal + tax, instead of hard-coding the expected totals.

## What I would do next

- Add visual regression snapshots for key pages, with baselines generated in the CI container so fonts and rendering
  match.
- Validate API responses against a JSON schema (for example with `zod` or `ajv`) instead of field-by-field checks.
- Log in through the API or `storageState` once per worker to cut UI login time from every test.
- Tag tests (`@smoke`, `@regression`) and run the smoke set on every push and the full set nightly.
- Publish the HTML report to GitHub Pages so results open in the browser without downloading the artifact.

## License

MIT
