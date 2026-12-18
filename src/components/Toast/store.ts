import type { ToastOptions } from '../../typings/components';

export type ToastItem = ToastOptions & {
  id: string;

  /**
   * Bumped on every `toast()` call, including one that reuses an id, so
   * effects can re-run per fire even when the content is identical.
   */
  version: number;
};

type ToasterConfig = { duration: number; max: number };

// Module state rather than context, so `toast()` works from anywhere — event
// handlers, async code, files with no component in them. Timers live here too,
// so toasts expire on schedule whether or not a Toaster is mounted.
let items: ToastItem[] = [];
let count = 0;
let version = 0;

const config: ToasterConfig = { duration: 3000, max: 3 };
const timers = new Map<string, ReturnType<typeof setTimeout>>();

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot() {
  return items;
}

function clearTimer(id: string) {
  clearTimeout(timers.get(id));
  timers.delete(id);
}

function startTimer({ id, duration = config.duration }: ToastItem) {
  clearTimer(id);

  if (duration > 0 && Number.isFinite(duration)) {
    timers.set(
      id,
      setTimeout(() => dismiss(id), duration)
    );
  }
}

// Drops the oldest toasts beyond `max`. Returns whether anything was dropped.
function evict() {
  const overflow = items.length - config.max;

  if (!(overflow > 0)) {
    return false;
  }

  items.slice(0, overflow).forEach((item) => clearTimer(item.id));
  items = items.slice(overflow);

  return true;
}

/**
 * Set by `Toaster` from its props. Internal: not exported from the package.
 */
export function configure(next: Partial<ToasterConfig>) {
  Object.assign(config, next);

  if (evict()) {
    emit();
  }
}

function show(title: string | ToastOptions, options?: ToastOptions) {
  const next = typeof title === 'string' ? { ...options, title } : title;
  const id = next.id ?? `neo-toast-${++count}`;
  const item: ToastItem = { ...next, id, version: ++version };

  items = items.some((existing) => existing.id === id)
    ? items.map((existing) => (existing.id === id ? item : existing))
    : [...items, item];

  startTimer(item);
  evict();
  emit();

  return id;
}

function dismiss(id?: string) {
  if (id === undefined) {
    timers.forEach((timer) => clearTimeout(timer));
    timers.clear();
    items = [];
  } else {
    clearTimer(id);
    items = items.filter((item) => item.id !== id);
  }

  emit();
}

const tinted =
  (backgroundColor: NonNullable<ToastOptions['backgroundColor']>) =>
  (title: string, options?: ToastOptions) =>
    show({ ...options, title, backgroundColor });

/**
 * Shows a toast in the mounted `Toaster` and returns its id.
 *
 * @example toast('Saved')
 * @example toast.error('Upload failed', { description: 'Check your connection.' })
 */
export const toast = Object.assign(show, {
  success: tinted('success'),
  error: tinted('error'),
  warning: tinted('warning'),

  /**
   * Dismisses the toast with this id, or every toast when called without one.
   */
  dismiss,
});
