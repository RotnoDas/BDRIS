'use client';

import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { AlertCircle, Check, ChevronsUpDown, Search, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export interface ComboboxOption {
  value: string;
  label: string;
  keywords?: string;
}

export interface ComboboxProps {
  id?: string;
  label?: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  required?: boolean;
  disabled?: boolean;
  value?: string;
  onValueChange?: (value: string) => void;
  options: ComboboxOption[];
  className?: string;
}

export function Combobox({
  id,
  label,
  hint,
  error,
  placeholder,
  searchPlaceholder,
  required,
  disabled,
  value,
  onValueChange,
  options,
  className,
}: ComboboxProps) {
  const generatedId = React.useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;
  const hintId = hint ? `${triggerId}-hint` : undefined;
  const errorId = error ? `${triggerId}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const t = useTranslations('components.combobox');
  const tCommon = useTranslations('common');

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [internalValue, setInternalValue] = React.useState('');
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const selectedValue = value !== undefined ? value : internalValue;
  const selectedOption = options.find((opt) => opt.value === selectedValue);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.keywords && opt.keywords.toLowerCase().includes(q)),
    );
  }, [options, query]);

  const handleSelect = (nextValue: string) => {
    if (value === undefined) setInternalValue(nextValue);
    onValueChange?.(nextValue);
    setOpen(false);
    setQuery('');
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (value === undefined) setInternalValue('');
    onValueChange?.('');
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setActiveIndex(0);
    }
  };

  React.useEffect(() => {
    if (open) {
      const timer = window.setTimeout(() => searchInputRef.current?.focus(), 20);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [open]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
      );
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      handleSelect(filtered[activeIndex].value);
    }
  };

  return (
    <div className={cn('group/field flex min-w-0 flex-col gap-1.5', className)}>
      {label ? (
        <label
          htmlFor={triggerId}
          className={cn(
            'text-text-primary flex flex-wrap items-baseline gap-1.5 text-[15px] leading-snug font-semibold transition-colors duration-150 sm:text-base',
            error
              ? 'text-error'
              : 'group-focus-within/field:text-brand-primary [html[data-contrast=high]_&]:group-focus-within/field:text-white',
          )}
        >
          <span>{label}</span>
          {required ? (
            <span className="text-error text-sm font-bold" aria-hidden="true">
              *
            </span>
          ) : null}
          {required ? <span className="sr-only">({tCommon('required')})</span> : null}
        </label>
      ) : null}

      {hint ? (
        <p id={hintId} className="text-text-secondary text-xs leading-relaxed sm:text-sm">
          {hint}
        </p>
      ) : null}

      <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        <div className="relative flex items-center">
          <PopoverPrimitive.Trigger asChild>
            <button
              id={triggerId}
              data-form-control="true"
              data-filled={selectedOption ? 'true' : undefined}
              type="button"
              role="combobox"
              aria-expanded={open}
              aria-controls={listboxId}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              disabled={disabled}
              className={cn(
                'bdris-field-well flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-2 rounded-[12px] border-[1.5px] px-4 py-3 text-left text-base',
                'transition-[border-color,box-shadow,background-color] duration-150',
                selectedOption ? 'text-text-primary font-medium' : 'text-text-muted/75',
                error && 'border-error bg-error-bg/35',
                disabled && 'bg-surface-subtle cursor-not-allowed opacity-75 shadow-none',
                selectedOption && !disabled && 'pr-16',
              )}
            >
              <span className="truncate">
                {selectedOption ? selectedOption.label : (placeholder ?? t('placeholder'))}
              </span>
              <span className="bg-brand-tint/75 text-brand-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px]">
                <ChevronsUpDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </span>
            </button>
          </PopoverPrimitive.Trigger>

          {selectedOption && !disabled ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label={t('clearAria')}
              className="text-text-muted hover:bg-surface-subtle hover:text-text-primary absolute right-9 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={6}
            className="bdris-popover-motion border-brand-tint-border bg-surface text-text-primary z-50 w-[var(--radix-popover-trigger-width)] rounded-[12px] border p-2 shadow-[0_12px_30px_rgba(0,63,50,0.14)]"
          >
            <div className="relative mb-2 flex items-center">
              <Search
                className="text-text-muted pointer-events-none absolute left-3 h-4 w-4"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                id={`${triggerId}-search`}
                name={`${triggerId}-search`}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder ?? t('searchPlaceholder')}
                aria-label={searchPlaceholder ?? t('searchPlaceholder')}
                aria-controls={listboxId}
                aria-activedescendant={
                  filtered[activeIndex] ? `${listboxId}-opt-${activeIndex}` : undefined
                }
                className="border-border-subtle bg-canvas text-text-primary placeholder:text-text-muted min-h-[42px] w-full rounded-[var(--radius-sm)] border py-2 pr-3 pl-9 text-sm"
              />
            </div>

            <div
              id={listboxId}
              role="listbox"
              aria-label={label ?? t('placeholder')}
              className="max-h-60 overflow-y-auto py-1"
            >
              {filtered.length === 0 ? (
                <div className="text-text-muted px-3 py-4 text-center text-sm">{t('empty')}</div>
              ) : (
                filtered.map((opt, idx) => {
                  const isSelected = opt.value === selectedValue;
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={opt.value}
                      id={`${listboxId}-opt-${idx}`}
                      role="option"
                      tabIndex={-1}
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelect(opt.value)}
                      className={cn(
                        'flex min-h-[44px] cursor-pointer items-center justify-between gap-2 rounded-[6px] px-3 py-2 text-base',
                        isActive &&
                          'bg-brand-tint text-brand-dark [[data-contrast=high]_&]:text-brand-primary',
                        isSelected && 'font-semibold',
                      )}
                    >
                      <span className="truncate">{opt.label}</span>
                      {isSelected ? (
                        <Check className="text-brand-primary h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>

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
