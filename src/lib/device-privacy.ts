'use client';

import * as React from 'react';

/**
 * Single Source of Truth for Device Privacy Mode (Personal vs Shared Device)
 * --------------------------------------------------------------------------
 * Shared across all registration wizards, document checklists, privacy banners,
 * and demo submission history so storage behavior and UI guidance never contradict.
 *
 * Security & privacy invariants:
 * - Switching to 'shared' mode NEVER deletes or overwrites existing personal drafts
 *   in localStorage; it suppresses reading/exposing them and prevents persisting any
 *   new sensitive form data, uploaded documents, or OTPs.
 * - Even in 'personal' mode, OTP codes and uploaded document metadata are stripped
 *   before saving drafts locally.
 */

export type DevicePrivacyMode = 'personal' | 'shared';

const DEVICE_MODE_SESSION_KEY = 'bdris.devicePrivacyMode.v1';
const deviceModeListeners = new Set<() => void>();

export function subscribeDevicePrivacyMode(listener: () => void): () => void {
  deviceModeListeners.add(listener);
  return () => {
    deviceModeListeners.delete(listener);
  };
}

export function getDevicePrivacyMode(): DevicePrivacyMode {
  if (typeof window === 'undefined') return 'personal';
  try {
    return window.sessionStorage.getItem(DEVICE_MODE_SESSION_KEY) === 'shared'
      ? 'shared'
      : 'personal';
  } catch {
    return 'personal';
  }
}

export function setDevicePrivacyMode(next: DevicePrivacyMode): void {
  if (typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(DEVICE_MODE_SESSION_KEY, next);
    } catch {
      // Ignore restricted sessionStorage environments
    }
  }
  for (const listener of deviceModeListeners) listener();
}

export function useDevicePrivacyMode(): DevicePrivacyMode {
  return React.useSyncExternalStore(
    subscribeDevicePrivacyMode,
    getDevicePrivacyMode,
    (): DevicePrivacyMode => 'personal',
  );
}

/**
 * Strip transient sensitive items (OTPs and uploaded documents) prior to any local draft write
 * so verification codes and uploaded files are never stored in browser storage.
 */
export function stripSensitiveDraftFields<TData>(data: TData): TData {
  if (!data || typeof data !== 'object') return data;
  const copy = { ...(data as Record<string, unknown>) };
  if ('otpCode' in copy) copy.otpCode = '';
  if ('otpVerified' in copy) copy.otpVerified = false;
  if ('documents' in copy && Array.isArray(copy.documents)) copy.documents = [];
  return copy as TData;
}
