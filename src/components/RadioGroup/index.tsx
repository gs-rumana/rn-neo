import {
  createContext,
  type ForwardedRef,
  forwardRef,
  memo,
  type ReactElement,
  type RefAttributes,
  useCallback,
  useContext,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import {
  Pressable,
  type PressableProps as RNPressableProps,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import Box, { type BoxRef } from '../Box';
import { wrapText } from '../internal/parts';
import type { PressableRef } from '../Pressable';
import Text from '../Text';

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

import type { FontSize, NeoBgColor, NeoColor, Spacing } from '../../typings';
import type {
  ComponentSize,
  RadioGroupItemProps,
  RadioGroupProps,
} from '../../typings/components';

type Value = string | number;

type RadioGroupContextValue = Pick<RadioKeys, 'tabStop' | 'register'> & {
  value: Value | null | undefined;
  select: (value: Value) => void;
  disabled: boolean;
  textColor: NeoColor;
};

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

// The same measures as Radio, so the two can be mixed on one screen.
const SIZE_MAP: Record<
  ComponentSize,
  { size: number; padding: Spacing; fontSize: FontSize }
> = {
  sm: { size: 18, padding: 'sm', fontSize: 'md' },
  md: { size: 22, padding: 'md', fontSize: 'md' },
  lg: { size: 28, padding: 'md', fontSize: 'lg' },
};

const GAP = 12;
// Half the gap on either side makes this a touch target of 44.
const ROW_HEIGHT = 32;
const ROW_SLOP = { top: GAP / 2, bottom: GAP / 2 };

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function RadioGroupComponent<T extends Value = string>(
  {
    value,
    onChange,
    disabled = false,
    backgroundColor,
    style,
    ...props
  }: RadioGroupProps<T>,
  ref: ForwardedRef<BoxRef>
) {
  const { theme } = useNeo();

  const select = useCallback(
    (next: Value) => {
      if (next !== value) {
        // Items only ever pass their own value, which the caller typed as T.
        onChange(next as T);
      }
    },
    [onChange, value]
  );

  const { tabStop, register, groupProps } = useRadioKeys(value, select);

  const context = useMemo(
    () => ({
      value,
      select,
      disabled,
      tabStop,
      register,
      textColor: resolveColorFromBG(
        backgroundColor ?? 'background',
        theme.colors
      ),
    }),
    [value, select, disabled, tabStop, register, backgroundColor, theme.colors]
  );

  return (
    <RadioGroupContext.Provider value={context}>
      <Box
        ref={ref}
        accessibilityRole="radiogroup"
        aria-disabled={disabled}
        backgroundColor={backgroundColor}
        style={[styles.group, style]}
        {...groupProps}
        {...props}
      />
    </RadioGroupContext.Provider>
  );
}

function RadioGroupItemComponent<T extends Value = string>(
  {
    value,
    label,
    description,
    children,
    size = 'md',
    activeBackgroundColor = 'primary',
    disabled: itemDisabled,
    onPress,
    style,
    ...props
  }: RadioGroupItemProps<T>,
  ref: ForwardedRef<PressableRef>
) {
  const { theme } = useNeo();
  const group = useContext(RadioGroupContext);

  if (!group) {
    throw new Error('<RadioGroupItem> must be rendered inside <RadioGroup>.');
  }

  const selected = group.value === value;
  const disabled = group.disabled || !!itemDisabled;

  const node = useRef<PressableRef>(null);
  useImperativeHandle(ref, () => node.current as PressableRef, []);

  const keyProps = useRadioKeysItem(group, value, disabled, node);

  const itemStyles = useMemo<ViewStyle>(
    () => ({
      opacity: disabled ? 0.5 : 1,
      ...(theme.animation && {
        transitionProperty: 'opacity',
        transitionDuration: theme.animationDuration,
        transitionTimingFunction: 'ease-in-out',
      }),
    }),
    [disabled, theme.animation, theme.animationDuration]
  );

  const select = () => group.select(value);

  const handlePress: RNPressableProps['onPress'] = (event) => {
    select();
    onPress?.(event);
  };

  const custom = children !== undefined && children !== null;
  const measures = SIZE_MAP[size];

  return (
    <AnimatedPressable
      ref={node}
      accessibilityRole="radio"
      aria-checked={selected}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={handlePress}
      hitSlop={custom ? undefined : ROW_SLOP}
      style={[
        !custom && [
          styles.row,
          { paddingVertical: (ROW_HEIGHT - measures.size) / 2 },
        ],
        itemStyles,
        style,
      ]}
      {...keyProps}
      {...(disabled ? undefined : pressOnSpace(select))}
      {...props}
    >
      {custom ? (
        wrapText(
          typeof children === 'function'
            ? children({ selected, disabled })
            : children,
          { color: group.textColor }
        )
      ) : (
        <>
          <Indicator
            selected={selected}
            size={size}
            activeBackgroundColor={activeBackgroundColor}
          />

          <View style={styles.copy}>
            {label ? (
              // At least as tall as the circle, so the two line up.
              <View style={[styles.label, { minHeight: measures.size }]}>
                <Text
                  color={group.textColor}
                  fontSize={measures.fontSize}
                  fontWeight="medium"
                >
                  {label}
                </Text>
              </View>
            ) : null}

            {description ? (
              <Text color={group.textColor} style={styles.description}>
                {description}
              </Text>
            ) : null}
          </View>
        </>
      )}
    </AnimatedPressable>
  );
}

function Indicator({
  selected,
  size,
  activeBackgroundColor,
}: {
  selected: boolean;
  size: ComponentSize;
  activeBackgroundColor: NeoBgColor;
}) {
  const { theme } = useNeo();
  const { size: outer, padding: paddingToken } = SIZE_MAP[size];

  const borderStyles = useBorderStyles({});
  const shadowStyles = useShadowStyles({}, selected ? 2 : 1);
  const { padding = 0 } = useSpacingStyles({ padding: paddingToken });

  const inner = outer - padding * 2;
  const radius =
    typeof borderStyles.borderRadius === 'number'
      ? borderStyles.borderRadius
      : 0;

  const circleStyles = useMemo<ViewStyle>(
    () => ({
      width: outer,
      height: outer,
      backgroundColor: resolveColors(
        selected ? activeBackgroundColor : 'surface',
        theme.colors
      ),
      boxShadow: shadowStyles
        ? `${shadowStyles.shadowSize}px ${shadowStyles.shadowSize}px 0 ${shadowStyles.shadowColor}`
        : undefined,
      ...(theme.animation && {
        transitionProperty: ['backgroundColor', 'boxShadow'],
        transitionDuration: theme.animationDuration,
        transitionTimingFunction: 'ease-in-out',
      }),
    }),
    [activeBackgroundColor, outer, selected, shadowStyles, theme]
  );

  return (
    <Animated.View style={[styles.circle, borderStyles, circleStyles]}>
      {selected ? (
        <View
          style={{
            width: inner,
            height: inner,
            borderRadius: (radius / outer) * inner,
            backgroundColor: resolveColors(
              resolveColorFromBG(activeBackgroundColor, theme.colors),
              theme.colors
            ),
          }}
        />
      ) : null}
    </Animated.View>
  );
}

const MemoRadioGroup = memo(forwardRef(RadioGroupComponent));

MemoRadioGroup.displayName = 'RadioGroup';

// `memo` and `forwardRef` erase the type parameter, so it is put back with the cast.
export const RadioGroup = MemoRadioGroup as <T extends Value = string>(
  props: RadioGroupProps<T> & RefAttributes<BoxRef>
) => ReactElement | null;

const MemoRadioGroupItem = memo(forwardRef(RadioGroupItemComponent));

MemoRadioGroupItem.displayName = 'RadioGroupItem';

export const RadioGroupItem = MemoRadioGroupItem as <T extends Value = string>(
  props: RadioGroupItemProps<T> & RefAttributes<PressableRef>
) => ReactElement | null;

const styles = StyleSheet.create({
  group: {
    gap: GAP,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  label: {
    justifyContent: 'center',
  },
  description: {
    opacity: 0.75,
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
