'use client';

import React, { useEffect, useRef } from 'react';
import { useFocusManagement, useKeyboardNavigation, useFocusRestore } from '@/hooks/useKeyboardNavigation';
import { cn } from '@/lib/utils';

/**
 * Accessible Modal Component (Story 10.2, 10.3)
 * Implements proper focus management and keyboard navigation
 */
interface AccessibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export function AccessibleModal({ isOpen, onClose, title, children, className }: AccessibleModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const { saveFocus, restoreFocus } = useFocusRestore();
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Trap focus within modal and focus title by default
  useFocusManagement(modalRef, isOpen, '#modal-title');

  // Handle Escape key
  useKeyboardNavigation({
    onEscape: onClose,
    enabled: isOpen,
  });

  // Save and restore focus
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = saveFocus();
    } else {
      if (previousFocusRef.current) {
        restoreFocus(previousFocusRef.current);
      }
    }
  }, [isOpen, saveFocus, restoreFocus]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="presentation"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={cn(
          'relative bg-background rounded-lg shadow-xl max-w-2xl w-full mx-4 p-6',
          'max-h-[90vh] overflow-y-auto',
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 
            id="modal-title" 
            className="text-2xl font-bold focus:outline-none"
            tabIndex={-1}
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md hover:bg-muted focus:outline-none focus:ring-2 focus:ring-ring min-h-[44px] min-w-[44px]"
            aria-label="Close modal"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

/**
 * Accessible Alert/Toast Component (Story 10.3)
 * Uses ARIA live regions for screen reader announcements
 */
interface AccessibleAlertProps {
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  onClose?: () => void;
  className?: string;
}

export function AccessibleAlert({ type, message, onClose, className }: AccessibleAlertProps) {
  const priority = type === 'error' ? 'assertive' : 'polite';

  const icons = {
    success: '✓',
    error: '⚠',
    warning: 'ℹ',
    info: 'ℹ',
  };

  const colors = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-orange-50 border-orange-200 text-orange-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  return (
    <div
      role="alert"
      aria-live={priority}
      aria-atomic="true"
      className={cn('p-4 border rounded-md flex items-center gap-3', colors[type], className)}
    >
      <span aria-hidden="true" className="text-xl">
        {icons[type]}
      </span>
      <p className="flex-1">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-black/10 focus:outline-none focus:ring-2 focus:ring-ring min-h-[44px] min-w-[44px]"
          aria-label="Dismiss alert"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      )}
    </div>
  );
}

/**
 * Accessible Progress Bar (Story 10.3)
 * Uses ARIA progressbar role
 */
interface AccessibleProgressBarProps {
  value: number;
  max?: number;
  label: string;
  showPercentage?: boolean;
  className?: string;
}

export function AccessibleProgressBar({
  value,
  max = 100,
  label,
  showPercentage = true,
  className,
}: AccessibleProgressBarProps) {
  const percentage = Math.round((value / max) * 100);

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium">{label}</span>
        {showPercentage && <span className="text-sm text-muted-foreground">{percentage}%</span>}
      </div>
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
        className="w-full h-2 bg-muted rounded-full overflow-hidden"
      >
        <div
          className="h-full bg-primary transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Accessible Tab Component (Story 10.2, 10.3)
 * Implements proper keyboard navigation with Arrow keys
 */
interface TabProps {
  tabs: Array<{ id: string; label: string; content: React.ReactNode }>;
  defaultTab?: string;
}

export function AccessibleTabs({ tabs, defaultTab }: TabProps) {
  const [activeTab, setActiveTab] = React.useState(defaultTab || tabs[0]?.id);
  const tabListRef = useRef<HTMLDivElement>(null);

  useKeyboardNavigation({
    onArrowRight: () => {
      const currentIndex = tabs.findIndex((tab) => tab.id === activeTab);
      const nextIndex = (currentIndex + 1) % tabs.length;
      setActiveTab(tabs[nextIndex].id);
    },
    onArrowLeft: () => {
      const currentIndex = tabs.findIndex((tab) => tab.id === activeTab);
      const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      setActiveTab(tabs[prevIndex].id);
    },
    enabled: true,
  });

  return (
    <div>
      <div ref={tabListRef} role="tablist" aria-label="Content tabs" className="flex gap-2 border-b mb-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'px-4 py-2 font-medium rounded-t-md min-h-[44px] min-w-[44px]',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
              activeTab === tab.id
                ? 'bg-background border-b-2 border-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.id}`}
          hidden={activeTab !== tab.id}
          className="focus:outline-none"
          tabIndex={0}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
