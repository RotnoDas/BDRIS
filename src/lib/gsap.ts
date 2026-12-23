'use client';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  gsap.defaults({
    ease: 'power3.out',
    duration: 0.34,
  });
}

/**
 * Sovereign Formal GSAP Physics:
 * Restrained institutional curves with crisp deceleration and zero bouncy overshoot.
 */
export const GSAP_EASE = 'power3.out';
export const GSAP_SOFT_EASE = 'power2.out';
export const GSAP_EXIT_EASE = 'power2.in';

export const GSAP_DURATION = {
  micro: 0.18,
  panel: 0.28,
  step: 0.28,
  reveal: 0.46,
  bar: 0.72,
} as const;

/**
 * Honors BOTH OS `prefers-reduced-motion` and the portal's Accessibility Ribbon
 * ("অ্যানিমেশন বন্ধ" / `data-a11y-motion="reduce"`) setting.
 */
export function isFormalMotionReduced(): boolean {
  if (typeof window === 'undefined') return true;
  if (document.documentElement.getAttribute('data-a11y-reduce-motion') === 'true') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

export { gsap, ScrollTrigger, useGSAP };
