# EMI Calculator

A small, reusable loan EMI calculator built with **React + TypeScript + Vite**. Enter a loan amount, annual interest rate, and tenure to see the monthly EMI, total interest, and total payable amount.

## Live demo

https://namanthakur07.github.io/emi-calculator/

## Features

- Calculates EMI using the reducing-balance formula: `P × r × (1+r)^n / ((1+r)^n − 1)`
- Handles a 0% interest rate gracefully (`EMI = P / n`)
- Input validation with accessible inline error messages
- Results are hidden until all inputs are valid
- Responsive, dependency-free styling
- Unit and component tests with Vitest + React Testing Library

## Run locally

```bash
npm install
npm run dev      # start the dev server
npm test         # run the tests
npm run build    # type-check and build to dist/
```

## Usage as a component

```tsx
import EmiCalculator from './components/EmiCalculator'

<EmiCalculator initialValues={{ amount: '500000', rate: '8.5', tenure: '60' }} />
```

The component accepts an optional `initialValues` prop (`{ amount?, rate?, tenure? }`, all strings). The calculation logic lives in `src/lib/emi.ts` and can be used independently of the UI.
