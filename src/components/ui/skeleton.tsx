import * as React from 'react';
import { cn } from '@/lib/cn';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'rect' | 'circle';
}

export function Skeleton({ variant = 'rect', className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'bg-border-subtle/75 animate-pulse motion-reduce:animate-none',
        variant === 'text' && 'h-4 rounded-[4px]',
        variant === 'rect' && 'rounded-[var(--radius-sm)]',
        variant === 'circle' && 'rounded-full',
        className,
      )}
      {...props}
    />
  );
}
