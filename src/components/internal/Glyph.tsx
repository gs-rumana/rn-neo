import { memo } from 'react';
import { PixelRatio, StyleSheet, View } from 'react-native';
import type { ColorValue, ViewStyle } from 'react-native';

import { isRTL } from '../../core/a11y/isRTL';

type ChevronName =
  | 'chevron-up'
  | 'chevron-down'
  | 'chevron-start'
  | 'chevron-end';

export type GlyphName = ChevronName | 'plus' | 'minus' | 'close' | 'check';

type GlyphProps = {
  name: GlyphName;
  /** A resolved color, not a theme token. */
  color: ColorValue | undefined;
  size?: number;
};

const ROTATION: Record<ChevronName, number> = {
  'chevron-down': 45,
  'chevron-up': 225,
  'chevron-start': 135,
  'chevron-end': -45,
};

// Which way the turned corner has to move to end up in the middle.
const NUDGE: Record<ChevronName, [x: number, y: number]> = {
  'chevron-down': [0, -1],
  'chevron-up': [0, 1],
  'chevron-start': [1, 0],
  'chevron-end': [-1, 0],
};

/**
 * For a mark drawn with the right and bottom borders of a turned box. React
 * Native swaps the right border with the left one in right-to-left layouts,
 * which would turn the mark by 90°.
 */
export const corner: ViewStyle = { direction: 'ltr' };

/**
 * Small icons made of views, so the library needs no icon font. `start` and
 * `end` point the other way in right-to-left layouts.
 */
const Glyph = memo(function Glyph({ name, color, size = 16 }: GlyphProps) {
  // Browsers floor a border to whole device pixels, so round it first.
  const stroke = PixelRatio.roundToNearestPixel(Math.max(size / 7, 1.5));

  return (
    <View aria-hidden style={[styles.frame, { width: size, height: size }]}>
      {draw(name, color, size, stroke)}
    </View>
  );
});

function draw(
  name: GlyphName,
  color: GlyphProps['color'],
  size: number,
  stroke: number
) {
  if (name === 'check') {
    const short = size * 0.4;
    const box: ViewStyle = {
      width: short,
      height: size * 0.7,
      ...corner,
      borderRightWidth: stroke,
      borderBottomWidth: stroke,
      borderColor: color,
      // Turning the box about its center leaves the visible tick low by this much.
      transform: [
        { translateY: (-(short - stroke) / 2) * Math.SQRT1_2 },
        { rotate: '45deg' },
      ],
    };
    return <View style={box} />;
  }

  if (name === 'plus' || name === 'minus' || name === 'close') {
    const length = PixelRatio.roundToNearestPixel(size * 0.8);
    const bar = { width: length, height: stroke, backgroundColor: color };
    const turned = name === 'close' ? ['45deg', '-45deg'] : ['0deg', '90deg'];

    return (name === 'minus' ? turned.slice(0, 1) : turned).map((rotate) => (
      <View
        key={rotate}
        style={[styles.bar, bar, { transform: [{ rotate }] }]}
      />
    ));
  }

  // The right and bottom borders of a box, turned to point the right way.
  const side = size * 0.5;
  const shift = (side / 2) * Math.SQRT1_2;
  const mirror = isRTL() && NUDGE[name][0] !== 0 ? -1 : 1;
  const [x, y] = NUDGE[name];
  const box: ViewStyle = {
    width: side,
    height: side,
    ...corner,
    borderRightWidth: stroke,
    borderBottomWidth: stroke,
    borderColor: color,
    transform: [
      { translateX: x * shift * mirror },
      { translateY: y * shift },
      { rotate: `${mirror === -1 ? 90 - ROTATION[name] : ROTATION[name]}deg` },
    ],
  };
  return <View style={box} />;
}

export default Glyph;

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    // Presses belong to the button around the glyph.
    pointerEvents: 'none',
  },
  bar: {
    position: 'absolute',
  },
});
