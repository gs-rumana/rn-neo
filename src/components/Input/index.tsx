import { type ComponentRef, forwardRef, memo, useMemo, useState } from 'react';
import {
  type FocusEvent,
  Platform,
  StyleSheet,
  TextInput,
  type TextStyle,
} from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { useNeo } from '../../core/hooks/useNeo';
import { useBackgroundStyles } from '../../core/hooks/styles/useBackgroundStyles';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { useFontStyles } from '../../core/hooks/styles/useFontStyles';
import { useShadowStyles } from '../../core/hooks/styles/useShadowStyles';
import { useSpacingStyles } from '../../core/hooks/styles/useSpacingStyles';

import { resolveColors } from '../../resolvers/colors';

import type { InputProps } from '../../typings/components';

const isAndroid = Platform.OS === 'android';

/**
 * Whenever its shadow changes, Android gives a text input new padding of its
 * own. React Native only puts the real padding back when that changed as well,
 * so with every new shadow this moves it by too little to see.
 */
function useKeepPadding(style: TextStyle): TextStyle | undefined {
  // What Android draws the background from.
  const paint = JSON.stringify([
    style.boxShadow,
    style.backgroundColor,
    style.borderWidth,
    style.outlineWidth,
  ]);

  const [last, setLast] = useState({ paint, nudge: 0 });

  // Set while rendering, so both changes reach Android in the same update.
  if (isAndroid && last.paint !== paint) {
    setLast({ paint, nudge: last.nudge ? 0 : 0.01 });
  }

  const side = style.paddingEnd === undefined ? 'paddingRight' : 'paddingEnd';
  const padding = style[side] ?? style.paddingHorizontal ?? style.padding;

  return isAndroid && typeof padding === 'number'
    ? { [side]: padding + last.nudge }
    : undefined;
}

const AnimatedInput = Animated.createAnimatedComponent(TextInput);

export type InputRef = ComponentRef<typeof AnimatedInput>;

const Input = memo(
  forwardRef<InputRef, InputProps>(
    (
      {
        style,

        backgroundColor,

        border,
        borderColor,
        borderSize,
        radius,

        fontFamily,
        fontSize,
        fontWeight,
        textColor,

        shadow,
        shadowColor,
        shadowSize,

        padding = 'md',
        paddingBottom,
        paddingHorizontal,
        paddingLeft,
        paddingRight,
        paddingTop,
        paddingVertical,

        margin,
        marginBottom,
        marginHorizontal,
        marginLeft,
        marginRight,
        marginTop,
        marginVertical,

        placeholderTextColor,
        selectionColor,

        onFocus,
        onBlur,

        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();

      const [focused, setFocused] = useState(false);

      const backgroundStyles = useBackgroundStyles({
        backgroundColor,
      });

      const borderStyles = useBorderStyles({
        border,
        borderColor,
        borderSize,
        radius,
      });

      const fontStyles = useFontStyles({
        fontFamily,
        fontSize,
        fontWeight,
        textColor,
      });

      const shadowStyles = useShadowStyles(
        {
          shadow,
          shadowColor,
          shadowSize,
        },
        focused ? 2 : 1
      );

      const spacingStyles = useSpacingStyles({
        padding,
        paddingBottom,
        paddingHorizontal,
        paddingLeft,
        paddingRight,
        paddingTop,
        paddingVertical,

        margin,
        marginBottom,
        marginHorizontal,
        marginLeft,
        marginRight,
        marginTop,
        marginVertical,
      });

      const inputStyles = useMemo<AnimatedStyle<InputProps['style']>>(
        () => ({
          ...backgroundStyles,
          ...borderStyles,
          ...fontStyles,
          ...(shadowStyles && {
            boxShadow: `${shadowStyles.shadowSize}px ${shadowStyles.shadowSize}px 0 ${shadowStyles.shadowColor}`,
            // Android would lose the padding again with every frame.
            ...(!isAndroid && {
              transitionProperty: 'boxShadow',
              transitionTimingFunction: 'ease-in-out',
              transitionDuration: theme.animationDuration,
            }),
          }),
          ...spacingStyles,
        }),
        [
          backgroundStyles,
          borderStyles,
          fontStyles,
          shadowStyles,
          spacingStyles,
          theme.animationDuration,
        ]
      );

      const keptPadding = useKeepPadding(
        StyleSheet.flatten([inputStyles as TextStyle, style]) ?? {}
      );

      const defaultPlaceholderColor = useMemo(
        () => resolveColors('muted', theme.colors),
        [theme.colors]
      );
      const defaultSelectionColor = useMemo(
        () => resolveColors('primary', theme.colors),
        [theme.colors]
      );

      const handleFocus = (e: FocusEvent) => {
        setFocused(true);
        onFocus && onFocus(e);
      };
      const handleBlur = (e: FocusEvent) => {
        setFocused(false);
        onBlur && onBlur(e);
      };

      return (
        <AnimatedInput
          ref={ref}
          style={[inputStyles, style, keptPadding]}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholderTextColor={placeholderTextColor ?? defaultPlaceholderColor}
          selectionColor={selectionColor ?? defaultSelectionColor}
          {...props}
        />
      );
    }
  )
);

Input.displayName = 'Input';

export default Input;
