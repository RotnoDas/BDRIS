'use client';

import * as React from 'react';
import { FolderSearch } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface EmptyStateProps {
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  actions?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = FolderSearch,
  title,
  description,
  actions,
  className,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        'border-border-strong bg-surface flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed px-6 py-12 text-center',
        className,
      )}
    >
      <div className="bg-brand-tint text-brand-primary mb-4 flex h-14 w-14 items-center justify-center rounded-full">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <h3 className="text-text-primary text-lg font-bold">{title}</h3>
      <p className="text-text-secondary mt-1.5 max-w-[46ch] text-sm leading-relaxed sm:text-base">
        {description}
      </p>
      {actions ? <div className="mt-5 flex flex-wrap justify-center gap-3">{actions}</div> : null}
    </div>
  );
}
