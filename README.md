# Loan EMI Calculator

A small React + TypeScript loan EMI calculator. You enter a loan amount, an annual
interest rate, and a tenure in months, and it shows the monthly EMI, the total interest
you'd pay, and the total amount payable over the life of the loan.

**Live demo:** https://namanthakur07.github.io/emi-calculator/

**Repo:** https://github.com/NamanThakur07/emi-calculator

[![CI](https://github.com/NamanThakur07/emi-calculator/actions/workflows/ci.yml/badge.svg)](https://github.com/NamanThakur07/emi-calculator/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

## Why this exists

I wanted a calculator that was honest about the maths instead of just pretty. Most EMI
widgets online either skip the formula or hide it. Here the calculation lives in a single
pure function, the inputs are validated before anything is computed, and there are tests
against known values. It's intentionally small: no backend, no state library, no tracking.

This is a demo, not a lender's quote. Real EMIs can differ because of processing fees,
insurance, prepayment terms, floating rates, and the way a bank rounds each instalment.
Treat the numbers as an estimate.

## What it does

- Takes three inputs: loan amount (₹), annual interest rate (%), and tenure (months).
- Calculates the standard reducing-balance EMI and shows monthly EMI, total interest, and
  total payable.
- Validates every field and explains what's wrong inline instead of failing silently.
- Keeps results hidden until all inputs are valid, so you never see numbers built from a
  half-typed value.
- Handles a 0% interest loan correctly (the EMI is just the principal divided by months).
- Works on mobile, is keyboard-friendly, and announces result changes to screen readers.

## The maths

EMI is calculated with the reducing-balance formula:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)

P = principal (loan amount)
r = monthly interest rate = annual rate / 12 / 100
n = tenure in months
```

When `r = 0`, the formula above divides by zero, so the code takes the simple branch
`EMI = P / n` instead.

Total interest is `EMI × n − P`, and total payable is `EMI × n`.

Worked example — ₹5,00,000 at 8.5% p.a. for 60 months:

| Item           | Value        |
| -------------- | ------------ |
| Monthly EMI    | ₹10,258.27   |
| Total interest | ₹1,15,495.94 |
| Total payable  | ₹6,15,495.94 |

## Validation rules

| Field         | Rule                                                 |
| ------------- | ---------------------------------------------------- |
| Loan amount   | Required, greater than 0, at most ₹1 trillion        |
| Interest rate | Required, between 0% and 100% per year               |
| Tenure        | Required, whole months, between 1 and 600 (50 years) |

Errors are shown under the relevant field, the input gets `aria-invalid`, and the error
text is linked with `aria-describedby`.

## Tech stack

- **React 19** + **TypeScript 5** for the UI
- **Vite 8** for dev server and production build
- **Vitest 5** + **React Testing Library** for tests
- **ESLint 10** + **Prettier 3** for linting and formatting
- Plain CSS, no UI framework

## Getting started

You need Node.js 22.22 or newer. I develop and build on the Node 24 LTS (see `.nvmrc`),
and that's what CI uses.

```bash
git clone https://github.com/NamanThakur07/emi-calculator.git
cd emi-calculator
npm install
npm run dev
```

The dev server starts on the URL Vite prints (usually http://localhost:5173).

## Scripts

| Command                | What it does                                            |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Start the Vite dev server with hot reload               |
| `npm run build`        | Type-check, then build a production bundle into `dist/` |
| `npm run preview`      | Serve the production build locally                      |
| `npm run typecheck`    | Run `tsc --noEmit`                                      |
| `npm run lint`         | Run ESLint over the project                             |
| `npm run format`       | Format all files with Prettier                          |
| `npm run format:check` | Check formatting without writing (used in CI)           |
| `npm test`             | Run the test suite once                                 |
| `npm run test:watch`   | Run tests in watch mode                                 |

## Project structure

```
.
├── .github/
│   ├── workflows/
│   │   ├── ci.yml          # lint, typecheck, test, build on push/PR
│   │   └── deploy.yml      # build and publish to GitHub Pages
│   └── dependabot.yml      # weekly dependency updates
├── src/
│   ├── components/
│   │   ├── EmiCalculator.tsx       # form + results, driven by field config
│   │   ├── EmiCalculator.css
│   │   ├── EmiCalculator.test.tsx
│   │   └── NumberField.tsx         # reusable labelled numeric input
│   ├── lib/
│   │   ├── emi.ts                  # calculation, validation, formatting
│   │   └── emi.test.ts
│   ├── test/setup.ts
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── index.html
├── eslint.config.js
├── vite.config.ts
├── tsconfig.json
└── package.json
```

The interesting logic is all in `src/lib/emi.ts`, so you can read or reuse it without
touching React.

## Using the component

```tsx
import EmiCalculator from './components/EmiCalculator'

export default function Page() {
  return <EmiCalculator initialValues={{ amount: '500000', rate: '8.5', tenure: '60' }} />
}
```

`initialValues` is optional; each field is a string (`amount`, `rate`, `tenure`). If you
only need the numbers, import from the lib directly:

```ts
import { calculateEmi } from './lib/emi'

const { monthlyEmi, totalInterest, totalPayable } = calculateEmi({
  amount: 500000,
  annualRate: 8.5,
  tenureMonths: 60,
})
```

## Testing

```bash
npm test
```

The suite covers the formula (including the 0% case), every validation rule, currency
formatting, and the component's rendering, recalculation, and error states. Tests assert
numeric values rather than hard-coded formatted strings, so a locale or ICU update won't
make them fail for the wrong reason.

## Deployment

Pushes to `main` trigger `.github/workflows/deploy.yml`, which builds the app and publishes
`dist/` to GitHub Pages using the official Pages actions. Pages is set to deploy from
GitHub Actions (Settings → Pages → Source). You can also run the workflow manually from the
Actions tab.

## Accessibility

- Every input has a real `<label>` tied to it by `id`.
- Invalid fields set `aria-invalid` and point at their error message with `aria-describedby`.
- The results area uses `aria-live="polite"` so updates are announced.
- The currency symbol and unit suffixes are `aria-hidden` so screen readers don't read
  "rupee" and "percent" as part of the value.

## Known limitations

- INR only, with Indian digit grouping. Currency and locale are hard-coded.
- No amortization schedule, prepayment, or floating-rate modelling.
- No URL/state persistence, so a refresh resets the form.
- Client-side only; nothing is saved or sent anywhere.

If I keep extending it, the next steps would be a currency/locale option, a month-by-month
amortization table, and a shareable URL that encodes the inputs.

## License

MIT — see [LICENSE](./LICENSE).
