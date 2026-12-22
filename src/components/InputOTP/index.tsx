import {
  type ComponentRef,
  forwardRef,
  memo,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { Platform, StyleSheet, TextInput, type ViewStyle } from 'react-native';

import Box from '../Box';
import Text from '../Text';

import { useNeo } from '../../core/hooks/useNeo';
import { fill } from '../../core/styles/fill';

import { resolveColorFromBG } from '../../resolvers/colors';
import { readableColor } from '../../resolvers/readableColor';

import type {
  ComponentSize,
  InputOTPProps,
  InputOTPRef,
} from '../../typings/components';
import type { FontSize, NeoBgColor } from '../../typings';

const SIZES: Record<
  ComponentSize,
  { width: number; height: number; fontSize: FontSize }
> = {
  sm: { width: 40, height: 44, fontSize: 'xl' },
  md: { width: 48, height: 56, fontSize: '2xl' },
  lg: { width: 56, height: 64, fontSize: '3xl' },
};

const REJECTED = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^a-z0-9]/gi,
};

// Codes are read from left to right in every language. React Native Web logs an
// error for `direction` inside StyleSheet.create.
const LTR: ViewStyle = { direction: 'ltr' };

/** Arabic, Persian and full-width digits, which some keyboards type, as `0-9`. */
const toLatinDigits = (text: string) =>
  text.replace(/[٠-٩۰-۹０-９]/g, (digit) => String(digit.charCodeAt(0) % 16));

const InputOTP = memo(
  forwardRef<InputOTPRef, InputOTPProps>(
    (
      {
        value,
        onChange,
        onComplete,
        length = 6,
        type = 'numeric',
        error = false,
        disabled = false,
        autoFocus,
        size = 'md',

        onFocus,
        onBlur,

        backgroundColor = 'surface',
        activeBackgroundColor = 'primary',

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

        style,

        accessibilityLabel = 'One-time code',
        testID,

        // What a `Field` around it adds, such as `aria-describedby`.
        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();

      const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
      useImperativeHandle(
        ref,
        () => ({
          focus: () => inputRef.current?.focus(),
          blur: () => inputRef.current?.blur(),
        }),
        []
      );

      const [focused, setFocused] = useState(false);

      // Where the caret was, and in which code. When the code is changed from
      // outside, the caret goes to its end.
      const [caret, setCaret] = useState({ at: 0, code: '' });

      // Autofill can report a code twice before the next render. This keeps
      // `onChange` and `onComplete` from being called twice.
      const latest = useRef(value);
      useEffect(() => {
        latest.current = value;
      });

      const handleChange = (text: string) => {
        const next = toLatinDigits(text)
          .replace(REJECTED[type], '')
          .slice(0, length);

        setCaret({ at: next.length, code: next });

        if (next === latest.current) return;
        latest.current = next;

        onChange(next);
        if (next.length === length) onComplete?.(next);
      };

      const { width, height, fontSize: defaultFontSize } = SIZES[size];

      const position = caret.code === value ? caret.at : value.length;
      // A full code has no next box, so the last one shows the focus.
      const active =
        focused && !disabled
          ? Math.min(position, value.length, length - 1)
          : -1;

      const colorOn = (background: NeoBgColor) =>
        error
          ? readableColor('error', [background], theme.colors)
          : (textColor ?? resolveColorFromBG(background, theme.colors));

      return (
        <Box
          padding={padding}
          paddingBottom={paddingBottom}
          paddingHorizontal={paddingHorizontal}
          paddingLeft={paddingLeft}
          paddingRight={paddingRight}
          paddingTop={paddingTop}
          paddingVertical={paddingVertical}
          margin={margin}
          marginBottom={marginBottom}
          marginHorizontal={marginHorizontal}
          marginLeft={marginLeft}
          marginRight={marginRight}
          marginTop={marginTop}
          marginVertical={marginVertical}
          style={[styles.row, LTR, disabled && styles.disabled, style]}
        >
          {Array.from({ length }, (_, index) => {
            const background =
              index === active ? activeBackgroundColor : backgroundColor;

            return (
              <Box
                key={index}
                aria-hidden
                backgroundColor={background}
                // An error has to show without the theme's border too.
                border={border ?? (theme.border || error)}
                borderColor={
                  error
                    ? readableColor(
                        'error',
                        ['background', backgroundColor],
                        theme.colors
                      )
                    : borderColor
                }
                borderSize={borderSize}
                radius={radius}
                shadow={shadow ?? theme.shadow}
                shadowColor={shadowColor}
                shadowSize={shadowSize}
                style={[styles.box, { width, minHeight: height }]}
              >
                <Text
                  color={colorOn(background)}
                  align="center"
                  fontFamily={fontFamily}
                  fontSize={fontSize ?? defaultFontSize}
                  fontWeight={fontWeight}
                  // The boxes can't get wider to fit larger text.
                  maxFontSizeMultiplier={1.4}
                  numberOfLines={1}
                >
                  {value[index] ?? ''}
                </Text>
              </Box>
            );
          })}

          {/* One real input over all boxes keeps paste, autofill and the
          keyboard's delete key working. */}
          <TextInput
            {...props}
            ref={inputRef}
            accessibilityLabel={accessibilityLabel}
            aria-disabled={disabled}
            {...(Platform.OS === 'web' && error && { 'aria-invalid': true })}
            testID={testID}
            value={value}
            onChangeText={handleChange}
            onSelectionChange={({ nativeEvent }) =>
              setCaret({ at: nativeEvent.selection.start, code: value })
            }
            onFocus={() => {
              setFocused(true);
              onFocus?.();
            }}
            onBlur={() => {
              setFocused(false);
              onBlur?.();
            }}
            editable={!disabled}
            autoFocus={autoFocus}
            autoComplete="one-time-code"
            keyboardType={type === 'numeric' ? 'number-pad' : 'default'}
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            returnKeyType="done"
            style={styles.input}
          />
        </Box>
      );
    }
  )
);

InputOTP.displayName = 'InputOTP';

export default InputOTP;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexShrink: 1,
    gap: 8,
  },
  // Narrower than its width when the row doesn't fit.
  box: {
    flexShrink: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    ...fill,
    // iOS hides fully see-through inputs from VoiceOver and touches.
    opacity: 0.02,
    // Even that faint, the text and the focus outline would show on a flat color.
    color: 'transparent',
    outlineWidth: 0,
    // iOS zooms web pages into inputs with smaller text.
    fontSize: 16,
  },
  disabled: {
    opacity: 0.5,
  },
});
