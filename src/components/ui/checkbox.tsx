'use client';

import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ErrorMessage, FieldSuccessMessage } from './error-message';

export interface CheckboxProps extends React.ComponentPropsWithoutRef<
  typeof CheckboxPrimitive.Root
> {
  label: string;
  description?: string;
  error?: string;
  success?: boolean | string;
}

export const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ id, label, description, error, success, disabled, className, ...props }, ref) => {
  const generatedId = React.useId();
  const checkboxId = id ?? generatedId;
  const descId = description ? `${checkboxId}-desc` : undefined;
  const errorId = error ? `${checkboxId}-error` : undefined;
  const successText = typeof success === 'string' ? success : undefined;
  const successId = !error && successText ? `${checkboxId}-success` : undefined;
  const describedBy = [descId, errorId, successId].filter(Boolean).join(' ') || undefined;
  const hasSuccess = !error && Boolean(success);

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="group/check -mx-2 flex items-start gap-3 rounded-[10px] px-2 py-1.5 transition-colors duration-150 hover:bg-[#EDF5F1]/80 [html[data-contrast=high]_&]:hover:bg-white/10">
        <CheckboxPrimitive.Root
          ref={ref}
          id={checkboxId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'peer bg-surface mt-0.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border-2 shadow-[inset_0_1px_2px_rgba(23,43,36,0.06)] transition-[border-color,background-color,box-shadow,transform] duration-150',
            'data-[state=checked]:border-brand-primary data-[state=checked]:bg-brand-primary data-[state=checked]:text-on-brand data-[state=checked]:shadow-[0_2px_8px_rgba(0,88,68,0.28)]',
            'data-[state=indeterminate]:border-brand-primary data-[state=indeterminate]:bg-brand-primary data-[state=indeterminate]:text-on-brand',
            'active:scale-95',
            error
              ? 'border-error bg-error-bg/25'
              : hasSuccess
                ? 'border-success'
                : 'border-border-strong/90 group-hover/check:border-brand-primary group-hover/check:bg-brand-tint/45',
            disabled && 'cursor-not-allowed opacity-55 shadow-none',
          )}
          {...props}
        >
          <CheckboxPrimitive.Indicator className="bdris-check-pop flex items-center justify-center">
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
              'text-text-primary group-hover/check:text-brand-primary block cursor-pointer text-[15px] leading-snug font-semibold transition-colors duration-150 sm:text-base [html[data-contrast=high]_&]:group-hover/check:text-white',
              disabled && 'cursor-not-allowed opacity-65',
            )}
          >
            {label}
          </label>
          {description ? (
            <p id={descId} className="text-text-secondary mt-0.5 text-xs leading-relaxed sm:text-sm">
              {description}
            </p>
          ) : null}
        </div>
      </div>

      <ErrorMessage id={errorId} message={error} className="pl-9" />
      {!error && successText ? (
        <FieldSuccessMessage id={successId} message={successText} className="pl-9" />
      ) : null}
    </div>
  );
});

Checkbox.displayName = 'Checkbox';
