import { I18nManager, Platform } from 'react-native';

type Page = {
  document?: { documentElement: { dir: string } };
  getComputedStyle: (element: unknown) => { direction: string };
};

/**
 * Whether the layout is right-to-left. On web that comes from the page, which
 * `I18nManager` doesn't know about. Pass the element there when it is mounted,
 * as part of a page can have its own direction.
 */
export function isRTL(element?: unknown) {
  if (Platform.OS !== 'web') return I18nManager.isRTL;

  const page = globalThis as unknown as Page;

  return element
    ? page.getComputedStyle(element).direction === 'rtl'
    : page.document?.documentElement.dir === 'rtl';
}

/** Keeps the sign of a number in front of it in right-to-left layouts. */
export function leftToRight(text: string) {
  // An invisible left-to-right mark.
  return isRTL() ? `\u200E${text}` : text;
}
