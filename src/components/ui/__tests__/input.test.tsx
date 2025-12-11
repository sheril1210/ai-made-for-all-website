import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from '../input'

describe('Input Component', () => {
  it('renders a text input', () => {
    render(<Input type="text" placeholder="Enter text" />)
    const input = screen.getByPlaceholderText('Enter text')
    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute('type', 'text')
  })

  it('renders an email input', () => {
    render(<Input type="email" placeholder="Enter email" />)
    const input = screen.getByPlaceholderText('Enter email')
    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute('type', 'email')
  })

  it('renders a password input', () => {
    render(<Input type="password" placeholder="Enter password" />)
    const input = screen.getByPlaceholderText('Enter password')
    expect(input).toBeInTheDocument()
    expect(input).toHaveAttribute('type', 'password')
  })

  it('applies proper styling classes', () => {
    render(<Input data-testid="styled-input" />)
    const input = screen.getByTestId('styled-input')
    expect(input).toHaveClass('rounded-md', 'border', 'border-input')
  })

  it('can be disabled', () => {
    render(<Input disabled placeholder="Disabled input" />)
    const input = screen.getByPlaceholderText('Disabled input')
    expect(input).toBeDisabled()
    expect(input).toHaveClass('disabled:opacity-50')
  })

  it('accepts custom className', () => {
    render(<Input className="custom-input" data-testid="custom-input" />)
    const input = screen.getByTestId('custom-input')
    expect(input).toHaveClass('custom-input')
  })

  it('handles value changes', async () => {
    const user = userEvent.setup()
    const handleChange = jest.fn()

    render(<Input onChange={handleChange} placeholder="Type here" />)
    const input = screen.getByPlaceholderText('Type here')

    await user.type(input, 'Hello')
    expect(handleChange).toHaveBeenCalled()
  })

  it('accepts and displays a default value', () => {
    render(<Input defaultValue="Default text" data-testid="value-input" />)
    const input = screen.getByTestId('value-input') as HTMLInputElement
    expect(input.value).toBe('Default text')
  })

  it('forwards ref correctly', () => {
    const ref = jest.fn()
    render(<Input ref={ref} />)
    expect(ref).toHaveBeenCalled()
  })

  it('accepts additional HTML input attributes', () => {
    render(
      <Input
        data-testid="attr-input"
        maxLength={10}
        required
        autoComplete="off"
      />
    )
    const input = screen.getByTestId('attr-input')
    expect(input).toHaveAttribute('maxLength', '10')
    expect(input).toBeRequired()
    expect(input).toHaveAttribute('autoComplete', 'off')
  })
})
