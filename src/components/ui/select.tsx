'use client';

import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, CheckCircle2, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { ErrorMessage, FieldSuccessMessage } from './error-message';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  success?: boolean | string;
  loading?: boolean;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  className?: string;
  name?: string;
}

export function Select({
  id,
  label,
  hint,
  error,
  success,
  loading = false,
  placeholder,
  required,
  disabled,
  value,
  defaultValue,
  onValueChange,
  options,
  className,
  name,
}: SelectProps) {
  const generatedId = React.useId();
  const selectId = id ?? generatedId;
  const labelId = label ? `${selectId}-label` : undefined;
  const hintId = hint ? `${selectId}-hint` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const successText = typeof success === 'string' ? success : undefined;
  const successId = !error && successText ? `${selectId}-success` : undefined;
  const describedBy = [hintId, errorId, successId].filter(Boolean).join(' ') || undefined;
  const tCommon = useTranslations('common');

  const hasSuccess = !error && Boolean(success);
  const isDisabled = Boolean(disabled || loading);
  const isFilled = Boolean((value ?? defaultValue ?? '').length > 0);

  return (
    <div className={cn('group/field flex min-w-0 flex-col gap-1.5', className)}>
      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={isDisabled}
        name={name ?? selectId}
        required={required}
      >
        <SelectPrimitive.Trigger
          id={selectId}
          data-filled={isFilled ? 'true' : undefined}
          data-invalid={error ? 'true' : undefined}
          data-disabled={isDisabled ? 'true' : undefined}
          aria-labelledby={labelId}
          aria-invalid={error ? true : undefined}
          aria-busy={loading || undefined}
          aria-describedby={describedBy}
          className={cn(
            'bdris-inset-pod group/trig relative flex min-h-[60px] w-full min-w-0 cursor-pointer items-center justify-between gap-2.5 overflow-hidden rounded-[14px] border-[1.5px] px-3.5 py-2 text-left outline-none',
            isDisabled && 'bg-surface-subtle text-text-muted cursor-not-allowed opacity-75 shadow-none',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-2.5 bottom-2.5 left-0 w-[3.5px] rounded-r-full opacity-0 transition-opacity duration-150 group-focus-within/field:opacity-100 group-data-[state=open]/trig:opacity-100',
              error ? 'bg-error' : 'bg-brand-primary',
            )}
          />

          <div className="flex min-w-0 flex-1 flex-col justify-center">
            {label ? (
              <span
                id={labelId}
                className={cn(
                  'flex items-center gap-1 text-[12px] leading-snug font-bold tracking-[0.01em] transition-colors duration-150',
                  error
                    ? 'text-error'
                    : 'text-[#435E54] group-focus-within/field:text-brand-primary group-data-[state=open]/trig:text-brand-primary [html[data-contrast=high]_&]:text-white',
                )}
              >
                <span className="min-w-0 break-words">{label}</span>
                {required ? (
                  <span className="text-error text-xs leading-none font-bold" aria-hidden="true">
                    *
                  </span>
                ) : null}
                {required ? <span className="sr-only">({tCommon('required')})</span> : null}
              </span>
            ) : null}

            <span className="text-text-primary data-[placeholder]:text-text-muted/70 min-w-0 text-[15px] leading-snug font-semibold break-words sm:text-base">
              <SelectPrimitive.Value placeholder={placeholder ?? tCommon('selectOption')} />
            </span>
          </div>

          <span className="flex shrink-0 items-center gap-1.5">
            {loading ? (
              <Loader2 className="text-brand-primary h-4 w-4 animate-spin" aria-hidden="true" />
            ) : hasSuccess ? (
              <CheckCircle2 className="bdris-check-pop text-success h-4 w-4" aria-hidden="true" />
            ) : null}
            <SelectPrimitive.Icon asChild>
              <span className="bg-brand-tint/85 text-brand-primary group-data-[state=open]/trig:bg-brand-primary group-data-[state=open]/trig:text-on-brand flex h-8 w-8 items-center justify-center rounded-[9px] transition-colors duration-150">
                <ChevronDown
                  className="h-4 w-4 shrink-0 transition-transform duration-150 group-data-[state=open]/trig:rotate-180"
                  aria-hidden="true"
                />
              </span>
            </SelectPrimitive.Icon>
          </span>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className="bdris-popover-motion border-brand-tint-border bg-surface text-text-primary z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[14px] border shadow-[0_16px_38px_rgba(0,63,50,0.18)]"
          >
            <SelectPrimitive.ScrollUpButton className="bg-surface text-text-muted flex h-7 cursor-default items-center justify-center">
              <ChevronUp className="h-4 w-4" aria-hidden="true" />
            </SelectPrimitive.ScrollUpButton>
            <SelectPrimitive.Viewport className="p-1.5">
              {options.map((opt) => (
                <SelectPrimitive.Item
                  key={opt.value}
                  value={opt.value}
                  disabled={opt.disabled}
                  className={cn(
                    'text-text-primary relative flex min-h-[44px] cursor-pointer items-center rounded-[9px] py-2 pr-3 pl-9 text-base transition-colors duration-100 outline-none select-none',
                    'data-[highlighted]:bg-brand-tint data-[highlighted]:text-brand-primary',
                    'data-[state=checked]:bg-brand-tint/70 data-[state=checked]:text-brand-primary data-[state=checked]:font-semibold',
                    'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                  )}
                >
                  <span className="absolute left-2.5 flex h-4 w-4 items-center justify-center">
                    <SelectPrimitive.ItemIndicator>
                      <Check
                        className="bdris-check-pop text-brand-primary h-4 w-4 stroke-[2.5]"
                        aria-hidden="true"
                      />
                    </SelectPrimitive.ItemIndicator>
                  </span>
                  <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
            <SelectPrimitive.ScrollDownButton className="bg-surface text-text-muted flex h-7 cursor-default items-center justify-center">
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </SelectPrimitive.ScrollDownButton>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>

      {hint && !error ? (
        <p id={hintId} className="text-text-secondary px-1 text-xs leading-relaxed">
          {hint}
        </p>
      ) : null}

      <ErrorMessage id={errorId} message={error} className="px-1" />
      {!error && successText ? (
        <FieldSuccessMessage id={successId} message={successText} className="px-1" />
      ) : null}
    </div>
  );
}
