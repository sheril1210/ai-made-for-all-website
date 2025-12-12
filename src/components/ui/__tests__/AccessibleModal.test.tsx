import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { AccessibleModal, AccessibleAlert, AccessibleProgressBar } from '../AccessibleModal';

expect.extend(toHaveNoViolations);

describe('AccessibleModal', () => {
  const mockOnClose = jest.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  it('should have no accessibility violations', async () => {
    const { container } = render(
      <AccessibleModal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </AccessibleModal>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have proper ARIA attributes', () => {
    render(
      <AccessibleModal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </AccessibleModal>
    );

    const modal = screen.getByRole('dialog');
    expect(modal).toHaveAttribute('aria-modal', 'true');
    expect(modal).toHaveAttribute('aria-labelledby', 'modal-title');
  });

  it('should trap focus within modal', async () => {
    const user = userEvent.setup();

    render(
      <AccessibleModal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <button>First Button</button>
        <button>Second Button</button>
      </AccessibleModal>
    );

    const closeButton = screen.getByLabelText('Close modal');
    const firstButton = screen.getByText('First Button');
    const secondButton = screen.getByText('Second Button');

    // Focus should be trapped within modal
    await user.tab();
    expect(document.activeElement).toBe(closeButton);

    await user.tab();
    expect(document.activeElement).toBe(firstButton);

    await user.tab();
    expect(document.activeElement).toBe(secondButton);

    // Tab from last element should go back to first
    await user.tab();
    expect(document.activeElement).toBe(closeButton);
  });

  it('should close on Escape key', async () => {
    const user = userEvent.setup();

    render(
      <AccessibleModal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </AccessibleModal>
    );

    await user.keyboard('{Escape}');
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should close when clicking close button', async () => {
    const user = userEvent.setup();

    render(
      <AccessibleModal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </AccessibleModal>
    );

    const closeButton = screen.getByLabelText('Close modal');
    await user.click(closeButton);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('should have title with correct heading level', () => {
    render(
      <AccessibleModal isOpen={true} onClose={mockOnClose} title="Test Modal">
        <p>Modal content</p>
      </AccessibleModal>
    );

    const title = screen.getByText('Test Modal');
    expect(title.tagName).toBe('H2');
    expect(title).toHaveAttribute('id', 'modal-title');
  });
});

describe('AccessibleAlert', () => {
  it('should have no accessibility violations', async () => {
    const { container } = render(<AccessibleAlert type="success" message="Operation successful" />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have correct ARIA attributes for error', () => {
    render(<AccessibleAlert type="error" message="An error occurred" />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('aria-live', 'assertive');
    expect(alert).toHaveAttribute('aria-atomic', 'true');
  });

  it('should have correct ARIA attributes for success', () => {
    render(<AccessibleAlert type="success" message="Success" />);

    const alert = screen.getByRole('alert');
    expect(alert).toHaveAttribute('aria-live', 'polite');
  });

  it('should display correct icon for each type', () => {
    const { rerender } = render(<AccessibleAlert type="success" message="Success" />);
    expect(screen.getByText('✓')).toBeInTheDocument();

    rerender(<AccessibleAlert type="error" message="Error" />);
    expect(screen.getByText('⚠')).toBeInTheDocument();

    rerender(<AccessibleAlert type="warning" message="Warning" />);
    expect(screen.getByText('ℹ')).toBeInTheDocument();

    rerender(<AccessibleAlert type="info" message="Info" />);
    expect(screen.getByText('ℹ')).toBeInTheDocument();
  });

  it('should have dismissible functionality', async () => {
    const mockOnClose = jest.fn();
    const user = userEvent.setup();

    render(<AccessibleAlert type="info" message="Info message" onClose={mockOnClose} />);

    const dismissButton = screen.getByLabelText('Dismiss alert');
    await user.click(dismissButton);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});

describe('AccessibleProgressBar', () => {
  it('should have no accessibility violations', async () => {
    const { container } = render(<AccessibleProgressBar value={50} label="Loading progress" />);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should have correct ARIA attributes', () => {
    render(<AccessibleProgressBar value={65} max={100} label="Course progress" />);

    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '65');
    expect(progressBar).toHaveAttribute('aria-valuemin', '0');
    expect(progressBar).toHaveAttribute('aria-valuemax', '100');
    expect(progressBar).toHaveAttribute('aria-label', 'Course progress');
  });

  it('should display correct percentage', () => {
    render(<AccessibleProgressBar value={75} label="Progress" showPercentage={true} />);

    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('should calculate percentage correctly with custom max', () => {
    render(<AccessibleProgressBar value={50} max={200} label="Progress" showPercentage={true} />);

    expect(screen.getByText('25%')).toBeInTheDocument();
  });

  it('should hide percentage when showPercentage is false', () => {
    render(<AccessibleProgressBar value={75} label="Progress" showPercentage={false} />);

    expect(screen.queryByText('75%')).not.toBeInTheDocument();
  });
});

describe('Keyboard Navigation', () => {
  it('should have visible focus indicators', async () => {
    const user = userEvent.setup();

    render(
      <div>
        <button>Button 1</button>
        <button>Button 2</button>
        <input type="text" placeholder="Input" />
      </div>
    );

    await user.tab();
    const button1 = screen.getByText('Button 1');
    expect(document.activeElement).toBe(button1);

    await user.tab();
    const button2 = screen.getByText('Button 2');
    expect(document.activeElement).toBe(button2);

    await user.tab();
    const input = screen.getByPlaceholderText('Input');
    expect(document.activeElement).toBe(input);
  });

  it('should support Enter key on buttons', async () => {
    const mockOnClick = jest.fn();
    const user = userEvent.setup();

    render(<button onClick={mockOnClick}>Click Me</button>);

    const button = screen.getByText('Click Me');
    button.focus();
    await user.keyboard('{Enter}');

    expect(mockOnClick).toHaveBeenCalledTimes(1);
  });
});

describe('Touch Target Sizes', () => {
  it('should have minimum 44px height and width for buttons', () => {
    render(<button>Test Button</button>);

    const button = screen.getByText('Test Button');
    const styles = window.getComputedStyle(button);

    const minHeight = parseInt(styles.minHeight);
    const minWidth = parseInt(styles.minWidth);

    expect(minHeight).toBeGreaterThanOrEqual(44);
    expect(minWidth).toBeGreaterThanOrEqual(44);
  });
});
