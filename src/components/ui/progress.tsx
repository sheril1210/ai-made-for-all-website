// Progress Bar Component (Epic 4, Story 4.10)

import * as React from 'react';
import { cn } from '@/lib/utils';
import { useAccessibility } from '@/contexts/AccessibilityContext';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number; // 0-100
  label?: string;
  showPercentage?: boolean;
  animated?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'success' | 'warning' | 'error';
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      className,
      value = 0,
      label,
      showPercentage = true,
      animated = true,
      size = 'md',
      variant = 'default',
      ...props
    },
    ref
  ) => {
    let accessibility;
    try {
      accessibility = useAccessibility();
    } catch (e) {
      // Fallback for tests or environments without the provider
      accessibility = { settings: { reducedMotion: false } };
    }
    const { settings } = accessibility;
    const isReducedMotion = settings?.reducedMotion ?? false;
    const shouldAnimate = animated && !isReducedMotion;

    const percentage = Math.min(100, Math.max(0, value));

    const sizeClasses = {
      sm: 'h-2',
      md: 'h-4',
      lg: 'h-6',
    };

    const variantClasses = {
      default: 'bg-gradient-to-r from-blue-500 to-green-500',
      success: 'bg-green-500',
      warning: 'bg-yellow-500',
      error: 'bg-red-500',
    };

    return (
      <div ref={ref} className={cn('w-full', className)} {...props}>
        {label && (
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              {label}
            </span>
            {showPercentage && (
              <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                {percentage}%
              </span>
            )}
          </div>
        )}
        <div
          className={cn(
            'w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700',
            sizeClasses[size]
          )}
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label || 'Progress'}
        >
          <div
            className={cn(
              'h-full rounded-full progress-bar',
              variantClasses[variant],
              shouldAnimate && 'transition-all duration-300 ease-out'
            )}
            style={{ width: `${percentage}%` }}
          >
            <span className="sr-only">{percentage}% complete</span>
          </div>
        </div>
        {!label && showPercentage && (
          <p className="mt-1 text-center text-sm text-neutral-600 dark:text-neutral-400">
            {percentage}% complete
          </p>
        )}
      </div>
    );
  }
);

Progress.displayName = 'Progress';

export { Progress };
