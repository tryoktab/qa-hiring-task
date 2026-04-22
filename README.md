# QA Engineer Technical Assignment

## Domain: CLOB Matching Engine & Price Feed

Welcome! This repository contains a simplified **Central Limit Order Book (CLOB)** matching engine and a price-stream simulator for the **BTC_USD** instrument.

Your task is to demonstrate your QA skills by finding bugs, writing tests, validating data, and expanding BDD scenarios.

---

## Repository Structure

```
├── engine/
│   ├── matcher.js          # Order book & matching engine
│   └── price_stream.js     # Price tick generator (EventEmitter)
├── fixtures/
│   ├── order_book_snapshot.json  # Sample order-book state
│   └── tick_feed.csv             # 500-row price tick feed
├── config/
│   └── instruments.yaml    # Instrument definitions (tick size, precision)
├── features/
│   └── order_matching.feature    # Starter BDD scenario (Gherkin)
├── .github/workflows/ci.yml     # GitHub Actions CI pipeline
├── .eslintrc.json
└── package.json
```

---

## Getting Started

```bash
npm install
npm run lint
npm test
```

---

## Subtasks

### 1. Bug Hunting (engine code)

Review `engine/matcher.js` and `engine/price_stream.js`.

Identify **all bugs** you can find. For each bug, document:

| Field                  | Description                                  |
| ---------------------- | -------------------------------------------- |
| **File**               | Which source file contains the bug           |
| **Line**               | Line number(s)                               |
| **Observed behaviour** | What the code currently does (incorrectly)   |
| **Expected behaviour** | What the code _should_ do                    |
| **Impact**             | Why this matters in a production CLOB system |

Create a file called `bug_report.md` with your findings.

---

### 2. Test Automation

Write automated tests using a JavaScript testing framework of your choice (e.g. Jest, Mocha, Vitest) that:

- Cover normal order matching: limit orders, market orders, partial fills
- Cover price-stream tick generation and sequencing
- **Prove each bug** you found by writing a failing test that passes once the bug is fixed
- Achieve **≥ 80 % code coverage** on both engine files

Update `package.json` scripts so that `npm test` runs your test suite.
Place your tests in a `__tests__/` directory (or the convention of your chosen framework).

---

### 3. Data Validation

Write a validation script or test suite that parses `fixtures/tick_feed.csv` and detects **all anomalies**, including but not limited to:

- Duplicate sequence numbers
- Sequence gaps
- Off-grid prices (prices not aligned to the tick size defined in `config/instruments.yaml`)
- Timestamp ordering violations
- Negative or zero spreads

Also validate `fixtures/order_book_snapshot.json` against the instrument configuration.

Place results in a `data_validation/` directory or as additional test files.

---

### 4. BDD Scenario Expansion

Open `features/order_matching.feature`. One starter scenario is provided.

Add **at least 5 more Gherkin scenarios** covering:

- Limit order exact match
- Crossed book detection
- Partial fill with remainder resting on the book
- Market order exhausting all liquidity
- An edge case of your choice

You do **not** need to implement step definitions (but bonus points if you do).

---

## Submission Checklist

- [ ] `bug_report.md` with all bugs documented
- [ ] Test directory with comprehensive test suite
- [ ] Tests pass: `npm test`
- [ ] Lint passes: `npm run lint`
- [ ] Code coverage ≥ 80 % on engine files
- [ ] Data validation script/tests for CSV and JSON fixtures
- [ ] At least 6 total Gherkin scenarios in the feature file
- [ ] CI pipeline (`.github/workflows/ci.yml`) runs successfully

---

## Time Expectation

This assignment is designed to take approximately **3–4 hours**. Focus on quality over quantity — we value clear bug reports, well-structured tests, and thoughtful scenario coverage.

Good luck!
