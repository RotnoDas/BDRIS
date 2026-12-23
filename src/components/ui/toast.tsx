'use client';

import * as React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { FormalMount } from './sovereign-motion';
import { cn } from '@/lib/cn';

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastInput {
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
}

interface ToastRecord extends ToastInput {
  id: string;
}

interface ToastContextValue {
  toast: (input: ToastInput) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

const VARIANT_STYLE: Record<ToastVariant, string> = {
  info: 'border-info-border border-l-info bg-surface text-text-primary',
  success: 'border-success-border border-l-success bg-surface text-text-primary',
  warning: 'border-warning-border border-l-warning bg-surface text-text-primary',
  error: 'border-error-border border-l-error bg-surface text-text-primary',
};

const ICON_COLOR: Record<ToastVariant, string> = {
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
};

const VARIANT_ICON: Record<ToastVariant, React.ComponentType<{ className?: string }>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const t = useTranslations('components.toast');
  const [items, setItems] = React.useState<ToastRecord[]>([]);

  const toast = React.useCallback((input: ToastInput) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setItems((prev) => [...prev.slice(-3), { ...input, id }]);
  }, []);

  const remove = React.useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const value = React.useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      <ToastPrimitive.Provider swipeDirection="right">
        {children}
        {items.map((item) => {
          const variant = item.variant ?? 'info';
          const Icon = VARIANT_ICON[variant];
          return (
            <ToastPrimitive.Root
              key={item.id}
              duration={item.duration ?? 5000}
              onOpenChange={(open) => {
                if (!open) remove(item.id);
              }}
              asChild
            >
              <div>
                <FormalMount
                  variant="mini-bar"
                  triggerKey={item.id}
                  className={cn(
                    'flex items-start gap-3 rounded-[var(--radius-md)] border border-l-4 p-4 shadow-[var(--shadow-md)]',
                    VARIANT_STYLE[variant],
                  )}
                >
                  <Icon
                    className={cn('mt-0.5 h-5 w-5 shrink-0', ICON_COLOR[variant])}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <ToastPrimitive.Title className="text-text-primary text-sm font-semibold">
                      {item.title}
                    </ToastPrimitive.Title>
                    {item.description ? (
                      <ToastPrimitive.Description className="text-text-secondary text-sm">
                        {item.description}
                      </ToastPrimitive.Description>
                    ) : null}
                  </div>
                  <ToastPrimitive.Close
                    aria-label={t('dismiss')}
                    className="text-text-muted hover:bg-surface-subtle hover:text-text-primary flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[6px]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </ToastPrimitive.Close>
                </FormalMount>
              </div>
            </ToastPrimitive.Root>
          );
        })}
        <ToastPrimitive.Viewport className="fixed right-4 bottom-4 z-[60] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2 outline-none" />
      </ToastPrimitive.Provider>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
