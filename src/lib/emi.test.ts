import { describe, expect, it } from 'vitest'
import { calculateEmi, formatCurrency, MAX_AMOUNT, validate } from './emi'

describe('calculateEmi', () => {
  it('computes the standard reducing-balance EMI', () => {
    const result = calculateEmi({ amount: 500000, annualRate: 8.5, tenureMonths: 60 })

    expect(result.monthlyEmi).toBeCloseTo(10258.27, 2)
    expect(result.totalPayable).toBeCloseTo(615495.94, 2)
    expect(result.totalInterest).toBeCloseTo(115495.94, 2)
  })

  it('handles a zero interest rate', () => {
    const result = calculateEmi({ amount: 120000, annualRate: 0, tenureMonths: 12 })

    expect(result.monthlyEmi).toBe(10000)
    expect(result.totalInterest).toBe(0)
    expect(result.totalPayable).toBe(120000)
  })

  it('total payable equals principal plus interest', () => {
    const result = calculateEmi({ amount: 250000, annualRate: 10, tenureMonths: 36 })
    expect(result.totalPayable).toBeCloseTo(250000 + result.totalInterest, 6)
  })
})

describe('validate', () => {
  const valid = { amount: '500000', rate: '8.5', tenure: '60' }

  it('accepts valid inputs', () => {
    expect(validate(valid)).toEqual({})
  })

  it('rejects missing and non-positive amounts', () => {
    expect(validate({ ...valid, amount: '' })).toHaveProperty('amount')
    expect(validate({ ...valid, amount: '0' })).toHaveProperty('amount')
    expect(validate({ ...valid, amount: '-5' })).toHaveProperty('amount')
    expect(validate({ ...valid, amount: 'abc' })).toHaveProperty('amount')
  })

  it('rejects an amount above the supported maximum', () => {
    expect(validate({ ...valid, amount: String(MAX_AMOUNT + 1) })).toHaveProperty('amount')
    expect(validate({ ...valid, amount: String(MAX_AMOUNT) })).toEqual({})
  })

  it('rejects negative rates and rates above 100', () => {
    expect(validate({ ...valid, rate: '-1' })).toHaveProperty('rate')
    expect(validate({ ...valid, rate: '101' })).toHaveProperty('rate')
    expect(validate({ ...valid, rate: '0' })).toEqual({})
  })

  it('requires a positive whole number of months', () => {
    expect(validate({ ...valid, tenure: '0' })).toHaveProperty('tenure')
    expect(validate({ ...valid, tenure: '12.5' })).toHaveProperty('tenure')
    expect(validate({ ...valid, tenure: '601' })).toHaveProperty('tenure')
  })
})

describe('formatCurrency', () => {
  it('formats finite values as Indian rupee currency', () => {
    const formatted = formatCurrency(115495.94)
    expect(formatted).toContain('₹')
    expect(formatted).toMatch(/1,15,495\.94/)
  })

  it('returns a placeholder for non-finite values', () => {
    expect(formatCurrency(Number.POSITIVE_INFINITY)).toBe('—')
    expect(formatCurrency(Number.NaN)).toBe('—')
  })
})
