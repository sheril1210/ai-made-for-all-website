import { render, screen } from '@testing-library/react'
import TestComponentsPage from '../page'

describe('Test Components Page', () => {
  it('renders the page title', () => {
    render(<TestComponentsPage />)
    expect(screen.getByText('shadcn/ui Component Test Page')).toBeInTheDocument()
  })

  it('renders Button section with all variants', () => {
    render(<TestComponentsPage />)

    expect(screen.getByTestId('button-section')).toBeInTheDocument()
    expect(screen.getByText('Button Component')).toBeInTheDocument()

    // Check for different button variants
    expect(screen.getByTestId('button-default')).toBeInTheDocument()
    expect(screen.getByTestId('button-secondary')).toBeInTheDocument()
    expect(screen.getByTestId('button-outline')).toBeInTheDocument()
    expect(screen.getByText('Ghost Button')).toBeInTheDocument()
    expect(screen.getByText('Link Button')).toBeInTheDocument()
    expect(screen.getByText('Destructive Button')).toBeInTheDocument()
  })

  it('renders Card section with three cards', () => {
    render(<TestComponentsPage />)

    expect(screen.getByTestId('card-section')).toBeInTheDocument()
    expect(screen.getByText('Card Component')).toBeInTheDocument()

    // Check for all three cards
    expect(screen.getByTestId('card-1')).toBeInTheDocument()
    expect(screen.getByTestId('card-2')).toBeInTheDocument()
    expect(screen.getByTestId('card-3')).toBeInTheDocument()

    // Check card content
    expect(screen.getByText('Welcome Card')).toBeInTheDocument()
    expect(screen.getByText('Feature Card')).toBeInTheDocument()
    expect(screen.getByText('Interactive Card')).toBeInTheDocument()
  })

  it('renders Card with warm color palette demonstration', () => {
    render(<TestComponentsPage />)

    // Check for color palette demonstration
    expect(screen.getByText('Blue primary color')).toBeInTheDocument()
    expect(screen.getByText('Green secondary color')).toBeInTheDocument()
    expect(screen.getByText('Orange accent color')).toBeInTheDocument()
  })

  it('renders Input section with multiple input types', () => {
    render(<TestComponentsPage />)

    expect(screen.getByTestId('input-section')).toBeInTheDocument()
    expect(screen.getByText('Input Component')).toBeInTheDocument()

    // Check for different input types
    expect(screen.getByTestId('input-text')).toBeInTheDocument()
    expect(screen.getByTestId('input-email')).toBeInTheDocument()
    expect(screen.getByTestId('input-password')).toBeInTheDocument()
    expect(screen.getByTestId('input-disabled')).toBeInTheDocument()

    // Check that disabled input is actually disabled
    const disabledInput = screen.getByTestId('input-disabled')
    expect(disabledInput).toBeDisabled()
  })

  it('verifies all three required components are present', () => {
    render(<TestComponentsPage />)

    // Requirement: At least 3 shadcn/ui components rendering correctly
    const buttonSection = screen.getByTestId('button-section')
    const cardSection = screen.getByTestId('card-section')
    const inputSection = screen.getByTestId('input-section')

    expect(buttonSection).toBeInTheDocument()
    expect(cardSection).toBeInTheDocument()
    expect(inputSection).toBeInTheDocument()
  })

  it('demonstrates component composition in cards', () => {
    render(<TestComponentsPage />)

    // Card 3 should contain an input (component composition)
    const interactiveCard = screen.getByTestId('card-3')
    expect(interactiveCard).toBeInTheDocument()

    const inputInCard = screen.getByPlaceholderText('Type something...')
    expect(inputInCard).toBeInTheDocument()
  })

  it('demonstrates button usage within cards', () => {
    render(<TestComponentsPage />)

    // Card 1 should contain a button
    const welcomeCard = screen.getByTestId('card-1')
    expect(welcomeCard).toBeInTheDocument()

    const buttonInCard = screen.getByText('Learn More')
    expect(buttonInCard).toBeInTheDocument()
  })
})
