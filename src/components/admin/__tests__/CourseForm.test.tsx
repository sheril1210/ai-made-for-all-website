/**
 * Tests for CourseForm Component
 * Story 3.2: Admin Course Creation Interface
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { CourseForm } from '../CourseForm'

// Mock the database functions
jest.mock('@/lib/db/courses', () => ({
  generateSlug: (title: string) => title.toLowerCase().replace(/\s+/g, '-'),
  isSlugUnique: jest.fn().mockResolvedValue(true),
}))

describe('CourseForm', () => {
  const mockOnSubmit = jest.fn()
  const mockOnCancel = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('should render all form fields', () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    expect(screen.getByLabelText(/course title/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/url slug/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/short description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/full description/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/dreyfus stage/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/course status/i)).toBeInTheDocument()
  })

  it('should auto-generate slug from title', async () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    const titleInput = screen.getByLabelText(/course title/i)
    fireEvent.change(titleInput, { target: { value: 'Test Course' } })

    await waitFor(() => {
      const slugInput = screen.getByLabelText(/url slug/i) as HTMLInputElement
      expect(slugInput.value).toBe('test-course')
    })
  })

  it('should enforce 150 character limit on short description', () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    const shortDescInput = screen.getByLabelText(/short description/i) as HTMLTextAreaElement
    const longText = 'a'.repeat(200)

    fireEvent.change(shortDescInput, { target: { value: longText } })

    expect(shortDescInput.value.length).toBeLessThanOrEqual(150)
  })

  it('should show character count for short description', () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    const shortDescInput = screen.getByLabelText(/short description/i)
    fireEvent.change(shortDescInput, { target: { value: 'Test description' } })

    expect(screen.getByText(/16 \/ 150 characters/i)).toBeInTheDocument()
  })

  it('should disable submit button when form is invalid', () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    const submitButton = screen.getByRole('button', { name: /create course/i })
    expect(submitButton).toBeDisabled()
  })

  it('should enable submit button when form is valid', async () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    const titleInput = screen.getByLabelText(/course title/i)
    fireEvent.change(titleInput, { target: { value: 'Test Course' } })

    await waitFor(() => {
      const submitButton = screen.getByRole('button', { name: /create course/i })
      expect(submitButton).not.toBeDisabled()
    })
  })

  it('should call onCancel when cancel button is clicked', () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    const cancelButton = screen.getByRole('button', { name: /cancel/i })
    fireEvent.click(cancelButton)

    expect(mockOnCancel).toHaveBeenCalledTimes(1)
  })

  it('should allow manual slug editing', async () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    const slugInput = screen.getByLabelText(/url slug/i)
    fireEvent.change(slugInput, { target: { value: 'custom-slug' } })

    await waitFor(() => {
      expect((slugInput as HTMLInputElement).value).toBe('custom-slug')
    })
  })

  it('should have regenerate slug button', () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    const regenerateButton = screen.getByRole('button', { name: /regenerate slug from title/i })
    expect(regenerateButton).toBeInTheDocument()
  })

  it('should show all dreyfus stage options', () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    const stageSelect = screen.getByLabelText(/dreyfus stage/i)
    const options = Array.from((stageSelect as HTMLSelectElement).options).map(
      (opt) => opt.value
    )

    expect(options).toContain('beginner')
    expect(options).toContain('intermediate')
    expect(options).toContain('competent')
    expect(options).toContain('proficient')
    expect(options).toContain('expert')
  })

  it('should show all course status options', () => {
    render(
      <CourseForm onSubmit={mockOnSubmit} onCancel={mockOnCancel} />
    )

    const statusSelect = screen.getByLabelText(/course status/i)
    const options = Array.from((statusSelect as HTMLSelectElement).options).map(
      (opt) => opt.value
    )

    expect(options).toContain('draft')
    expect(options).toContain('published')
    expect(options).toContain('archived')
  })
})
