import {
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';

import { isRTL } from './isRTL';

import type { PressableRef } from '../../components/Pressable';

type Value = string | number;

type RadioItem = {
  value: Value;
  disabled: boolean;
  node: PressableRef | null;
};

type KeyEvent = {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  target: unknown;
  preventDefault: () => void;
};

/** The parts of a DOM element used here. The library has no DOM types. */
type Element = {
  compareDocumentPosition: (other: unknown) => number;
};

const FOLLOWS = 4; // Node.DOCUMENT_POSITION_FOLLOWING

const inDocumentOrder = (items: RadioItem[]) =>
  [...items].sort((a, b) => {
    const position = (a.node as unknown as Element).compareDocumentPosition(
      b.node
    );

    // eslint-disable-next-line no-bitwise -- the position is a bit mask.
    return position & FOLLOWS ? -1 : 1;
  });

export type RadioKeys = {
  /** The item that Tab reaches. Always `undefined` on native. */
  tabStop: Value | undefined;
  register: (item: RadioItem) => () => void;
  /** Goes on the element with the `radiogroup` role. */
  groupProps: object | undefined;
};

/**
 * Keyboard use of a group of radios on web: Tab reaches one of them, and the
 * arrow keys move the focus and the selection together.
 */
export function useRadioKeys(
  value: Value | null | undefined,
  select: (value: Value) => void
): RadioKeys {
  const [items, setItems] = useState<RadioItem[]>([]);

  const register = useCallback((item: RadioItem) => {
    setItems((current) => inDocumentOrder([...current, item]));

    return () =>
      setItems((current) => current.filter((other) => other !== item));
  }, []);

  const enabled = items.filter((item) => !item.disabled);
  const tabStop = (enabled.find((item) => item.value === value) ?? enabled[0])
    ?.value;

  const handleKeyDown = (event: KeyEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const radios = inDocumentOrder(enabled);
    const index = radios.findIndex((item) => item.node === event.target);

    if (index === -1) return;

    const rtl = isRTL(event.target);

    const step = {
      ArrowDown: 1,
      ArrowUp: -1,
      ArrowRight: rtl ? -1 : 1,
      ArrowLeft: rtl ? 1 : -1,
    }[event.key];

    if (step === undefined) return;

    event.preventDefault();

    const next = radios[(index + step + radios.length) % radios.length];

    if (next) {
      next.node?.focus();
      select(next.value);
    }
  };

  return {
    tabStop,
    register,
    groupProps:
      Platform.OS === 'web' ? { onKeyDown: handleKeyDown } : undefined,
  };
}

/** Adds one radio to the group and returns the props its pressable needs. */
export function useRadioKeysItem(
  keys: Pick<RadioKeys, 'tabStop' | 'register'> | undefined,
  value: Value,
  disabled: boolean,
  node: RefObject<PressableRef | null>
) {
  const register = Platform.OS === 'web' ? keys?.register : undefined;

  useEffect(
    () => register?.({ value, disabled, node: node.current }),
    [register, value, disabled, node]
  );

  const tabIndex: 0 | -1 = keys?.tabStop === value ? 0 : -1;

  return useMemo(
    () => (register ? { tabIndex } : undefined),
    [register, tabIndex]
  );
}
