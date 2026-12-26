'use client';

import * as React from 'react';
import { CheckCircle2, Eye, EyeOff, Loader2, Lock, Mail, Phone, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { ErrorMessage, FieldSuccessMessage } from './error-message';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  success?: boolean | string;
  loading?: boolean;
  startAddon?: React.ReactNode;
  endAddon?: React.ReactNode;
  containerClassName?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      type,
      label,
      hint,
      error,
      success,
      loading = false,
      required,
      disabled,
      startAddon,
      endAddon,
      value,
      defaultValue,
      onChange,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const hintId = hint ? `${inputId}-hint` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;
    const successText = typeof success === 'string' ? success : undefined;
    const successId = !error && successText ? `${inputId}-success` : undefined;
    const describedBy = [hintId, errorId, successId].filter(Boolean).join(' ') || undefined;
    const tCommon = useTranslations('common');

    const innerRef = React.useRef<HTMLInputElement | null>(null);
    const setRefs = React.useCallback(
      (node: HTMLInputElement | null) => {
        innerRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    const [showPassword, setShowPassword] = React.useState(false);
    const [uncontrolledHasVal, setUncontrolledHasVal] = React.useState(() =>
      Boolean(defaultValue !== undefined && String(defaultValue).trim().length > 0),
    );

    const isPassword = type === 'password';
    const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;
    const isDisabled = Boolean(disabled || loading);

    const isFilled =
      value !== undefined ? String(value).trim().length > 0 : uncontrolledHasVal;
    const hasSuccess = !error && Boolean(success);

    const autoIcon = React.useMemo(() => {
      if (startAddon) return startAddon;
      if (type === 'tel') return <Phone className="h-4 w-4" aria-hidden="true" />;
      if (type === 'email') return <Mail className="h-4 w-4" aria-hidden="true" />;
      if (type === 'password') return <Lock className="h-4 w-4" aria-hidden="true" />;
      if (type === 'search') return <Search className="h-4 w-4" aria-hidden="true" />;
      return null;
    }, [startAddon, type]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (value === undefined) {
        setUncontrolledHasVal(e.target.value.trim().length > 0);
      }
      onChange?.(e);
    };

    return (
      <div className={cn('group/field flex min-w-0 flex-col gap-1.5', containerClassName)}>
        {/* Architectural Inset-Label Field Pod */}
        <div
          data-filled={isFilled ? 'true' : undefined}
          data-invalid={error ? 'true' : undefined}
          data-disabled={isDisabled ? 'true' : undefined}
          onClick={(e) => {
            if (isDisabled) return;
            const target = e.target as HTMLElement;
            if (target.closest('button')) return;
            innerRef.current?.focus();
          }}
          className={cn(
            'bdris-inset-pod relative flex min-h-[60px] w-full items-center gap-3 overflow-hidden rounded-[14px] border-[1.5px] px-3.5 py-2',
            !isDisabled && 'cursor-text',
            isDisabled && 'bg-surface-subtle cursor-not-allowed opacity-75 shadow-none',
          )}
        >
          {/* Left interior emerald focus bar */}
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-2.5 bottom-2.5 left-0 w-[3.5px] rounded-r-full opacity-0 transition-opacity duration-150 group-focus-within/field:opacity-100',
              error ? 'bg-error' : 'bg-brand-primary',
            )}
          />

          {autoIcon ? (
            <span
              className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-colors duration-150',
                error
                  ? 'bg-error-bg text-error'
                  : 'bg-brand-tint/90 text-brand-primary group-focus-within/field:bg-brand-primary group-focus-within/field:text-on-brand',
              )}
            >
              {autoIcon}
            </span>
          ) : null}

          <div className="flex min-w-0 flex-1 flex-col justify-center">
            {label ? (
              <label
                htmlFor={inputId}
                className={cn(
                  'flex items-center gap-1 text-[12px] leading-snug font-bold tracking-[0.01em] transition-colors duration-150',
                  error
                    ? 'text-error'
                    : 'text-[#435E54] group-focus-within/field:text-brand-primary [html[data-contrast=high]_&]:text-white',
                )}
              >
                <span className="truncate">{label}</span>
                {required ? (
                  <span className="text-error text-xs leading-none font-bold" aria-hidden="true">
                    *
                  </span>
                ) : null}
                {required ? <span className="sr-only">({tCommon('required')})</span> : null}
              </label>
            ) : null}

            <input
              ref={setRefs}
              id={inputId}
              type={resolvedType}
              name={props.name ?? inputId}
              data-focus-ring="parent"
              required={required}
              disabled={isDisabled}
              value={value}
              defaultValue={defaultValue}
              onChange={handleChange}
              aria-invalid={error ? true : undefined}
              aria-busy={loading || undefined}
              aria-describedby={describedBy}
              className={cn(
                'text-text-primary placeholder:text-text-muted/65 w-full min-w-0 border-0 bg-transparent p-0 text-[15.5px] leading-[1.55] font-semibold outline-none focus:outline-none sm:text-base',
                isDisabled && 'text-text-muted cursor-not-allowed',
                className,
              )}
              {...props}
            />
          </div>

          {endAddon ? (
            <span className="text-text-muted flex shrink-0 items-center">{endAddon}</span>
          ) : isPassword && !isDisabled ? (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              className="text-text-secondary hover:bg-brand-tint hover:text-brand-primary flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[9px] transition-colors"
            >
              {showPassword ? (
                <EyeOff className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Eye className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </button>
          ) : loading ? (
            <span className="text-brand-primary flex shrink-0 items-center">
              <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden="true" />
            </span>
          ) : hasSuccess ? (
            <span className="bdris-check-pop text-success flex shrink-0 items-center">
              <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
          ) : isFilled && !error && !isDisabled ? (
            <span
              aria-hidden="true"
              className="bdris-check-pop bg-brand-primary/80 h-2 w-2 shrink-0 rounded-full"
            />
          ) : null}
        </div>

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
  },
);

Input.displayName = 'Input';
