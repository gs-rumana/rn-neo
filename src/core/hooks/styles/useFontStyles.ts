import { useMemo } from 'react';
import type { TextStyle } from 'react-native';

import { useNeo } from '../../hooks/useNeo';

import { resolveColors } from '../../../resolvers/colors';
import { resolveFontSize } from '../../../resolvers/text';

import type { FontProps } from '../../../typings';

// One system font serves every weight token, so the weight has to be set as well.
// A custom font has its own family per weight, and a weight on top of that would
// make Android thicken it a second time.
const SYSTEM_WEIGHTS = { normal: '400', medium: '500', bold: '700' } as const;

export function useFontStyles(props: FontProps): TextStyle {
  const { theme, config } = useNeo();

  return useMemo(() => {
    const fontFamily =
      props.fontFamily ?? config.fonts[props.fontWeight ?? 'normal'];

    return {
      fontFamily,

      ...(props.fontWeight &&
        fontFamily === 'System' && {
          fontWeight: SYSTEM_WEIGHTS[props.fontWeight],
        }),

      fontSize: resolveFontSize(props.fontSize, config.fontSize),

      color: resolveColors(props.textColor ?? 'onBackground', theme.colors),
    };
  }, [
    props.fontFamily,
    props.fontSize,
    props.fontWeight,
    props.textColor,

    config.fonts,
    config.fontSize,

    theme.colors,
  ]);
}
