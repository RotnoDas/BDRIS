'use client';

import * as React from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { Check } from 'lucide-react';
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
      <fieldset
        className={cn('flex min-w-0 max-w-full flex-col gap-2', className)}
        aria-describedby={describedBy}
      >
        {legend ? (
          <legend
            id={legendId}
            className="text-text-primary mb-1 block min-w-0 text-base leading-snug font-semibold break-words"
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
                  'group/radio relative flex min-h-[52px] min-w-0 cursor-pointer items-start gap-3 overflow-hidden transition-[border-color,background-color,box-shadow,transform] duration-150 sm:gap-3.5',
                  isCard
                    ? 'border-[#CBE0D8] bg-[#F2F7F5] hover:border-brand-primary hover:bg-surface hover:-translate-y-0.5 hover:shadow-[0_6px_18px_-4px_rgba(0,63,50,0.1)] has-[[data-state=checked]]:border-brand-primary has-[[data-state=checked]]:bg-surface has-[[data-state=checked]]:shadow-[0_8px_24px_-6px_rgba(0,88,68,0.18)] has-[[data-state=checked]]:ring-1 has-[[data-state=checked]]:ring-brand-primary/35 rounded-[14px] border-[1.5px] p-3.5 sm:p-4 [html[data-contrast=high]_&]:border-white [html[data-contrast=high]_&]:bg-[#101916]'
                    : 'hover:bg-[#EDF5F1] has-[[data-state=checked]]:bg-brand-tint/65 rounded-[10px] px-3 py-2.5',
                  option.disabled && 'cursor-not-allowed opacity-60 hover:translate-y-0 hover:shadow-none',
                  error && isCard && 'border-error',
                  hasSuccess && isCard && 'border-success',
                )}
              >
                {/* Top Sovereign Emerald Ribbon Highlight when Selected (Cards Variant) */}
                {isCard ? (
                  <span
                    aria-hidden="true"
                    className="bg-brand-primary pointer-events-none absolute top-0 right-0 left-0 h-[3px] opacity-0 transition-opacity duration-150 group-has-[[data-state=checked]]/radio:opacity-100"
                  />
                ) : null}

                <RadioGroupPrimitive.Item
                  id={itemId}
                  value={option.value}
                  disabled={option.disabled}
                  className={cn(
                    'bg-surface mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-[border-color,background-color,box-shadow] duration-150',
                    'data-[state=checked]:border-brand-primary data-[state=checked]:bg-brand-primary data-[state=checked]:text-on-brand data-[state=checked]:shadow-[0_2px_8px_rgba(0,88,68,0.28)]',
                    error
                      ? 'border-error'
                      : hasSuccess
                        ? 'border-success'
                        : 'border-[#9FBDB2] group-hover/radio:border-brand-primary',
                  )}
                >
                  <RadioGroupPrimitive.Indicator className="bdris-check-pop flex items-center justify-center">
                    <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                  </RadioGroupPrimitive.Indicator>
                </RadioGroupPrimitive.Item>
                <span className="min-w-0 flex-1">
                  <span className="text-text-primary group-has-[[data-state=checked]]/radio:text-brand-primary block text-[15px] leading-snug font-bold transition-colors sm:text-base [html[data-contrast=high]_&]:group-has-[[data-state=checked]]/radio:text-white">
                    {option.label}
                  </span>
                  {option.description ? (
                    <span className="text-text-secondary mt-1 block text-xs leading-relaxed sm:text-sm">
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
