import { forwardRef, memo } from 'react';
import { ActivityIndicator, Platform, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import Pressable, { type PressableRef } from '../Pressable';
import Text from '../Text';
import { usePresence } from '../../core/hooks/usePresence';
import { useNeo } from '../../core/hooks/useNeo';
import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';
import type { ButtonProps } from '../../typings';

const web = Platform.OS === 'web';
const PADDING = { sm: 'md', md: 'lg', lg: 'xl' } as const;

const Button = memo(
  forwardRef<PressableRef, ButtonProps>(
    (
      {
        children,
        icon,
        size = 'md',
        backgroundColor = 'primary',
        fontSize = size,
        fontWeight = 'bold',
        fontFamily,
        textColor,
        padding = PADDING[size],
        loading = false,
        disabled,
        accessibilityState,
        style,
        ...props
      },
      ref
    ) => {
      const { theme, config } = useNeo();
      const { mounted, progress } = usePresence(loading);
      const color =
        textColor ?? resolveColorFromBG(backgroundColor, theme.colors);

      const hasIcon = Boolean(icon);
      const gap = config.spacing.md;
      const slotStyle = useAnimatedStyle(
        () => ({
          width: 20 * progress.value,
          marginEnd: gap * progress.value,
        }),
        web ? [gap, progress] : undefined
      );
      const iconStyle = useAnimatedStyle(
        () => ({ opacity: 1 - progress.value }),
        web ? [progress] : undefined
      );
      const spinnerStyle = useAnimatedStyle(
        () => ({ opacity: progress.value }),
        web ? [progress] : undefined
      );

      return (
        <Pressable
          {...props}
          ref={ref}
          backgroundColor={backgroundColor}
          padding={padding}
          textColor={color}
          aria-busy={loading}
          disabled={disabled}
          loading={loading}
          accessibilityState={{
            ...accessibilityState,
            disabled: !!disabled || loading,
            busy: loading,
          }}
          style={[styles.button, disabled && styles.disabled, style]}
        >
          {(hasIcon || mounted) && (
            <Animated.View
              style={[
                styles.leading,
                hasIcon ? { marginEnd: gap } : [styles.clip, slotStyle],
              ]}
            >
              {hasIcon && (
                <Animated.View style={iconStyle} aria-hidden={loading}>
                  {icon}
                </Animated.View>
              )}
              {mounted && (
                <Animated.View
                  style={[hasIcon && styles.overlay, spinnerStyle]}
                  aria-hidden={!loading}
                >
                  <ActivityIndicator
                    color={resolveColors(color, theme.colors)}
                  />
                </Animated.View>
              )}
            </Animated.View>
          )}
          <Text
            color={color}
            fontFamily={fontFamily}
            fontSize={fontSize}
            fontWeight={fontWeight}
            align="center"
            style={styles.label}
          >
            {children}
          </Text>
        </Pressable>
      );
    }
  )
);

Button.displayName = 'Button';

export default Button;

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  leading: { alignItems: 'center', justifyContent: 'center' },
  clip: { overflow: 'hidden' },
  overlay: { position: 'absolute' },
  label: { flexShrink: 1 },
  disabled: { opacity: 0.5 },
});
