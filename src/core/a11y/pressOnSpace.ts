import { Platform } from 'react-native';

type KeyEvent = {
  key: string;
  repeat?: boolean;
  target: unknown;
  currentTarget: unknown;
  preventDefault: () => void;
};

/**
 * React Native Web presses a `Pressable` on Space only when its role is
 * `button`. Spread this on one with another role, such as
 * `radio` or `menuitem`, to make Space work there too.
 */
export function pressOnSpace(
  press: (event: KeyEvent) => void
): object | undefined {
  if (Platform.OS !== 'web') {
    return undefined;
  }

  return {
    onKeyDown: (event: KeyEvent) => {
      if (event.key !== ' ' || event.target !== event.currentTarget) return;

      // Keeps the page from scrolling.
      event.preventDefault();
      if (!event.repeat) press(event);
    },
  };
}
