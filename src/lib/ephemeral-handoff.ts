/**
 * Pure in-memory ephemeral handoff for demo application navigation (e.g. Track -> Pay,
 * Wizard Confirmation -> Pay, Dashboard -> Print/Pay).
 *
 * Keeps sensitive IDs, verification numbers, and dates completely out of browser URLs,
 * history, referrer headers, and persistent localStorage.
 */

export interface PayHandoffPayload {
  appId?: string;
  kind?: 'birth' | 'death' | 'correction' | 'reprint';
  fee?: number;
  mission?: boolean;
}

export interface PrintHandoffPayload {
  appId?: string;
  type?: 'birth' | 'death' | 'correction' | 'reprint';
}

let pendingPayHandoff: PayHandoffPayload | null = null;
let pendingPrintHandoff: PrintHandoffPayload | null = null;

export function setPayHandoff(payload: PayHandoffPayload): void {
  pendingPayHandoff = { ...payload };
}

export function peekPayHandoff(): PayHandoffPayload | null {
  return pendingPayHandoff;
}

export function clearPayHandoff(): void {
  pendingPayHandoff = null;
}

export function setPrintHandoff(payload: PrintHandoffPayload): void {
  pendingPrintHandoff = { ...payload };
}

export function peekPrintHandoff(): PrintHandoffPayload | null {
  return pendingPrintHandoff;
}

export function clearPrintHandoff(): void {
  pendingPrintHandoff = null;
}
