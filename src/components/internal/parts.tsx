import { Children, type ReactNode } from 'react';
import {
  type ColorValue,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import Text from '../Text';

import { fill } from '../../core/styles/fill';

import type { TextProps } from '../../typings/components';

/**
 * Bare strings must sit inside Text on native. Adjacent ones share one Text, so
 * `{count} items` stays one line. Space between two elements is dropped, or it
 * would take up a line of its own.
 */
export function wrapText(children: ReactNode, textProps: TextProps) {
  const nodes: ReactNode[] = [];
  let run = '';

  const flush = () => {
    const text = run.trim();
    run = '';

    if (!text) return;
    nodes.push(
      <Text key={`text-${nodes.length}`} {...textProps}>
        {text}
      </Text>
    );
  };

  Children.toArray(children).forEach((child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      run += child;
    } else {
      flush();
      nodes.push(child);
    }
  });
  flush();

  return nodes;
}

/**
 * A `full` radius would cut off the text in the corners of a box several rows
 * high. This still makes a single row look like a pill.
 */
export const capRadius = ({ borderRadius }: ViewStyle) =>
  Math.min(Number(borderRadius ?? 0), 24);

/** Flat tint over a pressed row. It works on any background and leaves the content as it is. */
export function PressedTint({
  color,
  radius,
}: {
  /** Resolved text color of the row. */
  color: ColorValue | undefined;
  radius?: number;
}) {
  return (
    <View
      aria-hidden
      style={[styles.tint, { backgroundColor: color, borderRadius: radius }]}
    />
  );
}

const styles = StyleSheet.create({
  tint: {
    ...fill,
    opacity: 0.15,
    pointerEvents: 'none',
  },
});
