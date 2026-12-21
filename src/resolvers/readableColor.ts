import { processColor } from 'react-native';

import { resolveColors } from './colors';

import type { ColorTokens, NeoBgColor, NeoColor } from '../typings';

type RGB = [r: number, g: number, b: number];

// WCAG AA for normal text.
const MIN_CONTRAST = 4.5;

/* eslint-disable no-bitwise -- processColor packs the channels into one integer. */

/** `undefined` for a color that is unreadable or mostly see-through. */
function toRGB(color: string | undefined): RGB | undefined {
  const argb = processColor(color);

  if (typeof argb !== 'number' || argb >>> 24 < 128) {
    return undefined;
  }

  return [(argb >>> 16) & 255, (argb >>> 8) & 255, argb & 255];
}

/* eslint-enable no-bitwise */

function luminance(color: RGB) {
  const [r, g, b] = color.map((value) => {
    const channel = value / 255;

    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  }) as RGB;

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: number, b: number) {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/**
 * `value` as a text color that can be read on every one of `backgrounds`. Theme
 * colors such as `error` are picked to be filled in, and are too close to some
 * backgrounds as text: `#CC0000` on the dark theme's `#111111` has a contrast
 * of about 3 to 1. Such a color is mixed with white, or with black on a light
 * background, in small steps until it has enough contrast. A color that is
 * readable already comes back unchanged.
 */
export function readableColor(
  value: NeoColor,
  backgrounds: NeoBgColor[],
  tokens: ColorTokens
): string {
  const color = resolveColors(value, tokens) ?? tokens.onBackground;
  const rgb = toRGB(color);

  const behind = backgrounds
    // Behind a see-through background is the screen.
    .map(
      (name) => toRGB(resolveColors(name, tokens)) ?? toRGB(tokens.background)
    )
    .filter((background) => background !== undefined)
    .map(luminance);

  if (!rgb || behind[0] === undefined) {
    return color;
  }

  // Black and white contrast equally with a luminance of 0.179.
  const light = behind[0] > 0.179;
  const target = light ? 0 : 255;
  // No color can be read on both a light and a dark background. The first counts.
  const checked = behind.filter((background) => background > 0.179 === light);

  for (let mix = 0; mix < 1; mix += 0.05) {
    const mixed = rgb.map((channel) =>
      Math.round(channel + (target - channel) * mix)
    ) as RGB;
    const own = luminance(mixed);

    if (checked.every((other) => contrast(own, other) >= MIN_CONTRAST)) {
      return mix === 0 ? color : `rgb(${mixed.join(', ')})`;
    }
  }

  return light ? '#000000' : '#FFFFFF';
}
