'use client';

import React, { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Accessible Form Components (Story 10.9)
 * Follows WCAG 2.1 AA guidelines for form accessibility
 */

interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  helpText?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormField({ label, required, error, helpText, children, className }: FormFieldProps) {
  const fieldId = useId();
  const errorId = `${fieldId}-error`;
  const helpId = `${fieldId}-help`;

  return (
    <div className={cn('space-y-2', className)}>
      <label htmlFor={fieldId} className="block text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1" aria-label="required">*</span>}
      </label>

      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(child as any, {
            id: fieldId,
            'aria-required': required,
            'aria-invalid': !!error,
            'aria-describedby': cn(
              error ? errorId : undefined,
              helpText ? helpId : undefined
            ),
          });
        }
        return child;
      })}

      {helpText && (
        <p id={helpId} className="text-sm text-muted-foreground">
          {helpText}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-sm text-destructive flex items-center gap-1">
          <span aria-hidden="true">⚠</span>
          {error}
        </p>
      )}
    </div>
  );
}

interface FormErrorSummaryProps {
  errors: Array<{ field: string; message: string }>;
  onErrorClick?: (field: string) => void;
}

export function FormErrorSummary({ errors, onErrorClick }: FormErrorSummaryProps) {
  if (errors.length === 0) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="mb-6 p-4 bg-destructive/10 border border-destructive rounded-md"
    >
      <h2 className="text-lg font-semibold text-destructive mb-2">
        There {errors.length === 1 ? 'is' : 'are'} {errors.length} error{errors.length > 1 ? 's' : ''} in this form
      </h2>
      <p className="text-sm mb-2">Please correct the following:</p>
      <ul className="list-decimal list-inside space-y-1">
        {errors.map((error, index) => (
          <li key={index} className="text-sm">
            <button
              type="button"
              onClick={() => onErrorClick?.(error.field)}
              className="text-destructive underline hover:no-underline focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded"
            >
              {error.field}: {error.message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface AccessibleInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const AccessibleInput = React.forwardRef<HTMLInputElement, AccessibleInputProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <input
        ref={ref}
        className={cn(
          'flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm',
          'ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium',
          'placeholder:text-muted-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'min-h-[44px]', // Story 10.7: Touch target size
          error && 'border-destructive',
          className
        )}
        {...props}
      />
    );
  }
);
AccessibleInput.displayName = 'AccessibleInput';

interface AccessibleTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const AccessibleTextarea = React.forwardRef<HTMLTextAreaElement, AccessibleTextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          'flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm',
          'ring-offset-background placeholder:text-muted-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error && 'border-destructive',
          className
        )}
        {...props}
      />
    );
  }
);
AccessibleTextarea.displayName = 'AccessibleTextarea';

interface AccessibleSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const AccessibleSelect = React.forwardRef<HTMLSelectElement, AccessibleSelectProps>(
  ({ className, error, children, ...props }, ref) => {
    return (
      <select
        ref={ref}
        className={cn(
          'flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm',
          'ring-offset-background',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'min-h-[44px]', // Story 10.7: Touch target size
          error && 'border-destructive',
          className
        )}
        {...props}
      >
        {children}
      </select>
    );
  }
);
AccessibleSelect.displayName = 'AccessibleSelect';

interface FieldValidationMessageProps {
  type: 'error' | 'success' | 'warning';
  message: string;
}

export function FieldValidationMessage({ type, message }: FieldValidationMessageProps) {
  const icons = {
    error: '⚠',
    success: '✓',
    warning: 'ℹ',
  };

  const colors = {
    error: 'text-destructive',
    success: 'text-green-600',
    warning: 'text-blue-600',
  };

  return (
    <p className={cn('text-sm flex items-center gap-1', colors[type])} role={type === 'error' ? 'alert' : 'status'}>
      <span aria-hidden="true">{icons[type]}</span>
      {message}
    </p>
  );
}
