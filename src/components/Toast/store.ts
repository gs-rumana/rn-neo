import type { ToastOptions } from '../../typings/components';

export type ToastItem = ToastOptions & { id: string };

// Module state rather than context, so `toast()` works from anywhere — event
// handlers, async code, files with no component in them.
let items: ToastItem[] = [];
let count = 0;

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

function show(title: string | ToastOptions, options?: ToastOptions) {
  const next = typeof title === 'string' ? { ...options, title } : title;
  const id = next.id ?? `neo-toast-${++count}`;

  items = items.some((item) => item.id === id)
    ? items.map((item) => (item.id === id ? { ...next, id } : item))
    : [...items, { ...next, id }];

  emit();

  return id;
}

function dismiss(id?: string) {
  items = id === undefined ? [] : items.filter((item) => item.id !== id);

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
