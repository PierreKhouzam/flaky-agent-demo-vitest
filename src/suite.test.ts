// Demo: debounce and animation timing flakiness patterns for FLAKY-AGENT
import { test, expect, vi } from 'vitest';

function debounce<T extends (...args: unknown[]) => void>(fn: T, delayMs: number): T {
  let timer: ReturnType<typeof setTimeout> | null = null;
  return function (...args: unknown[]) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delayMs);
  } as T;
}

function animateValue(
  _from: number,
  to: number,
  durationMs: number,
  onComplete: (value: number) => void
): void {
  const start = Date.now();
  function tick() {
    const elapsed = Date.now() - start;
    if (elapsed >= durationMs) {
      onComplete(to);
    } else {
      setTimeout(tick, 16);
    }
  }
  setTimeout(tick, 16);
}

// BROKEN: debounce delay 500ms far exceeds 200ms deadline — always fails
test('search input debounces within 200ms', () =>
  new Promise<void>((resolve, reject) => {
    const handler = vi.fn();
    const search = debounce(handler, 500);
    search('query');
    setTimeout(() => {
      try {
        expect(handler).toHaveBeenCalledOnce();
        resolve();
      } catch (e) {
        reject(e);
      }
    }, 200);
  }));

// FLAKY: debounce 300ms, wait 302ms — real timer jitter causes ~30% failure
test('autocomplete debounce fires after ~300ms', () =>
  new Promise<void>((resolve, reject) => {
    const handler = vi.fn();
    const search = debounce(handler, 300);
    search('au');
    setTimeout(() => {
      try {
        expect(handler).toHaveBeenCalledOnce();
        resolve();
      } catch (e) {
        reject(e);
      }
    }, 302);
  }));

// FLAKY: 150ms debounce, check at 153ms — jitter causes intermittent failure
test('window resize handler debounces at 150ms boundary', () =>
  new Promise<void>((resolve, reject) => {
    const handler = vi.fn();
    const onResize = debounce(handler, 150);
    for (let i = 0; i < 10; i++) onResize();
    setTimeout(() => {
      try {
        expect(handler).toHaveBeenCalledOnce();
        resolve();
      } catch (e) {
        reject(e);
      }
    }, 153);
  }));

// STABLE: generous 200ms deadline for 100ms debounce
test('debounce cancels previous call correctly', () =>
  new Promise<void>((resolve, reject) => {
    const handler = vi.fn();
    const fn = debounce(handler, 100);
    fn('first');
    fn('second');
    setTimeout(() => {
      try {
        expect(handler).toHaveBeenCalledTimes(1);
        resolve();
      } catch (e) {
        reject(e);
      }
    }, 200);
  }));

// STABLE: 500ms deadline for 50ms animation
test('animation completes within generous deadline', () =>
  new Promise<void>((resolve, reject) => {
    animateValue(0, 100, 50, value => {
      try {
        expect(value).toBe(100);
        resolve();
      } catch (e) {
        reject(e);
      }
    });
    setTimeout(() => reject(new Error('animation did not complete within 500ms')), 500);
  }));
