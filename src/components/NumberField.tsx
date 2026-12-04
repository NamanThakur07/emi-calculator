interface NumberFieldProps {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  prefix?: string
  suffix?: string
  min?: number
  max?: number
  step?: number | 'any'
  inputMode?: 'decimal' | 'numeric'
}

/**
 * A labelled numeric input with an optional currency prefix, unit suffix,
 * and inline error message. Keeps the id/aria wiring in one place.
 */
export default function NumberField({
  id,
  label,
  value,
  onChange,
  error,
  prefix,
  suffix,
  min,
  max,
  step = 'any',
  inputMode = 'decimal',
}: NumberFieldProps) {
  const errorId = `${id}-error`

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        {prefix && (
          <span className="prefix" aria-hidden="true">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          inputMode={inputMode}
          min={min}
          max={max}
          step={step}
          value={value}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
        {suffix && (
          <span className="suffix" aria-hidden="true">
            {suffix}
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
