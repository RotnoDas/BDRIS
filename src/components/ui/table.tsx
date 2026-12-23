'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  caption?: string;
}

export function Table({ caption, className, children, ...props }: TableProps) {
  const t = useTranslations('components.table');

  return (
    <div className="w-full space-y-1.5">
      <div className="border-border-subtle bg-surface w-full overflow-hidden rounded-[var(--radius-md)] border shadow-[var(--shadow-xs)]">
        {caption ? (
          <div className="border-border-subtle bg-surface-subtle/75 text-text-secondary border-b px-4 py-3 text-left text-sm font-semibold">
            {caption}
          </div>
        ) : null}
        <div
          className="w-full overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label={caption ?? t('scrollHint')}
        >
          <table
            className={cn('w-full min-w-[540px] border-collapse text-left text-base', className)}
            {...props}
          >
            {caption ? <caption className="sr-only">{caption}</caption> : null}
            {children}
          </table>
        </div>
      </div>
      <p className="text-text-secondary text-xs md:hidden">{t('scrollHint')}</p>
    </div>
  );
}

export function TableHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead
      className={cn('border-border-subtle bg-surface-subtle text-text-primary border-b', className)}
      {...props}
    />
  );
}

export function TableBody({ className, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('divide-border-subtle divide-y', className)} {...props} />;
}

export function TableRow({ className, ...props }: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={cn('hover:bg-brand-tint/35 transition-colors', className)} {...props} />
  );
}

export function TableHead({ className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      scope={props.scope ?? 'col'}
      className={cn('text-text-primary px-4 py-3.5 text-sm font-bold', className)}
      {...props}
    />
  );
}

export function TableCell({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn('text-text-primary px-4 py-3.5 text-sm tabular-nums sm:text-base', className)}
      {...props}
    />
  );
}
