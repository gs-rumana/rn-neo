import {
  type ComponentRef,
  createContext,
  forwardRef,
  memo,
  type ReactNode,
  useContext,
  useMemo,
} from 'react';
import {
  Pressable as RNPressable,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import Box, { type BoxRef } from '../Box';
import Text from '../Text';
import Glyph from '../internal/Glyph';
import { capRadius, PressedTint, wrapText } from '../internal/parts';

import { pressOnSpace } from '../../core/a11y/pressOnSpace';
import { useNeo } from '../../core/hooks/useNeo';
import { useBackgroundStyles } from '../../core/hooks/styles/useBackgroundStyles';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { useShadowStyles } from '../../core/hooks/styles/useShadowStyles';
import { useSpacingStyles } from '../../core/hooks/styles/useSpacingStyles';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';

import type { NeoBgColor } from '../../typings';
import type { ItemGroupProps, ItemProps } from '../../typings/components';

type ItemRef = ComponentRef<typeof View>;

type ItemGroupContextValue = {
  backgroundColor: NeoBgColor;
  rule: ViewStyle;
};

const ItemGroupContext = createContext<ItemGroupContextValue | null>(null);

export const Item = memo(
  forwardRef<ItemRef, ItemProps>(
    (
      {
        title,
        description,
        start,
        end,
        children,
        textColor,

        switchValue,
        onSwitchChange,

        onPress,
        disabled,
        style,

        backgroundColor,

        border = false,
        borderColor,
        borderSize,
        radius,

        shadow = false,
        shadowColor,
        shadowSize,

        padding = 'lg',
        paddingVertical,
        paddingHorizontal,
        paddingTop,
        paddingBottom,
        paddingLeft,
        paddingRight,

        margin,
        marginVertical,
        marginHorizontal,
        marginTop,
        marginBottom,
        marginLeft,
        marginRight,

        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();
      const group = useContext(ItemGroupContext);

      const backgroundStyles = useBackgroundStyles({ backgroundColor });

      const borderStyles = useBorderStyles({
        border,
        borderColor,
        borderSize,
        // The group rounds its corners itself.
        radius: radius ?? (group ? 0 : undefined),
      });

      const shadowStyles = useShadowStyles({ shadow, shadowColor, shadowSize });

      const spacingStyles = useSpacingStyles({
        padding,
        paddingVertical,
        paddingHorizontal,
        paddingTop,
        paddingBottom,
        paddingLeft,
        paddingRight,

        margin,
        marginVertical,
        marginHorizontal,
        marginTop,
        marginBottom,
        marginLeft,
        marginRight,
      });

      const isSwitch = switchValue !== undefined;

      const color =
        textColor ??
        resolveColorFromBG(
          backgroundColor ?? group?.backgroundColor ?? 'background',
          theme.colors
        );
      const resolvedColor = resolveColors(color, theme.colors);

      const rowStyle = [
        styles.row,
        backgroundStyles,
        borderStyles,
        shadowStyles && {
          boxShadow: `${shadowStyles.shadowSize}px ${shadowStyles.shadowSize}px 0 ${shadowStyles.shadowColor}`,
        },
        spacingStyles,
        disabled && styles.disabled,
        style,
      ];

      const content = (
        <>
          {isShown(start) ? (
            <View style={styles.slot}>
              {wrapText(start, { color, fontSize: 'lg' })}
            </View>
          ) : null}

          <View style={styles.body}>
            {title ? (
              <Text color={color} fontSize="lg" fontWeight="medium">
                {title}
              </Text>
            ) : null}

            {description ? (
              <Text color={color} style={styles.description}>
                {description}
              </Text>
            ) : null}

            {wrapText(children, { color })}
          </View>

          {isShown(end) ? (
            <View
              style={[styles.slot, typeof end === 'string' && styles.endText]}
            >
              {wrapText(end, { color, style: styles.endLabel })}
            </View>
          ) : end === undefined && onPress && !isSwitch ? (
            <Glyph name="chevron-end" color={resolvedColor} />
          ) : null}

          {isSwitch ? <DrawnSwitch value={switchValue} /> : null}
        </>
      );

      let row;

      if (onPress || isSwitch) {
        const toggle = () => onSwitchChange?.(!switchValue);

        row = (
          <RNPressable
            ref={ref}
            accessibilityRole={isSwitch ? 'switch' : 'button'}
            aria-checked={switchValue}
            disabled={disabled}
            onPress={isSwitch ? toggle : onPress}
            style={rowStyle}
            {...(isSwitch && !disabled && pressOnSpace(toggle))}
            {...props}
          >
            {({ pressed }) => (
              <>
                {pressed ? (
                  <PressedTint
                    color={resolvedColor}
                    radius={innerRadius(borderStyles)}
                  />
                ) : null}
                {content}
              </>
            )}
          </RNPressable>
        );
      } else {
        row = (
          <View ref={ref} style={rowStyle} {...props}>
            {content}
          </View>
        );
      }

      // Around the row and not on it, so a disabled row doesn't dim its rule.
      return group ? <View style={group.rule}>{row}</View> : row;
    }
  )
);

Item.displayName = 'Item';

export const ItemGroup = memo(
  forwardRef<BoxRef, ItemGroupProps>(
    (
      {
        backgroundColor = 'surface',
        border,
        borderColor,
        borderSize,
        radius,
        shadow,
        style,
        children,
        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();

      const borderStyles = useBorderStyles({
        border,
        borderColor,
        borderSize,
        radius,
      });
      const { borderWidth, borderColor: ruleColor } = borderStyles;

      const context = useMemo<ItemGroupContextValue>(
        () => ({
          backgroundColor,
          rule: { borderTopWidth: borderWidth, borderTopColor: ruleColor },
        }),
        [backgroundColor, borderWidth, ruleColor]
      );

      return (
        <ItemGroupContext.Provider value={context}>
          <Box
            ref={ref}
            backgroundColor={backgroundColor}
            border={border ?? theme.border}
            borderColor={borderColor}
            borderSize={borderSize}
            radius={capRadius(borderStyles)}
            shadow={shadow ?? theme.shadow}
            style={[styles.clip, style]}
            {...props}
          >
            {/* Every item draws a rule above itself. The first one is pushed out of
                sight, which works for any mix of conditional and wrapped items. */}
            <View style={styles.clip}>
              <View style={{ marginTop: -Number(borderWidth ?? 0) }}>
                {children}
              </View>
            </View>
          </Box>
        </ItemGroupContext.Provider>
      );
    }
  )
);

ItemGroup.displayName = 'ItemGroup';

/**
 * Looks like a `Switch` in its default size, but only shows the value: the row
 * around it is the control.
 */
function DrawnSwitch({ value }: { value: boolean }) {
  const { theme } = useNeo();

  const borderStyles = useBorderStyles({});
  const shadowStyles = useShadowStyles({}, value ? 2 : 1);
  const trackStyles = useBackgroundStyles({
    backgroundColor: value ? 'primary' : 'muted',
  });

  const padding =
    (SWITCH.height - SWITCH.thumb - Number(borderStyles.borderWidth ?? 0) * 2) /
    2;

  const { trackTransition, push } = useMemo<
    Record<'trackTransition' | 'push', ViewStyle>
  >(() => {
    const timing = {
      transitionDuration: theme.animationDuration,
      transitionTimingFunction: 'ease-in-out' as const,
    };

    return {
      trackTransition: theme.animation
        ? { transitionProperty: ['backgroundColor', 'boxShadow'], ...timing }
        : {},
      push: {
        width: value ? SWITCH.width - SWITCH.height : 0,
        ...(theme.animation && { transitionProperty: 'width', ...timing }),
      },
    };
  }, [theme.animation, theme.animationDuration, value]);

  return (
    <Animated.View
      aria-hidden
      style={[
        styles.track,
        borderStyles,
        trackStyles,
        { padding },
        shadowStyles && {
          boxShadow: `${shadowStyles.shadowSize}px ${shadowStyles.shadowSize}px 0 ${shadowStyles.shadowColor}`,
        },
        trackTransition,
      ]}
    >
      {/* Pushes the thumb over. Unlike a transform, it needs no change for right-to-left. */}
      <Animated.View style={push} />
      <View
        style={[
          styles.thumb,
          {
            backgroundColor: theme.colors.onPrimary,
            borderRadius: Math.max(
              0,
              Number(borderStyles.borderRadius ?? 0) - padding
            ),
          },
        ]}
      />
    </Animated.View>
  );
}

const isShown = (slot: ReactNode) => slot != null && typeof slot !== 'boolean';

const innerRadius = ({ borderRadius, borderWidth }: ViewStyle) =>
  Math.max(0, Number(borderRadius ?? 0) - Number(borderWidth ?? 0));

const SWITCH = { width: 48, height: 28, thumb: 28 * 0.6 };

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    // Keeps the browser's focus ring inside the group, which would cut it off.
    outlineOffset: -2,
  },
  disabled: {
    opacity: 0.5,
  },
  slot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  description: {
    opacity: 0.75,
  },
  // Long text at the end leaves half of the row to the title.
  endText: {
    maxWidth: '50%',
  },
  // Lets browsers break a word that is longer than its slot.
  endLabel: {
    flexShrink: 1,
    minWidth: 0,
  },
  clip: {
    overflow: 'hidden',
  },
  track: {
    flexDirection: 'row',
    alignItems: 'center',
    width: SWITCH.width,
    height: SWITCH.height,
  },
  thumb: {
    width: SWITCH.thumb,
    height: SWITCH.thumb,
  },
});
