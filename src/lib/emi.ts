export interface EmiInput {
  /** Principal loan amount (must be > 0). */
  amount: number
  /** Annual interest rate as a percentage, e.g. 8.5 for 8.5% p.a. */
  annualRate: number
  /** Loan tenure in months (must be a positive integer). */
  tenureMonths: number
}

export interface EmiResult {
  monthlyEmi: number
  totalPayable: number
  totalInterest: number
}

/**
 * Standard reducing-balance EMI formula:
 *
 *   EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 *
 * where r is the monthly rate and n is the number of months.
 * When the rate is 0, the EMI is simply P / n.
 */
export function calculateEmi({ amount, annualRate, tenureMonths }: EmiInput): EmiResult {
  const r = annualRate / 12 / 100
  const n = tenureMonths

  const monthlyEmi =
    r === 0 ? amount / n : (amount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)

  const totalPayable = monthlyEmi * n
  const totalInterest = totalPayable - amount

  return { monthlyEmi, totalPayable, totalInterest }
}

export interface RawEmiFields {
  amount: string
  rate: string
  tenure: string
}

export type FieldErrors = Partial<Record<keyof RawEmiFields, string>>

/** Upper bound keeps the calculation comfortably inside IEEE-754 range. */
export const MAX_AMOUNT = 1_000_000_000_000

/** Validate raw string inputs and return per-field error messages. */
export function validate({ amount, rate, tenure }: RawEmiFields): FieldErrors {
  const errors: FieldErrors = {}

  const principal = Number(amount)
  if (amount.trim() === '') errors.amount = 'Loan amount is required.'
  else if (!Number.isFinite(principal)) errors.amount = 'Enter a valid number.'
  else if (principal <= 0) errors.amount = 'Loan amount must be greater than 0.'
  else if (principal > MAX_AMOUNT) errors.amount = 'Loan amount is too large (max ₹1 trillion).'

  const annualRate = Number(rate)
  if (rate.trim() === '') errors.rate = 'Interest rate is required.'
  else if (!Number.isFinite(annualRate)) errors.rate = 'Enter a valid number.'
  else if (annualRate < 0) errors.rate = 'Interest rate cannot be negative.'
  else if (annualRate > 100) errors.rate = 'Interest rate cannot exceed 100%.'

  const months = Number(tenure)
  if (tenure.trim() === '') errors.tenure = 'Tenure is required.'
  else if (!Number.isFinite(months)) errors.tenure = 'Enter a valid number.'
  else if (!Number.isInteger(months) || months <= 0)
    errors.tenure = 'Tenure must be a whole number of months greater than 0.'
  else if (months > 600) errors.tenure = 'Tenure cannot exceed 600 months (50 years).'

  return errors
}

/** Format a number as Indian-style currency with two decimals. */
export function formatCurrency(value: number): string {
  if (!Number.isFinite(value)) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value)
}
