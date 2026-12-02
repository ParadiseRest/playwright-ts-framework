# Playwright + TypeScript Test Automation Framework

[![Playwright Tests](https://github.com/ParadiseRest/playwright-ts-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/ParadiseRest/playwright-ts-framework/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Allure](https://img.shields.io/badge/Allure-report-orange)

A production-style UI and API automation framework, built the way I build suites at work: Page Object Model, custom fixtures, one-time authentication, data-driven tests, parallel and sharded execution in CI, and Allure reporting.

It runs against two public demo systems so anyone can clone it and run it:

| Layer | System under test |
| --- | --- |
| UI | [Sauce Demo](https://www.saucedemo.com) e-commerce app (login, catalogue, cart, checkout) |
| API | [DummyJSON](https://dummyjson.com) REST API (products, search, auth with JWT) |

**Latest reports:** [Allure and Playwright HTML reports](https://paradiserest.github.io/playwright-ts-framework/), published by CI after every run on `main`.

---

## What it covers

**61 tests** across 3 Playwright projects (API, Chromium, Firefox).

- **Login:** happy path, logout, locked-out user, data-driven invalid credentials, protected-route redirect
- **Inventory:** product listing, image integrity, all four sort orders, listing vs detail page consistency
- **Cart:** add and remove, badge count, persistence across reloads, removal from the cart page
- **Checkout:** full end-to-end purchase with price, tax and total verification; data-driven form validation; cancel flow
- **Products API:** pagination, field selection, sorting, search, category filter, 404 handling, POST / PUT / DELETE
- **Auth API:** JWT login, authenticated `/auth/me`, wrong password, missing and invalid tokens
- **Known defects:** tracked as expected failures (`test.fail`) so they stay visible and alert the team when fixed

## Framework design

```
├── .github/workflows/playwright.yml   CI: typecheck → API + sharded UI → merged reports → GitHub Pages
├── playwright.config.ts               projects, retries, tracing, reporters, environment
├── src
│   ├── config/env.ts                  every URL and credential overridable by env variable
│   ├── pages/                         Page Object Model (BasePage + one class per page)
│   ├── api/                           typed API clients on top of Playwright's request context
│   ├── fixtures/test.ts               custom fixtures that inject page objects and API clients
│   ├── data/                          test data and a factory for unique customer data
│   └── utils/                         price parsing, slug helpers, lightweight schema checks
└── tests
    ├── setup/auth.setup.ts            logs in once, saves the session for all UI tests
    ├── ui/                            login, inventory, cart, checkout, known defects
    └── api/                           products, auth
```

Key decisions:

- **Page Object Model with a shared `BasePage`:** locators live in one place, specs read like test cases.
- **Custom fixtures:** a test simply asks for `inventoryPage` or `productsApi`; no setup boilerplate in specs.
- **Authenticate once:** a `setup` project logs in and stores the session; UI tests start already signed in, which keeps runs fast. Tests that need a logged-out state opt out explicitly.
- **Stable locators:** `data-test` attributes via `testIdAttribute`, no brittle CSS or XPath chains.
- **Data-driven tests:** negative login and checkout validation cases are generated from data tables.
- **Contract checks:** API responses are checked for field presence and types with soft assertions, so one run reports every broken field.
- **Tags:** `@smoke`, `@regression`, `@e2e`, `@api`, `@negative`, `@known-defect` to run the right slice at the right time.
- **Failure evidence:** trace on first retry, screenshot and video on failure.
- **Cross-browser:** the same UI suite runs on Chromium and Firefox.

## CI pipeline

GitHub Actions runs on every push and pull request, plus a nightly regression on weekdays.

1. **Typecheck** the whole project with `tsc`
2. **API tests** and **UI tests** run in parallel; UI is **sharded across 2 machines**
3. **Merge** the blob reports into one Playwright HTML report and build the **Allure** report
4. **Publish** both reports to GitHub Pages

A manual run can be filtered by tag from the Actions tab (for example `@smoke`).

## Run it locally

Requirements: Node.js 20 or later.

```bash
npm install
npx playwright install chromium firefox

npm test                 # everything
npm run test:api         # API only
npm run test:ui          # UI on Chromium and Firefox
npm run test:smoke       # smoke tests only
npm run test:headed      # watch the UI tests in a browser

npm run report           # open the Playwright HTML report
npm run allure:generate && npm run allure:open   # Allure report (needs Java)
```

Optional: copy `.env.example` to `.env` (or export the variables) to point the suite at another environment.

## Tech stack

Playwright · TypeScript · Node.js · Page Object Model · GitHub Actions · Allure · REST / JWT
