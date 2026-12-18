'use client';

import * as React from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { AlertCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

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
  options: RadioOption[];
  variant?: 'list' | 'cards';
}

export const RadioGroup = React.forwardRef<
  React.ElementRef<typeof RadioGroupPrimitive.Root>,
  RadioGroupProps
>(({ legend, hint, error, required, options, variant = 'list', className, ...props }, ref) => {
  const groupId = React.useId();
  const legendId = legend ? `${groupId}-legend` : undefined;
  const hintId = hint ? `${groupId}-hint` : undefined;
  const errorId = error ? `${groupId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const tCommon = useTranslations('common');

  return (
    <fieldset className={cn('flex flex-col gap-2', className)} aria-describedby={describedBy}>
      {legend ? (
        <legend
          id={legendId}
          className="text-text-primary mb-1 flex flex-wrap items-baseline gap-1.5 text-base font-semibold"
        >
          <span>{legend}</span>
          {required ? (
            <span className="text-error text-sm font-semibold" aria-hidden="true">
              *
            </span>
          ) : null}
          {required ? <span className="sr-only">({tCommon('required')})</span> : null}
        </legend>
      ) : null}

      {hint ? (
        <p id={hintId} className="text-text-muted text-sm">
          {hint}
        </p>
      ) : null}

      <RadioGroupPrimitive.Root
        ref={ref}
        required={required}
        aria-labelledby={legendId}
        aria-invalid={error ? true : undefined}
        className={cn(variant === 'cards' ? 'grid gap-3 sm:grid-cols-2' : 'flex flex-col gap-2.5')}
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
                  'border-border-subtle bg-surface hover:border-brand-primary has-[[data-state=checked]]:border-brand-primary has-[[data-state=checked]]:bg-brand-tint/60 rounded-[var(--radius-md)] border-[1.5px] p-4',
                option.disabled && 'cursor-not-allowed opacity-60',
                error && isCard && 'border-error',
              )}
            >
              <RadioGroupPrimitive.Item
                id={itemId}
                value={option.value}
                disabled={option.disabled}
                className={cn(
                  'bg-surface mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2',
                  'data-[state=checked]:border-brand-primary',
                  error ? 'border-error' : 'border-border-strong',
                )}
              >
                <RadioGroupPrimitive.Indicator className="bg-brand-primary h-3 w-3 rounded-full" />
              </RadioGroupPrimitive.Item>
              <span className="min-w-0 flex-1">
                <span className="text-text-primary block text-base font-medium">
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

      {error ? (
        <p
          id={errorId}
          role="alert"
          className="text-error flex items-start gap-1.5 text-sm font-medium"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
    </fieldset>
  );
});

RadioGroup.displayName = 'RadioGroup';
export { RadioGroup as Radio };
