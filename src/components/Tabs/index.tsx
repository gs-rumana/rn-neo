import {
  type ComponentRef,
  createContext,
  forwardRef,
  memo,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import {
  type GestureResponderEvent,
  Pressable,
  StyleSheet,
  type PressableProps as RNPressableProps,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import Box, { type BoxRef } from '../Box';
import Text from '../Text';

import { pressOnSpace } from '../../core/a11y/pressOnSpace';
import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';

import type {
  TabsContentProps,
  TabsListProps,
  TabsProps,
  TabsTriggerProps,
} from '../../typings/components';

type TabsContextValue = {
  value: string | undefined;
  select: (value: string) => void;
};

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs(component: string) {
  const context = useContext(TabsContext);

  if (!context) {
    throw new Error(`<${component}> must be rendered inside <Tabs>.`);
  }

  return context;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type TabsTriggerRef = ComponentRef<typeof Pressable>;

export const Tabs = memo(
  forwardRef<BoxRef, TabsProps>(
    ({ value, defaultValue, onChange, style, ...props }, ref) => {
      const [internalValue, setInternalValue] = useState(defaultValue);

      const controlled = value !== undefined;
      const current = controlled ? value : internalValue;

      const select = useCallback(
        (next: string) => {
          if (!controlled) {
            setInternalValue(next);
          }

          onChange?.(next);
        },
        [controlled, onChange]
      );

      const context = useMemo(
        () => ({ value: current, select }),
        [current, select]
      );

      return (
        <TabsContext.Provider value={context}>
          <Box ref={ref} style={[styles.tabs, style]} {...props} />
        </TabsContext.Provider>
      );
    }
  )
);

Tabs.displayName = 'Tabs';

export const TabsList = memo(
  forwardRef<BoxRef, TabsListProps>(
    (
      {
        backgroundColor = 'surface',
        border = true,
        shadow = true,
        padding = 'sm',
        style,
        ...props
      },
      ref
    ) => {
      return (
        <Box
          ref={ref}
          accessibilityRole="tablist"
          backgroundColor={backgroundColor}
          border={border}
          shadow={shadow}
          padding={padding}
          style={[styles.list, style]}
          {...props}
        />
      );
    }
  )
);

TabsList.displayName = 'TabsList';

export const TabsTrigger = memo(
  forwardRef<TabsTriggerRef, TabsTriggerProps>(
    (
      {
        value,
        children,
        disabled,
        onPress,
        style,

        activeBackgroundColor = 'primary',
        radius,

        fontFamily,
        fontSize,
        fontWeight = 'bold',
        textColor = 'onSurface',

        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();
      const tabs = useTabs('TabsTrigger');

      const active = tabs.value === value;

      // Inactive triggers keep a transparent border so the row doesn't shift when the tab changes.
      const borderStyles = useBorderStyles({ radius });

      const triggerStyles = useMemo<ViewStyle>(
        () => ({
          backgroundColor: active
            ? resolveColors(activeBackgroundColor, theme.colors)
            : 'transparent',
          borderColor: active ? borderStyles.borderColor : 'transparent',
          opacity: disabled ? 0.5 : 1,
          ...(theme.animation && {
            transitionProperty: ['backgroundColor', 'borderColor', 'opacity'],
            transitionDuration: theme.animationDuration,
            transitionTimingFunction: 'ease-in-out',
          }),
        }),
        [active, activeBackgroundColor, borderStyles, disabled, theme]
      );

      const handlePress: RNPressableProps['onPress'] = (event) => {
        tabs.select(value);
        onPress?.(event);
      };

      return (
        <AnimatedPressable
          ref={ref}
          accessibilityRole="tab"
          // aria-* rather than accessibilityState, which react-native-web ignores.
          aria-selected={active}
          aria-disabled={!!disabled}
          disabled={disabled}
          onPress={handlePress}
          style={[styles.trigger, borderStyles, triggerStyles, style]}
          {...(!disabled &&
            pressOnSpace((event) =>
              handlePress(event as unknown as GestureResponderEvent)
            ))}
          {...props}
        >
          {typeof children === 'string' || typeof children === 'number' ? (
            <Text
              color={
                active
                  ? resolveColorFromBG(activeBackgroundColor, theme.colors)
                  : textColor
              }
              fontFamily={fontFamily}
              fontSize={fontSize}
              fontWeight={fontWeight}
              numberOfLines={1}
            >
              {children}
            </Text>
          ) : (
            children
          )}
        </AnimatedPressable>
      );
    }
  )
);

TabsTrigger.displayName = 'TabsTrigger';

export const TabsContent = memo(
  forwardRef<BoxRef, TabsContentProps>(({ value, ...props }, ref) => {
    const tabs = useTabs('TabsContent');

    if (tabs.value !== value) {
      return null;
    }

    return <Box ref={ref} {...props} />;
  })
);

TabsContent.displayName = 'TabsContent';

const styles = StyleSheet.create({
  tabs: {
    gap: 12,
  },
  list: {
    flexDirection: 'row',
    gap: 4,
  },
  trigger: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
});
