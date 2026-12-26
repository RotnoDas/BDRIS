'use client';

import * as React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface ErrorMessageProps extends React.HTMLAttributes<HTMLParagraphElement> {
  message?: string | null;
}

/**
 * Accessible inline field error message with icon pairing (never colour alone).
 */
export function ErrorMessage({ message, children, className, ...props }: ErrorMessageProps) {
  const content = message ?? children;
  if (!content) return null;

  return (
    <p
      role="alert"
      className={cn(
        'bdris-field-msg text-error flex items-start gap-1.5 text-sm leading-snug font-medium',
        className,
      )}
      {...props}
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{content}</span>
    </p>
  );
}

export interface FieldSuccessMessageProps extends React.HTMLAttributes<HTMLParagraphElement> {
  message?: string | null;
}

/**
 * Accessible inline positive validation confirmation message.
 */
export function FieldSuccessMessage({
  message,
  children,
  className,
  ...props
}: FieldSuccessMessageProps) {
  const content = message ?? children;
  if (!content) return null;

  return (
    <p
      role="status"
      className={cn(
        'bdris-field-msg text-success flex items-start gap-1.5 text-sm leading-snug font-medium',
        className,
      )}
      {...props}
    >
      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{content}</span>
    </p>
  );
}
