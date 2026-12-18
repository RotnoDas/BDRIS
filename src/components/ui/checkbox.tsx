'use client';

import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { AlertCircle, Check, Minus } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface CheckboxProps extends React.ComponentPropsWithoutRef<
  typeof CheckboxPrimitive.Root
> {
  label: string;
  description?: string;
  error?: string;
}

export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ id, label, description, error, disabled, className, ...props }, ref) => {
  const generatedId = React.useId();
  const checkboxId = id ?? generatedId;
  const descId = description ? `${checkboxId}-desc` : undefined;
  const errorId = error ? `${checkboxId}-error` : undefined;
  const describedBy = [descId, errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-start gap-3 py-1">
        <CheckboxPrimitive.Root
          ref={ref}
          id={checkboxId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'peer bg-surface mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border-2 transition-colors duration-150',
            'data-[state=checked]:border-brand-primary data-[state=checked]:bg-brand-primary data-[state=checked]:text-on-brand',
            'data-[state=indeterminate]:border-brand-primary data-[state=indeterminate]:bg-brand-primary data-[state=indeterminate]:text-on-brand',
            error ? 'border-error' : 'border-border-strong hover:border-brand-primary',
            disabled && 'cursor-not-allowed opacity-55',
          )}
          {...props}
        >
          <CheckboxPrimitive.Indicator className="flex items-center justify-center">
            {props.checked === 'indeterminate' ? (
              <Minus className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
            ) : (
              <Check className="h-4 w-4 stroke-[2.75]" aria-hidden="true" />
            )}
          </CheckboxPrimitive.Indicator>
        </CheckboxPrimitive.Root>

        <div className="min-w-0 flex-1">
          <label
            htmlFor={checkboxId}
            className={cn(
              'text-text-primary block cursor-pointer text-base font-medium',
              disabled && 'cursor-not-allowed opacity-65',
            )}
          >
            {label}
          </label>
          {description ? (
            <p id={descId} className="text-text-muted mt-0.5 text-sm">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-error flex items-start gap-1.5 pl-9 text-sm font-medium"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
});

Checkbox.displayName = 'Checkbox';
