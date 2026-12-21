import {
  createContext,
  forwardRef,
  memo,
  useCallback,
  useContext,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Platform,
  Pressable,
  type PressableProps as RNPressableProps,
  StyleSheet,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import Box, { type BoxRef } from '../Box';
import { wrapText } from '../internal/parts';
import type { PressableRef } from '../Pressable';
import {
  type RadioKeys,
  useRadioKeys,
  useRadioKeysItem,
} from '../../core/a11y/useRadioKeys';

import { pressOnSpace } from '../../core/a11y/pressOnSpace';
import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { useShadowStyles } from '../../core/hooks/styles/useShadowStyles';
import { useSpacingStyles } from '../../core/hooks/styles/useSpacingStyles';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';

import type { FontSize } from '../../typings';
import type {
  ComponentSize,
  ToggleGroupItemProps,
  ToggleGroupProps,
  ToggleProps,
} from '../../typings/components';

// Together with the hit slop, no size is smaller than a touch target of 44.
const SIZE_MAP: Record<
  ComponentSize,
  {
    minSize: number;
    hitSlop?: number;
    paddingHorizontal: number;
    fontSize: FontSize;
  }
> = {
  sm: { minSize: 36, hitSlop: 4, paddingHorizontal: 10, fontSize: 'sm' },
  md: { minSize: 44, paddingHorizontal: 14, fontSize: 'md' },
  lg: { minSize: 52, paddingHorizontal: 18, fontSize: 'lg' },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const Toggle = memo(
  forwardRef<PressableRef, ToggleProps>(
    (
      {
        pressed,
        onChange,
        children,
        disabled,
        size = 'md',

        onPressIn,
        onPressOut,

        backgroundColor = 'surface',
        activeBackgroundColor = 'primary',

        border,
        borderColor,
        borderSize,
        radius,

        shadow,
        shadowColor,
        shadowSize,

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

        fontFamily,
        fontSize,
        fontWeight = 'bold',
        textColor,

        accessibilityRole = 'button',
        style,

        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();
      const measures = SIZE_MAP[size];

      const [touched, setTouched] = useState(false);
      const down = pressed || (touched && !disabled);

      const spacingStyles = useSpacingStyles({
        padding: padding ?? 'sm',
        paddingBottom,
        paddingHorizontal:
          paddingHorizontal ??
          (padding === undefined ? measures.paddingHorizontal : undefined),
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

      const borderStyles = useBorderStyles({
        border,
        borderColor,
        borderSize,
        radius,
      });

      const shadowStyles = useShadowStyles(
        { shadow, shadowColor, shadowSize },
        down ? 2 : 1
      );

      const background = pressed ? activeBackgroundColor : backgroundColor;

      const toggleStyles = useMemo<ViewStyle>(() => {
        // Half the shadow is left, so moving by it keeps the shadow's edge in place.
        const offset = shadowStyles && down ? shadowStyles.shadowSize : 0;

        return {
          minWidth: measures.minSize,
          minHeight: measures.minSize,
          backgroundColor: resolveColors(background, theme.colors),
          opacity: disabled ? 0.5 : 1,
          transform: [{ translateX: offset }, { translateY: offset }],
          boxShadow: shadowStyles
            ? `${shadowStyles.shadowSize}px ${shadowStyles.shadowSize}px 0 ${shadowStyles.shadowColor}`
            : undefined,
          ...(theme.animation && {
            transitionProperty: [
              'backgroundColor',
              'boxShadow',
              'opacity',
              'transform',
            ],
            transitionDuration: theme.animationDuration,
            transitionTimingFunction: 'ease-in-out',
          }),
        };
      }, [background, disabled, down, measures, shadowStyles, theme]);

      const toggle = () => onChange(!pressed);

      const handlePressIn: RNPressableProps['onPressIn'] = (event) => {
        setTouched(true);
        onPressIn?.(event);
      };

      const handlePressOut: RNPressableProps['onPressOut'] = (event) => {
        setTouched(false);
        onPressOut?.(event);
      };

      return (
        <AnimatedPressable
          ref={ref}
          accessibilityRole={accessibilityRole}
          {...stateProps(accessibilityRole, pressed)}
          aria-disabled={!!disabled}
          disabled={disabled}
          hitSlop={measures.hitSlop}
          onPress={toggle}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[
            styles.toggle,
            spacingStyles,
            borderStyles,
            toggleStyles,
            style,
          ]}
          {...(disabled || accessibilityRole === 'button'
            ? undefined
            : pressOnSpace(toggle))}
          {...props}
        >
          {wrapText(children, {
            color: pressed
              ? resolveColorFromBG(activeBackgroundColor, theme.colors)
              : (textColor ??
                resolveColorFromBG(backgroundColor, theme.colors)),
            align: 'center',
            fontFamily,
            fontSize: fontSize ?? measures.fontSize,
            fontWeight,
            style: styles.label,
          })}
        </AnimatedPressable>
      );
    }
  )
);

Toggle.displayName = 'Toggle';

function stateProps(
  role: RNPressableProps['accessibilityRole'],
  pressed: boolean
): object {
  if (role !== 'button') {
    return { 'aria-checked': pressed };
  }

  // React Native has no pressed state, so there a toggle that is on reads as "selected".
  return Platform.OS === 'web'
    ? { 'aria-pressed': pressed }
    : { 'aria-selected': pressed };
}

type ToggleGroupContextValue = {
  isOn: (value: string) => boolean;
  toggle: (value: string) => void;
  disabled: boolean;
  size: ComponentSize;
  /** Set when exactly one item is on, which makes the items radios. */
  radioKeys: Pick<RadioKeys, 'tabStop' | 'register'> | undefined;
};

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null);

export const ToggleGroup = memo(
  forwardRef<BoxRef, ToggleGroupProps>(
    (
      {
        multiple,
        value,
        onChange,
        required = false,
        disabled = false,
        size = 'md',
        style,
        ...props
      },
      ref
    ) => {
      const toggle = useCallback(
        (item: string) => {
          if (!multiple) {
            if (value !== item) {
              onChange(item);
            } else if (!required) {
              onChange(null);
            }
          } else if (!value.includes(item)) {
            onChange([...value, item]);
          } else if (!required || value.length > 1) {
            onChange(value.filter((other) => other !== item));
          }
        },
        [multiple, onChange, required, value]
      );

      const radios = required && !multiple;
      const { tabStop, register, groupProps } = useRadioKeys(
        multiple ? null : value,
        toggle as (item: string | number) => void
      );

      const context = useMemo<ToggleGroupContextValue>(
        () => ({
          isOn: (item) => (multiple ? value.includes(item) : value === item),
          toggle,
          disabled,
          size,
          radioKeys: radios ? { tabStop, register } : undefined,
        }),
        [multiple, value, toggle, disabled, size, radios, tabStop, register]
      );

      return (
        <ToggleGroupContext.Provider value={context}>
          <Box
            ref={ref}
            {...(radios
              ? { accessibilityRole: 'radiogroup', ...groupProps }
              : { role: 'group' })}
            aria-disabled={disabled}
            style={[styles.group, style]}
            {...props}
          />
        </ToggleGroupContext.Provider>
      );
    }
  )
);

ToggleGroup.displayName = 'ToggleGroup';

export const ToggleGroupItem = memo(
  forwardRef<PressableRef, ToggleGroupItemProps>(
    ({ value, size, disabled: itemDisabled, ...props }, ref) => {
      const group = useContext(ToggleGroupContext);

      if (!group) {
        throw new Error(
          '<ToggleGroupItem> must be rendered inside <ToggleGroup>.'
        );
      }

      const disabled = group.disabled || !!itemDisabled;

      const node = useRef<PressableRef>(null);
      useImperativeHandle(ref, () => node.current as PressableRef, []);

      const keyProps = useRadioKeysItem(group.radioKeys, value, disabled, node);

      return (
        <Toggle
          ref={node}
          accessibilityRole={group.radioKeys ? 'radio' : undefined}
          {...keyProps}
          {...props}
          pressed={group.isOn(value)}
          onChange={() => group.toggle(value)}
          disabled={disabled}
          size={size ?? group.size}
        />
      );
    }
  )
);

ToggleGroupItem.displayName = 'ToggleGroupItem';

const styles = StyleSheet.create({
  toggle: {
    // Lets a long label wrap, also in the wrapping row of a group.
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  label: {
    flexShrink: 1,
    // Lets browsers break a word that is longer than the toggle.
    minWidth: 0,
  },
  group: {
    maxWidth: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
