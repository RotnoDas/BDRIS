'use client';

import * as React from 'react';
import { AlertTriangle, Check, Clock, CircleDot } from 'lucide-react';
import { cn } from '@/lib/cn';

export type TimelineItemState = 'completed' | 'current' | 'pending' | 'warning';

export interface TimelineEntry {
  id: string;
  title: string;
  description?: string;
  timestamp?: string;
  state: TimelineItemState;
}

export interface TimelineProps {
  items: TimelineEntry[];
  headingAs?: 'h3' | 'h4';
  className?: string;
}

export function Timeline({ items, headingAs = 'h4', className }: TimelineProps) {
  const Heading = headingAs;
  return (
    <ol className={cn('relative space-y-6', className)}>
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <li key={item.id} className="relative flex gap-4">
            {!isLast ? (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute top-9 bottom-[-24px] left-[17px] w-0.5',
                  item.state === 'completed' ? 'bg-brand-primary' : 'bg-border-subtle',
                )}
              />
            ) : null}

            <span
              aria-hidden="true"
              className={cn(
                'relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2',
                item.state === 'completed' && 'border-brand-primary bg-brand-primary text-on-brand',
                item.state === 'current' &&
                  'border-brand-primary bg-brand-tint text-brand-primary ring-brand-tint-border ring-4',
                item.state === 'warning' && 'border-warning bg-warning-bg text-warning',
                item.state === 'pending' && 'border-border-strong bg-surface text-text-secondary',
              )}
            >
              {item.state === 'completed' ? (
                <Check className="h-4 w-4 stroke-[2.75]" />
              ) : item.state === 'current' ? (
                <CircleDot className="h-4 w-4" />
              ) : item.state === 'warning' ? (
                <AlertTriangle className="h-4 w-4" />
              ) : (
                <Clock className="h-4 w-4" />
              )}
            </span>

            <div className="min-w-0 flex-1 pb-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <Heading className="text-text-primary text-base font-semibold">{item.title}</Heading>
                {item.timestamp ? (
                  <time className="text-text-secondary text-sm font-medium tabular-nums">
                    {item.timestamp}
                  </time>
                ) : null}
              </div>
              {item.description ? (
                <p className="text-text-secondary mt-1 text-sm">{item.description}</p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
