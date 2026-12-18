import * as React from 'react';

export interface DemoPaymentRecord {
  applicationId: string;
  kind: 'birth' | 'death';
  amountBdt: number;
  isMission: boolean;
  paid: boolean;
  receiptId?: string;
  paidAt?: string;
  method?: string;
}

const PAYMENTS_KEY = 'bdris.demoPayments.v1';
const paymentListeners = new Set<() => void>();

export function getDemoPayment(applicationId: string): DemoPaymentRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PAYMENTS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, DemoPaymentRecord>;
    return map[applicationId] ?? null;
  } catch {
    return null;
  }
}

export function saveDemoPayment(record: DemoPaymentRecord): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(PAYMENTS_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, DemoPaymentRecord>) : {};
    map[record.applicationId] = record;
    window.localStorage.setItem(PAYMENTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
  for (const listener of paymentListeners) listener();
}

function subscribePayments(listener: () => void): () => void {
  paymentListeners.add(listener);
  return () => paymentListeners.delete(listener);
}

export function useIsDemoPaid(applicationId: string): boolean {
  return React.useSyncExternalStore(
    subscribePayments,
    () => Boolean(getDemoPayment(applicationId)?.paid),
    () => false,
  );
}
