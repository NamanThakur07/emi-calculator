import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EmiCalculator from './EmiCalculator'

/** Read a formatted currency string from the DOM as a number. */
function numericText(element: HTMLElement): number {
  return Number((element.textContent ?? '').replace(/[^\d.-]/g, ''))
}

describe('EmiCalculator', () => {
  it('renders the default monthly EMI and total interest', () => {
    render(<EmiCalculator />)

    expect(numericText(screen.getByTestId('monthly-emi'))).toBeCloseTo(10258.27, 2)
    expect(numericText(screen.getByTestId('total-interest'))).toBeCloseTo(115495.94, 2)
  })

  it('recalculates when an input changes', async () => {
    const user = userEvent.setup()
    render(<EmiCalculator />)

    await user.clear(screen.getByLabelText('Loan amount'))
    await user.type(screen.getByLabelText('Loan amount'), '600000')

    expect(numericText(screen.getByTestId('monthly-emi'))).toBeCloseTo(12309.92, 2)
  })

  it('shows validation errors and hides results for invalid input', async () => {
    const user = userEvent.setup()
    render(<EmiCalculator />)

    await user.clear(screen.getByLabelText('Loan amount'))

    expect(screen.getByText('Loan amount is required.')).toBeInTheDocument()
    expect(screen.queryByTestId('monthly-emi')).not.toBeInTheDocument()
    expect(screen.getByText('Enter valid values to see your estimate.')).toBeInTheDocument()
  })

  it('rejects an overly large loan amount', async () => {
    const user = userEvent.setup()
    render(<EmiCalculator />)

    await user.clear(screen.getByLabelText('Loan amount'))
    await user.type(screen.getByLabelText('Loan amount'), '10000000000000')

    expect(screen.getByText('Loan amount is too large (max ₹1 trillion).')).toBeInTheDocument()
    expect(screen.queryByTestId('monthly-emi')).not.toBeInTheDocument()
  })

  it('honours initialValues', () => {
    render(<EmiCalculator initialValues={{ amount: '120000', rate: '0', tenure: '12' }} />)

    expect(numericText(screen.getByTestId('monthly-emi'))).toBeCloseTo(10000, 2)
    expect(numericText(screen.getByTestId('total-interest'))).toBeCloseTo(0, 2)
  })
})
