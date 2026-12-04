import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import EmiCalculator from './EmiCalculator'

describe('EmiCalculator', () => {
  it('renders the default monthly EMI and total interest', () => {
    render(<EmiCalculator />)

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹10,258.27')
    expect(screen.getByTestId('total-interest')).toHaveTextContent('₹1,15,495.94')
  })

  it('recalculates when an input changes', async () => {
    const user = userEvent.setup()
    render(<EmiCalculator />)

    await user.clear(screen.getByLabelText('Loan amount'))
    await user.type(screen.getByLabelText('Loan amount'), '600000')

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹12,309.92')
  })

  it('shows validation errors and hides results for invalid input', async () => {
    const user = userEvent.setup()
    render(<EmiCalculator />)

    await user.clear(screen.getByLabelText('Loan amount'))

    expect(screen.getByText('Loan amount is required.')).toBeInTheDocument()
    expect(screen.queryByTestId('monthly-emi')).not.toBeInTheDocument()
    expect(screen.getByText('Enter valid values to see your estimate.')).toBeInTheDocument()
  })

  it('honours initialValues', () => {
    render(<EmiCalculator initialValues={{ amount: '120000', rate: '0', tenure: '12' }} />)

    expect(screen.getByTestId('monthly-emi')).toHaveTextContent('₹10,000.00')
    expect(screen.getByTestId('total-interest')).toHaveTextContent('₹0.00')
  })
})
