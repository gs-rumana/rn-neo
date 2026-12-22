import {
  type ReactNode,
  forwardRef,
  memo,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import Box, { type BoxRef } from '../Box';
import Glyph from '../internal/Glyph';
import { addSteps } from '../internal/addSteps';
import Text from '../Text';

import { leftToRight } from '../../core/a11y/isRTL';
import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { fill } from '../../core/styles/fill';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';
import { resolveFontSize } from '../../resolvers/text';

import type { FontSize } from '../../typings';
import type { ComponentSize, StepperProps } from '../../typings/components';

const SIZE_MAP: Record<
  ComponentSize,
  { button: number; glyph: number; fontSize: FontSize }
> = {
  sm: { button: 36, glyph: 14, fontSize: 'md' },
  md: { button: 44, glyph: 16, fontSize: 'lg' },
  lg: { button: 54, glyph: 20, fontSize: 'xl' },
};

const Stepper = memo(
  forwardRef<BoxRef, StepperProps>(
    (
      {
        value,
        onChange,
        min = 0,
        max = Infinity,
        step = 1,

        onRemove,
        removeIcon,
        disabled = false,

        size = 'md',
        buttonColor = 'primary',
        backgroundColor = 'surface',

        border,
        borderColor,
        borderSize,
        radius,

        shadow,
        shadowColor,
        shadowSize,

        fontFamily,
        fontSize,
        fontWeight = 'bold',
        textColor,

        padding,
        paddingBottom,
        paddingHorizontal = 'md',
        paddingLeft,
        paddingRight,
        paddingTop,
        paddingVertical,

        formatValue,
        accessibilityLabel,
        decrementLabel,
        incrementLabel,
        removeLabel,

        style,
        ...props
      },
      ref
    ) => {
      const { theme, config } = useNeo();
      const { fontScale } = useWindowDimensions();

      const [held, setHeld] = useState<'minus' | 'plus'>();

      const { button, glyph, fontSize: defaultFontSize } = SIZE_MAP[size];

      const removes = onRemove !== undefined && value <= min;
      const text = formatValue
        ? formatValue(value)
        : leftToRight(String(value));
      const name = (verb: string) =>
        accessibilityLabel ? `${verb} ${accessibilityLabel}` : verb;

      // iOS has no live regions. Speaking up after the press rather than in it
      // says the value that was accepted.
      const pressed = useRef(false);
      useEffect(() => {
        if (pressed.current && Platform.OS === 'ios') {
          AccessibilityInfo.announceForAccessibilityWithOptions(text, {
            queue: true,
          });
        }
        pressed.current = false;
      }, [text]);

      const change = (count: 1 | -1) => {
        const next = Math.min(Math.max(addSteps(value, count, step), min), max);

        if (next !== value) {
          pressed.current = true;
          onChange(next);
        }
      };

      const borderEnabled = border ?? theme.border ?? false;
      const borderStyles = useBorderStyles({
        border: borderEnabled,
        borderColor,
        borderSize,
        radius,
      });
      const line = Number(borderStyles.borderWidth ?? 0);
      const innerRadius = Math.max(
        Number(borderStyles.borderRadius ?? 0) - line,
        0
      );

      const digitWidth =
        Number(resolveFontSize(fontSize ?? defaultFontSize, config.fontSize)) *
        0.7;

      const glyphColor = resolveColorFromBG(buttonColor, theme.colors);
      const hitSlop = Math.max((44 - button) / 2, 0);

      const minusOff = disabled || (!removes && !(value > min));
      const plusOff = disabled || !(value < max);

      const rule = (
        <View
          style={{ width: line, backgroundColor: borderStyles.borderColor }}
        />
      );

      const renderFill = (dimmed: boolean) => (
        <View
          style={[
            {
              width: button,
              backgroundColor: resolveColors(buttonColor, theme.colors),
            },
            dimmed && styles.dimmed,
          ]}
        />
      );

      const renderButton = (
        side: 'minus' | 'plus',
        label: string,
        icon: ReactNode,
        off: boolean,
        onPress: () => void
      ) => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          aria-disabled={off}
          disabled={off}
          hitSlop={hitSlop}
          onPress={onPress}
          onPressIn={() => setHeld(side)}
          onPressOut={() => setHeld(undefined)}
          style={[
            styles.button,
            { width: button, minHeight: button },
            (off || held === side) && styles.dimmed,
          ]}
        >
          {typeof icon === 'string' || typeof icon === 'number' ? (
            <Text color={glyphColor} fontWeight="bold">
              {icon}
            </Text>
          ) : (
            icon
          )}
        </Pressable>
      );

      const drawGlyph = (glyphName: 'minus' | 'plus') => (
        <Glyph
          name={glyphName}
          size={glyph}
          color={resolveColors(glyphColor, theme.colors)}
        />
      );

      return (
        <Box
          ref={ref}
          role="group"
          // On Android the name alone would be a stop of its own for TalkBack.
          accessibilityLabel={
            Platform.OS === 'web' ? accessibilityLabel : undefined
          }
          backgroundColor={backgroundColor}
          border={borderEnabled}
          borderColor={borderColor}
          borderSize={borderSize}
          radius={radius}
          shadow={shadow ?? theme.shadow}
          shadowColor={shadowColor}
          shadowSize={shadowSize}
          style={[styles.container, style]}
          {...props}
        >
          {/* Behind the buttons rather than in them: clipping a button to the
              rounded border would also cut off its hitSlop. */}
          <View style={[styles.fills, { borderRadius: innerRadius }]}>
            {renderFill(minusOff || held === 'minus')}
            {renderFill(plusOff || held === 'plus')}
          </View>

          <View style={styles.end}>
            {renderButton(
              'minus',
              removes
                ? (removeLabel ?? name('Remove'))
                : (decrementLabel ?? name('Decrease')),
              (removes && removeIcon) || drawGlyph('minus'),
              minusOff,
              removes ? onRemove : () => change(-1)
            )}
            {rule}
          </View>

          <Box
            padding={padding}
            paddingBottom={paddingBottom}
            paddingHorizontal={paddingHorizontal}
            paddingLeft={paddingLeft}
            paddingRight={paddingRight}
            paddingTop={paddingTop}
            paddingVertical={paddingVertical}
            style={styles.value}
          >
            <Text
              // React Native ignores aria-live on Text.
              accessibilityLiveRegion="polite"
              // On the web the group already has the name.
              accessibilityLabel={
                Platform.OS !== 'web' && accessibilityLabel
                  ? `${accessibilityLabel}, ${text}`
                  : undefined
              }
              align="center"
              color={
                textColor ?? resolveColorFromBG(backgroundColor, theme.colors)
              }
              fontFamily={fontFamily}
              fontSize={fontSize ?? defaultFontSize}
              fontWeight={fontWeight}
              style={[
                styles.text,
                // Room for two digits, so 9 and 10 are equally wide.
                { minWidth: digitWidth * 2 * fontScale },
                disabled && styles.dimmed,
              ]}
            >
              {text}
            </Text>
          </Box>

          <View style={styles.end}>
            {rule}
            {renderButton(
              'plus',
              incrementLabel ?? name('Increase'),
              drawGlyph('plus'),
              plusOff,
              () => change(1)
            )}
          </View>
        </Box>
      );
    }
  )
);

Stepper.displayName = 'Stepper';

export default Stepper;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    // A value that grows would make React Native take up all the width there is.
    justifyContent: 'space-between',
  },
  end: {
    flexDirection: 'row',
  },
  fills: {
    ...fill,
    flexDirection: 'row',
    justifyContent: 'space-between',
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  dimmed: {
    opacity: 0.5,
  },
  value: {
    flexShrink: 1,
    justifyContent: 'center',
  },
  text: {
    fontVariant: ['tabular-nums'],
  },
});
