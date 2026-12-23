'use client';

import * as React from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { ErrorMessage, FieldSuccessMessage } from './error-message';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<
  React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>,
  'children'
> {
  legend?: string;
  hint?: string;
  error?: string;
  success?: boolean | string;
  options: RadioOption[];
  variant?: 'list' | 'cards';
}

export const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  RadioGroupProps
>(
  (
    { legend, hint, error, success, required, options, variant = 'list', className, ...props },
    ref,
  ) => {
    const groupId = React.useId();
    const legendId = legend ? `${groupId}-legend` : undefined;
    const hintId = hint ? `${groupId}-hint` : undefined;
    const errorId = error ? `${groupId}-error` : undefined;
    const successText = typeof success === 'string' ? success : undefined;
    const successId = !error && successText ? `${groupId}-success` : undefined;
    const describedBy = [hintId, errorId, successId].filter(Boolean).join(' ') || undefined;
    const tCommon = useTranslations('common');
    const hasSuccess = !error && Boolean(success);

    return (
      <fieldset className={cn('flex flex-col gap-2', className)} aria-describedby={describedBy}>
        {legend ? (
          <legend
            id={legendId}
            className="text-text-primary mb-1 block text-base leading-snug font-semibold"
          >
            {legend}
            {required ? (
              <>
                {' '}
                <span className="text-error text-sm font-semibold" aria-hidden="true">
                  *
                </span>
                <span className="sr-only"> ({tCommon('required')})</span>
              </>
            ) : null}
          </legend>
        ) : null}

        {hint ? (
          <p id={hintId} className="text-text-secondary text-sm">
            {hint}
          </p>
        ) : null}

        <RadioGroupPrimitive.Root
          ref={ref}
          required={required}
          aria-labelledby={legendId}
          aria-invalid={error ? true : undefined}
          className={cn(
            variant === 'cards'
              ? options.length === 3
                ? 'grid gap-3 sm:grid-cols-2 lg:grid-cols-3'
                : 'grid gap-3 sm:grid-cols-2'
              : 'flex flex-col gap-2.5',
          )}
          {...props}
        >
          {options.map((option) => {
            const itemId = `${groupId}-${option.value}`;
            const isCard = variant === 'cards';
            return (
              <label
                key={option.value}
                htmlFor={itemId}
                className={cn(
                  'flex min-h-[44px] cursor-pointer items-start gap-3 transition-colors duration-150',
                  isCard &&
                    'border-border-subtle bg-surface hover:border-brand-primary has-[[data-state=checked]]:border-brand-primary has-[[data-state=checked]]:bg-brand-tint/70 rounded-[var(--radius-md)] border-[1.5px] p-4 shadow-[var(--shadow-xs)]',
                  option.disabled && 'cursor-not-allowed opacity-60',
                  error && isCard && 'border-error',
                  hasSuccess && isCard && 'border-success',
                )}
              >
                <RadioGroupPrimitive.Item
                  id={itemId}
                  value={option.value}
                  disabled={option.disabled}
                  className={cn(
                    'bg-surface mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2',
                    'data-[state=checked]:border-brand-primary',
                    error ? 'border-error' : hasSuccess ? 'border-success' : 'border-border-strong',
                  )}
                >
                  <RadioGroupPrimitive.Indicator className="bg-brand-primary h-3 w-3 rounded-full" />
                </RadioGroupPrimitive.Item>
                <span className="min-w-0 flex-1">
                  <span className="text-text-primary block text-base font-semibold">
                    {option.label}
                  </span>
                  {option.description ? (
                    <span className="text-text-secondary mt-0.5 block text-sm">
                      {option.description}
                    </span>
                  ) : null}
                </span>
              </label>
            );
          })}
        </RadioGroupPrimitive.Root>

        <ErrorMessage id={errorId} message={error} />
        {!error && successText ? <FieldSuccessMessage id={successId} message={successText} /> : null}
      </fieldset>
    );
  },
);

RadioGroup.displayName = 'RadioGroup';
export { RadioGroup as Radio };
