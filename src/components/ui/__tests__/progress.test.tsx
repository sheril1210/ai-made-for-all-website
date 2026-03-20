// Progress Bar Component Tests (Epic 4, Story 4.10)

import { render, screen } from '@testing-library/react';
import { Progress } from '../progress';
import '@testing-library/jest-dom';

jest.mock('@/contexts/AccessibilityContext', () => ({
  useAccessibility: () => ({
    settings: { reducedMotion: false },
  }),
}));

describe('Progress Component', () => {
  it('renders with default props', () => {
    render(<Progress value={50} />);

    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toBeInTheDocument();
    expect(progressbar).toHaveAttribute('aria-valuenow', '50');
    expect(progressbar).toHaveAttribute('aria-valuemin', '0');
    expect(progressbar).toHaveAttribute('aria-valuemax', '100');
  });

  it('displays percentage text', () => {
    render(<Progress value={75} showPercentage />);

    expect(screen.getAllByText('75% complete').length).toBeGreaterThanOrEqual(1);
  });

  it('displays label when provided', () => {
    render(<Progress value={60} label="Course Progress" />);

    expect(screen.getByText('Course Progress')).toBeInTheDocument();
    expect(screen.getByText('60%')).toBeInTheDocument();
  });

  it('clamps value between 0 and 100', () => {
    const { rerender } = render(<Progress value={150} />);
    let progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuenow', '100');

    rerender(<Progress value={-50} />);
    progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-valuenow', '0');
  });

  it('applies different sizes', () => {
    const { container, rerender } = render(<Progress value={50} size="sm" />);
    expect(container.querySelector('.h-2')).toBeInTheDocument();

    rerender(<Progress value={50} size="md" />);
    expect(container.querySelector('.h-4')).toBeInTheDocument();

    rerender(<Progress value={50} size="lg" />);
    expect(container.querySelector('.h-6')).toBeInTheDocument();
  });

  it('applies different variants', () => {
    const { container, rerender } = render(<Progress value={50} variant="default" />);
    expect(container.querySelector('.from-blue-500')).toBeInTheDocument();

    rerender(<Progress value={50} variant="success" />);
    expect(container.querySelector('.bg-green-500')).toBeInTheDocument();

    rerender(<Progress value={50} variant="warning" />);
    expect(container.querySelector('.bg-yellow-500')).toBeInTheDocument();

    rerender(<Progress value={50} variant="error" />);
    expect(container.querySelector('.bg-red-500')).toBeInTheDocument();
  });

  it('shows animation by default', () => {
    const { container } = render(<Progress value={50} animated />);
    expect(container.querySelector('.transition-all')).toBeInTheDocument();
  });

  it('can disable animation', () => {
    const { container } = render(<Progress value={50} animated={false} />);
    expect(container.querySelector('.transition-all')).not.toBeInTheDocument();
  });

  it('has accessible aria labels', () => {
    render(<Progress value={50} label="Test Progress" />);

    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toHaveAttribute('aria-label', 'Test Progress');
  });

  it('provides screen reader text', () => {
    render(<Progress value={65} />);

    expect(screen.getAllByText('65% complete').some(el => el.classList.contains('sr-only'))).toBe(true);
  });
});
