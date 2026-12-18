'use client';

import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { AlertCircle, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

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
  const hintId = hint ? `${selectId}-hint` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;
  const tCommon = useTranslations('common');

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {label ? (
        <label
          htmlFor={selectId}
          className="text-text-primary flex flex-wrap items-baseline gap-1.5 text-base font-semibold"
        >
          <span>{label}</span>
          {required ? (
            <span className="text-error text-sm font-semibold" aria-hidden="true">
              *
            </span>
          ) : null}
          {required ? <span className="sr-only">({tCommon('required')})</span> : null}
        </label>
      ) : null}

      {hint ? (
        <p id={hintId} className="text-text-muted text-sm">
          {hint}
        </p>
      ) : null}

      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        disabled={disabled}
        name={name ?? selectId}
        required={required}
      >
        <SelectPrimitive.Trigger
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            'bg-surface text-text-primary flex min-h-[48px] w-full min-w-0 items-center justify-between gap-2 rounded-[var(--radius-sm)] border-[1.5px] px-4 py-2.5 text-left text-base',
            'data-[placeholder]:text-text-muted transition-colors duration-150',
            error
              ? 'border-error bg-error-bg/40'
              : 'border-border-strong hover:border-brand-primary',
            disabled && 'bg-surface-subtle text-text-muted cursor-not-allowed opacity-75',
          )}
        >
          <span className="min-w-0 flex-1 truncate">
            <SelectPrimitive.Value placeholder={placeholder ?? tCommon('selectOption')} />
          </span>
          <SelectPrimitive.Icon asChild>
            <ChevronDown className="text-text-secondary h-5 w-5 shrink-0" aria-hidden="true" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className="border-border-subtle bg-surface text-text-primary z-50 max-h-72 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-[var(--radius-md)] border shadow-[var(--shadow-md)]"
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
                    'text-text-primary relative flex min-h-[44px] cursor-pointer items-center rounded-[6px] py-2 pr-3 pl-9 text-base outline-none select-none',
                    'data-[highlighted]:bg-brand-tint data-[highlighted]:text-brand-dark [html[data-contrast=high]_&]:data-[highlighted]:text-brand-primary',
                    'data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
                  )}
                >
                  <span className="absolute left-2.5 flex h-4 w-4 items-center justify-center">
                    <SelectPrimitive.ItemIndicator>
                      <Check className="text-brand-primary h-4 w-4" aria-hidden="true" />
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
    </div>
  );
}
