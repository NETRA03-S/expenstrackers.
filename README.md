# Spendly — Netra's Expense Tracker

A clean, responsive expense tracker built with HTML, CSS and JavaScript. It includes add, edit and delete actions, monthly totals, category summaries, search, filters and browser storage.

## Run locally

1. Install [Node.js](https://nodejs.org/).
2. Open this folder in VS Code.
3. Run:

```bash
npm install
npm run dev
```

4. Open the local URL shown in the terminal.

## Run the tests

```bash
npm test
npm run coverage
```

The coverage command creates an HTML report inside `coverage/`. The configured thresholds apply to the tested business-logic file `src/expense.js`.

## Features

- Add, edit and delete expenses.
- Monthly and all-time totals.
- Category-wise monthly spending chart.
- Search by expense name and filter by category.
- Saves expenses in browser localStorage.
- Responsive layout for mobile and desktop.
- Unit tests for the expense logic using Vitest.

## TDD workflow

For each feature, follow Red → Green → Refactor:

1. **Red:** write a test for the expected behaviour and run `npm test`. It should fail.
2. **Green:** write the smallest amount of code to make the test pass.
3. **Refactor:** improve names or remove duplication while keeping tests green.
4. Commit the working step:

```bash
git add .
git commit -m "test: add expense validation tests"
```

Suggested commit sequence:

```bash
git commit -m "test: add expense validation tests"
git commit -m "feat: add expense validation"
git commit -m "feat: add create update and delete actions"
git commit -m "feat: calculate monthly spending totals"
git commit -m "feat: add category summary and filters"
git commit -m "style: build responsive expense tracker UI"
git commit -m "test: add expense logic coverage"
```

## Push to GitHub

Create an empty repository on GitHub, then run:

```bash
git init
git add .
git commit -m "chore: initial expense tracker project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/netra-expense-tracker.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

## Tech stack

HTML · CSS · JavaScript · Vite · Vitest · localStorage

Built by **Netra Singh**.
