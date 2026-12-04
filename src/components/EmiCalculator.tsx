import { useMemo, useState } from 'react'
import {
  calculateEmi,
  formatCurrency,
  validate,
  type FieldErrors,
  type RawEmiFields,
} from '../lib/emi'
import './EmiCalculator.css'

const INITIAL: RawEmiFields = {
  amount: '500000',
  rate: '8.5',
  tenure: '60',
}

export interface EmiCalculatorProps {
  /** Initial values for the three inputs. */
  initialValues?: Partial<RawEmiFields>
}

/** A reusable, self-contained loan EMI calculator component. */
export default function EmiCalculator({ initialValues }: EmiCalculatorProps) {
  const [fields, setFields] = useState<RawEmiFields>({ ...INITIAL, ...initialValues })

  const errors: FieldErrors = useMemo(() => validate(fields), [fields])
  const isValid = Object.keys(errors).length === 0

  const result = useMemo(() => {
    if (!isValid) return null
    return calculateEmi({
      amount: Number(fields.amount),
      annualRate: Number(fields.rate),
      tenureMonths: Number(fields.tenure),
    })
  }, [fields, isValid])

  function update(key: keyof RawEmiFields, value: string) {
    setFields((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <section className="emi-card" aria-labelledby="emi-heading">
      <header className="emi-header">
        <h1 id="emi-heading">Loan EMI Calculator</h1>
        <p>Estimate your monthly payment and total interest.</p>
      </header>

      <form className="emi-form" noValidate onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="emi-amount">Loan amount</label>
          <div className="input-wrap">
            <span className="prefix" aria-hidden="true">₹</span>
            <input
              id="emi-amount"
              type="number"
              inputMode="decimal"
              min="1"
              step="any"
              value={fields.amount}
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={errors.amount ? 'emi-amount-error' : undefined}
              onChange={(e) => update('amount', e.target.value)}
            />
          </div>
          {errors.amount && <p id="emi-amount-error" className="error">{errors.amount}</p>}
        </div>

        <div className="field">
          <label htmlFor="emi-rate">Interest rate (p.a.)</label>
          <div className="input-wrap">
            <input
              id="emi-rate"
              type="number"
              inputMode="decimal"
              min="0"
              max="100"
              step="any"
              value={fields.rate}
              aria-invalid={Boolean(errors.rate)}
              aria-describedby={errors.rate ? 'emi-rate-error' : undefined}
              onChange={(e) => update('rate', e.target.value)}
            />
            <span className="suffix" aria-hidden="true">%</span>
          </div>
          {errors.rate && <p id="emi-rate-error" className="error">{errors.rate}</p>}
        </div>

        <div className="field">
          <label htmlFor="emi-tenure">Tenure</label>
          <div className="input-wrap">
            <input
              id="emi-tenure"
              type="number"
              inputMode="numeric"
              min="1"
              max="600"
              step="1"
              value={fields.tenure}
              aria-invalid={Boolean(errors.tenure)}
              aria-describedby={errors.tenure ? 'emi-tenure-error' : undefined}
              onChange={(e) => update('tenure', e.target.value)}
            />
            <span className="suffix" aria-hidden="true">months</span>
          </div>
          {errors.tenure && <p id="emi-tenure-error" className="error">{errors.tenure}</p>}
        </div>
      </form>

      <div className="results" aria-live="polite">
        {result ? (
          <>
            <div className="result primary">
              <span className="result-label">Monthly EMI</span>
              <strong data-testid="monthly-emi">{formatCurrency(result.monthlyEmi)}</strong>
            </div>
            <div className="result">
              <span className="result-label">Total interest</span>
              <strong data-testid="total-interest">{formatCurrency(result.totalInterest)}</strong>
            </div>
            <div className="result">
              <span className="result-label">Total payable</span>
              <strong data-testid="total-payable">{formatCurrency(result.totalPayable)}</strong>
            </div>
          </>
        ) : (
          <p className="results-placeholder">Enter valid values to see your estimate.</p>
        )}
      </div>
    </section>
  )
}
