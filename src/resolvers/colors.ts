import { processColor } from 'react-native';

import type { ColorTokens, NeoBgColor, NeoColor } from '../typings';

export function resolveColors(
  value: NeoColor | undefined,
  tokens: ColorTokens
) {
  if (!value) {
    return undefined;
  }

  if (value in tokens) {
    return tokens[value as keyof ColorTokens];
  }

  return value;
}

/* eslint-disable no-bitwise -- processColor packs the channels into one integer. */

/** Black or white, whichever has more contrast with `color`. */
function contrastColor(color: string): NeoColor {
  const argb = processColor(color);

  // Unreadable or mostly see-through: what shows behind the text is the screen.
  if (typeof argb !== 'number' || argb >>> 24 < 128) {
    return 'onBackground';
  }

  const [r, g, b] = [16, 8, 0].map((shift) => {
    const channel = ((argb >>> shift) & 255) / 255;

    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];

  // WCAG relative luminance. Black and white contrast equally at 0.179.
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? '#000000' : '#FFFFFF';
}

/* eslint-enable no-bitwise */

export function resolveColorFromBG(
  value: NeoBgColor,
  tokens: ColorTokens
): NeoColor {
  switch (value) {
    case '':
    case 'background':
    case 'muted':
      return 'onBackground';
    case 'primary':
      return 'onPrimary';
    case 'secondary':
      return 'onSecondary';
    case 'error':
      return 'onError';
    case 'success':
      return 'onSuccess';
    case 'warning':
      return 'onWarning';
    case 'surface':
      return 'onSurface';
    default:
      return contrastColor(resolveColors(value, tokens) ?? '');
  }
}
