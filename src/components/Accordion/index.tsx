import {
  type ComponentRef,
  createContext,
  forwardRef,
  memo,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  type PressableProps as RNPressableProps,
  View,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import Box, { type BoxRef } from '../Box';
import Glyph from '../internal/Glyph';
import { capRadius, PressedTint, wrapText } from '../internal/parts';

import { useMotionDuration } from '../../core/hooks/useMotionDuration';
import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';

import type { NeoBgColor } from '../../typings';
import type {
  AccordionContentProps,
  AccordionItemProps,
  AccordionProps,
  AccordionPanelProps,
  AccordionTriggerProps,
} from '../../typings/components';

type AccordionContextValue = {
  values: string[];
  toggle: (value: string) => void;
};

type AccordionItemContextValue = {
  open: boolean;
  disabled: boolean;
  toggle: () => void;
  contentId: string;
  backgroundColor: NeoBgColor;
  /** The line between the trigger and the content. */
  rule: ViewStyle;
};

const AccordionContext = createContext<AccordionContextValue | null>(null);

const AccordionItemContext = createContext<AccordionItemContextValue | null>(
  null
);

function useAccordionItem(component: string) {
  const context = useContext(AccordionItemContext);

  if (!context) {
    throw new Error(`<${component}> must be rendered inside <AccordionItem>.`);
  }

  return context;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type AccordionTriggerRef = ComponentRef<typeof Pressable>;

const toList = (value: string | string[] | null | undefined) =>
  value == null ? [] : Array.isArray(value) ? value : [value];

export const Accordion = memo(
  forwardRef<BoxRef, AccordionProps | AccordionPanelProps>((props, ref) =>
    'title' in props ? (
      <Panel ref={ref} {...props} />
    ) : (
      <AccordionGroup ref={ref} {...props} />
    )
  )
);

Accordion.displayName = 'Accordion';

const Panel = forwardRef<BoxRef, AccordionPanelProps>(
  (
    {
      title,
      children,
      expanded,
      defaultExpanded = false,
      onExpandedChange,
      fontSize,
      fontWeight,
      fontFamily,
      textColor,
      backgroundColor = 'surface',
      accessibilityLabel = title,
      ...props
    },
    ref
  ) => {
    const [internal, setInternal] = useState(defaultExpanded);
    const open = expanded ?? internal;
    const context = useMemo<AccordionContextValue>(
      () => ({
        values: open ? ['panel'] : [],
        toggle: () => {
          if (expanded === undefined) setInternal(!open);
          onExpandedChange?.(!open);
        },
      }),
      [expanded, onExpandedChange, open]
    );

    return (
      <AccordionContext.Provider value={context}>
        <AccordionItem
          {...props}
          value="panel"
          ref={ref}
          backgroundColor={backgroundColor}
        >
          <AccordionTrigger
            accessibilityLabel={accessibilityLabel}
            activeBackgroundColor={backgroundColor}
            fontSize={fontSize}
            fontWeight={fontWeight}
            fontFamily={fontFamily}
            textColor={textColor}
            indicator={
              <PanelIndicator
                open={open}
                backgroundColor={backgroundColor}
                textColor={textColor}
              />
            }
          >
            {title}
          </AccordionTrigger>
          <AccordionContent>{children}</AccordionContent>
        </AccordionItem>
      </AccordionContext.Provider>
    );
  }
);
Panel.displayName = 'AccordionPanel';

function PanelIndicator({
  open,
  backgroundColor,
  textColor,
}: Pick<AccordionPanelProps, 'textColor'> & {
  open: boolean;
  backgroundColor: NeoBgColor;
}) {
  const { theme } = useNeo();
  const duration = useMotionDuration();
  const color = resolveColors(
    textColor ?? resolveColorFromBG(backgroundColor, theme.colors),
    theme.colors
  );
  const turn = useMemo<ViewStyle>(
    () => ({
      position: 'absolute',
      transform: [{ rotate: open ? '0deg' : '90deg' }],
      transitionProperty: 'transform',
      transitionDuration: duration,
    }),
    [duration, open]
  );
  return (
    <View>
      <Glyph name="minus" color={color} />
      <Animated.View style={turn}>
        <Glyph name="minus" color={color} />
      </Animated.View>
    </View>
  );
}

const AccordionGroup = memo(
  forwardRef<BoxRef, AccordionProps>((accordionProps, ref) => {
    const { multiple, value, defaultValue, onChange, style, ...props } =
      accordionProps;

    const [internalValues, setInternalValues] = useState(() =>
      toList(defaultValue)
    );

    const controlled = value !== undefined;

    const values = useMemo(
      () => (controlled ? toList(value) : internalValues),
      [controlled, internalValues, value]
    );

    const toggle = useCallback(
      (item: string) => {
        const open = values.includes(item);
        const rest = multiple ? values.filter((other) => other !== item) : [];
        const next = open ? rest : [...rest, item];

        if (!controlled) {
          setInternalValues(next);
        }

        // The type of `onChange` follows from `multiple`, which destructuring has separated from it.
        (onChange as ((value: string | string[] | null) => void) | undefined)?.(
          multiple ? next : (next[0] ?? null)
        );
      },
      [controlled, multiple, onChange, values]
    );

    const context = useMemo(() => ({ values, toggle }), [toggle, values]);

    return (
      <AccordionContext.Provider value={context}>
        <Box ref={ref} style={[styles.accordion, style]} {...props} />
      </AccordionContext.Provider>
    );
  })
);

AccordionGroup.displayName = 'AccordionGroup';

export const AccordionItem = memo(
  forwardRef<BoxRef, AccordionItemProps>(
    (
      {
        value,
        disabled = false,

        backgroundColor = 'surface',
        border,
        borderColor,
        borderSize,
        radius,
        shadow,
        style,
        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();
      const accordion = useContext(AccordionContext);

      if (!accordion) {
        throw new Error('<AccordionItem> must be rendered inside <Accordion>.');
      }

      const contentId = useId();

      const open = accordion.values.includes(value);
      const toggleValue = accordion.toggle;

      const borderStyles = useBorderStyles({
        border,
        borderColor,
        borderSize,
        radius,
      });
      const { borderWidth, borderColor: ruleColor } = borderStyles;

      const context = useMemo<AccordionItemContextValue>(
        () => ({
          open,
          disabled,
          toggle: () => toggleValue(value),
          contentId,
          backgroundColor,
          rule: { borderTopWidth: borderWidth, borderTopColor: ruleColor },
        }),
        [
          backgroundColor,
          borderWidth,
          contentId,
          disabled,
          open,
          ruleColor,
          toggleValue,
          value,
        ]
      );

      return (
        <AccordionItemContext.Provider value={context}>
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
          />
        </AccordionItemContext.Provider>
      );
    }
  )
);

AccordionItem.displayName = 'AccordionItem';

export const AccordionTrigger = memo(
  forwardRef<AccordionTriggerRef, AccordionTriggerProps>(
    (
      {
        children,
        indicator,
        onPress,
        style,

        activeBackgroundColor = 'primary',

        fontFamily,
        fontSize = 'lg',
        fontWeight = 'bold',
        textColor,

        ...props
      },
      ref
    ) => {
      const { theme, config } = useNeo();
      const duration = useMotionDuration();
      const { open, disabled, toggle, contentId, backgroundColor } =
        useAccordionItem('AccordionTrigger');

      const color =
        open && activeBackgroundColor !== backgroundColor
          ? resolveColorFromBG(activeBackgroundColor, theme.colors)
          : (textColor ?? resolveColorFromBG(backgroundColor, theme.colors));
      const resolvedColor = resolveColors(color, theme.colors);

      const triggerStyles = useMemo<ViewStyle>(
        () => ({
          padding: config.spacing.lg,
          backgroundColor: open
            ? resolveColors(activeBackgroundColor, theme.colors)
            : 'transparent',
          opacity: disabled ? 0.5 : 1,
          ...(theme.animation && {
            transitionProperty: ['backgroundColor', 'opacity'],
            transitionDuration: duration,
            transitionTimingFunction: 'ease-in-out',
          }),
        }),
        [
          activeBackgroundColor,
          config.spacing.lg,
          disabled,
          duration,
          open,
          theme,
        ]
      );

      const handlePress: RNPressableProps['onPress'] = (event) => {
        toggle();
        onPress?.(event);
      };

      return (
        <AnimatedPressable
          ref={ref}
          accessibilityRole="button"
          aria-expanded={open}
          aria-controls={Platform.OS === 'web' ? contentId : undefined}
          disabled={disabled}
          onPress={handlePress}
          style={[styles.trigger, triggerStyles, style]}
          {...props}
        >
          {({ pressed }) => (
            <>
              {pressed ? <PressedTint color={resolvedColor} /> : null}

              <View style={styles.label}>
                {wrapText(children, {
                  color,
                  fontFamily,
                  fontSize,
                  fontWeight,
                })}
              </View>

              <View aria-hidden>
                {indicator === undefined ? (
                  <Chevron open={open} color={resolvedColor} />
                ) : (
                  wrapText(
                    typeof indicator === 'function'
                      ? indicator(open)
                      : indicator,
                    { color, fontFamily, fontSize, fontWeight }
                  )
                )}
              </View>
            </>
          )}
        </AnimatedPressable>
      );
    }
  )
);

AccordionTrigger.displayName = 'AccordionTrigger';

function Chevron({
  open,
  color,
}: {
  open: boolean;
  color: string | undefined;
}) {
  const duration = useMotionDuration();

  const turn = useMemo<ViewStyle>(
    () => ({
      transform: [{ rotate: open ? '180deg' : '0deg' }],
      ...(duration > 0 && {
        transitionProperty: 'transform',
        transitionDuration: duration,
        transitionTimingFunction: 'ease-in-out',
      }),
    }),
    [open, duration]
  );

  return (
    <Animated.View style={turn}>
      <Glyph name="chevron-down" color={color} />
    </Animated.View>
  );
}

export const AccordionContent = memo(
  forwardRef<BoxRef, AccordionContentProps>(
    ({ padding = 'lg', children, ...props }, ref) => {
      const { theme } = useNeo();
      const { open, contentId, backgroundColor, rule } =
        useAccordionItem('AccordionContent');

      const duration = useMotionDuration();
      const animated = duration > 0;

      // An item that starts open shows its content at its own height until that is measured.
      const [height, setHeight] = useState<number>();
      const [settled, setSettled] = useState(!open);
      const free = open && (!animated || (!settled && height === undefined));

      useEffect(() => {
        if (height !== undefined) {
          setSettled(true);
        }
      }, [height]);

      const leaving = useLeaving(open, duration);

      const color = resolveColorFromBG(
        props.backgroundColor ?? backgroundColor,
        theme.colors
      );

      const slide = useMemo<ViewStyle>(
        () => ({
          opacity: open ? 1 : 0,
          height: free ? undefined : open ? (height ?? 0) : 0,
          ...(animated && {
            transitionProperty: ['height', 'opacity'],
            // Reanimated can't animate from no height to a number: it would
            // show the content closed for a frame.
            transitionDuration: settled ? duration : 0,
            transitionTimingFunction: 'ease-in-out',
          }),
        }),
        [animated, free, height, open, settled, duration]
      );

      return (
        <Animated.View id={contentId} style={[styles.clip, slide]}>
          {open || (animated && leaving) ? (
            <View
              pointerEvents={open ? 'auto' : 'none'}
              aria-hidden={!open}
              onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
              style={[rule, !free && styles.measured]}
            >
              <Box ref={ref} padding={padding} {...props}>
                {wrapText(children, { color })}
              </Box>
            </View>
          ) : null}
        </Animated.View>
      );
    }
  )
);

AccordionContent.displayName = 'AccordionContent';

/** Stays true after closing for as long as the content needs to slide shut. */
function useLeaving(open: boolean, duration: number) {
  const [leaving, setLeaving] = useState(open);

  useEffect(() => {
    if (open) {
      setLeaving(true);
      return undefined;
    }

    // A little longer than the transition, which starts some frames later.
    const timer = setTimeout(() => setLeaving(false), duration + 50);
    return () => clearTimeout(timer);
  }, [duration, open]);

  return leaving;
}

const styles = StyleSheet.create({
  accordion: {
    gap: 12,
  },
  clip: {
    overflow: 'hidden',
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    // Keeps the browser's focus ring inside the item, which would cut it off.
    outlineOffset: -2,
  },
  label: {
    flex: 1,
  },
  // Out of the flow, so its height doesn't depend on how far the item has opened.
  measured: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
});
