import { render, screen } from '@testing-library/react'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../card'

describe('Card Component', () => {
  it('renders a basic card', () => {
    render(
      <Card data-testid="test-card">
        <CardContent>Card content</CardContent>
      </Card>
    )
    const card = screen.getByTestId('test-card')
    expect(card).toBeInTheDocument()
    expect(card).toHaveClass('rounded-lg', 'border', 'bg-card')
  })

  it('renders CardHeader with title and description', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Test Title</CardTitle>
          <CardDescription>Test Description</CardDescription>
        </CardHeader>
      </Card>
    )
    expect(screen.getByText('Test Title')).toBeInTheDocument()
    expect(screen.getByText('Test Description')).toBeInTheDocument()
  })

  it('renders CardContent with proper styling', () => {
    render(
      <Card>
        <CardContent data-testid="card-content">
          Content goes here
        </CardContent>
      </Card>
    )
    const content = screen.getByTestId('card-content')
    expect(content).toBeInTheDocument()
    expect(content).toHaveClass('p-6', 'pt-0')
  })

  it('renders CardFooter with proper styling', () => {
    render(
      <Card>
        <CardFooter data-testid="card-footer">
          Footer content
        </CardFooter>
      </Card>
    )
    const footer = screen.getByTestId('card-footer')
    expect(footer).toBeInTheDocument()
    expect(footer).toHaveClass('flex', 'items-center')
  })

  it('renders a complete card with all sections', () => {
    render(
      <Card data-testid="complete-card">
        <CardHeader>
          <CardTitle>Complete Card</CardTitle>
          <CardDescription>A card with all sections</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Main content</p>
        </CardContent>
        <CardFooter>
          <button>Action</button>
        </CardFooter>
      </Card>
    )

    expect(screen.getByTestId('complete-card')).toBeInTheDocument()
    expect(screen.getByText('Complete Card')).toBeInTheDocument()
    expect(screen.getByText('A card with all sections')).toBeInTheDocument()
    expect(screen.getByText('Main content')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /action/i })).toBeInTheDocument()
  })

  it('accepts custom className on Card', () => {
    render(
      <Card className="custom-card" data-testid="custom-card">
        <CardContent>Content</CardContent>
      </Card>
    )
    const card = screen.getByTestId('custom-card')
    expect(card).toHaveClass('custom-card')
  })

  it('CardTitle has proper styling', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle data-testid="card-title">Title Text</CardTitle>
        </CardHeader>
      </Card>
    )
    const title = screen.getByTestId('card-title')
    expect(title).toHaveClass('text-2xl', 'font-semibold')
  })

  it('CardDescription has muted text styling', () => {
    render(
      <Card>
        <CardHeader>
          <CardDescription data-testid="card-description">
            Description text
          </CardDescription>
        </CardHeader>
      </Card>
    )
    const description = screen.getByTestId('card-description')
    expect(description).toHaveClass('text-muted-foreground')
  })
})
