'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

export const buttonVariants = cva(
  [
    'inline-flex max-w-full items-center justify-center gap-2 text-center font-semibold [&_svg]:shrink-0',
    'rounded-[var(--radius-sm)] transition-[background-color,border-color,color,box-shadow,transform] duration-150 active:scale-[0.985]',
    'disabled:pointer-events-none disabled:opacity-55',
    'cursor-pointer select-none',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-brand-primary text-on-brand border border-transparent hover:bg-brand-dark shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:hover:bg-white [html[data-contrast=high]_&]:hover:text-[#080D0B]',
        secondary:
          'bg-brand-tint text-brand-primary border border-brand-tint-border hover:bg-brand-tint-border/55 [html[data-contrast=high]_&]:border-brand-primary',
        success:
          'bg-brand-secondary text-white border border-transparent hover:bg-brand-primary shadow-[var(--shadow-xs)] [html[data-contrast=high]_&]:bg-brand-primary [html[data-contrast=high]_&]:text-[#080D0B]',
        outline:
          'bg-surface text-text-primary border-[1.5px] border-border-strong hover:bg-surface-subtle hover:border-brand-primary',
        ghost:
          'bg-transparent text-text-primary border border-transparent hover:bg-surface-subtle hover:text-brand-primary',
        destructive:
          'bg-accent-red text-white border border-transparent hover:bg-error [html[data-contrast=high]_&]:bg-error [html[data-contrast=high]_&]:text-[#080D0B]',
        link: 'bg-transparent text-brand-primary underline underline-offset-4 hover:text-brand-secondary px-1 min-h-[44px] active:scale-100',
      },
      size: {
        sm: 'min-h-[44px] px-3.5 py-2 text-sm',
        md: 'min-h-[48px] px-5 py-2.5 text-base',
        lg: 'min-h-[52px] px-6 py-3 text-base',
        icon: 'min-h-[44px] min-w-[44px] p-2.5',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, asChild = false, loading = false, disabled, children, ...props },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';

    if (asChild) {
      return (
        <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props}>
          {children}
        </Comp>
      );
    }

    return (
      <Comp
        ref={ref}
        type={props.type ?? 'button'}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" /> : null}
        {children}
      </Comp>
    );
  },
);

Button.displayName = 'Button';
