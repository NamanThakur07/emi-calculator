import { useMemo, useState } from 'react'
import { calculateEmi, formatCurrency, validate, type RawEmiFields } from '../lib/emi'
import NumberField from './NumberField'
import './EmiCalculator.css'

const INITIAL: RawEmiFields = {
  amount: '500000',
  rate: '8.5',
  tenure: '60',
}

interface FieldConfig {
  key: keyof RawEmiFields
  id: string
  label: string
  prefix?: string
  suffix?: string
  min?: number
  max?: number
  step?: number | 'any'
  inputMode?: 'decimal' | 'numeric'
}

const FIELDS: ReadonlyArray<FieldConfig> = [
  { key: 'amount', id: 'emi-amount', label: 'Loan amount', prefix: '₹', min: 1 },
  {
    key: 'rate',
    id: 'emi-rate',
    label: 'Interest rate (p.a.)',
    suffix: '%',
    min: 0,
    max: 100,
  },
  {
    key: 'tenure',
    id: 'emi-tenure',
    label: 'Tenure',
    suffix: 'months',
    min: 1,
    max: 600,
    step: 1,
    inputMode: 'numeric',
  },
]

export interface EmiCalculatorProps {
  /** Initial values for the three inputs. */
  initialValues?: Partial<RawEmiFields>
}

/** A reusable, self-contained loan EMI calculator component. */
export default function EmiCalculator({ initialValues }: EmiCalculatorProps) {
  const [fields, setFields] = useState<RawEmiFields>({ ...INITIAL, ...initialValues })

  const errors = useMemo(() => validate(fields), [fields])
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

      <form className="emi-form" noValidate onSubmit={(event) => event.preventDefault()}>
        {FIELDS.map(({ key, ...config }) => (
          <NumberField
            key={key}
            {...config}
            value={fields[key]}
            error={errors[key]}
            onChange={(value) => update(key, value)}
          />
        ))}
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
