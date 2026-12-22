import {
  Children,
  type ComponentRef,
  forwardRef,
  isValidElement,
  memo,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  I18nManager,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable as RNPressable,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import Box from '../Box';
import Glyph from '../internal/Glyph';
import Pressable from '../Pressable';
import Text from '../Text';

import { isRTL } from '../../core/a11y/isRTL';
import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { useSpacingStyles } from '../../core/hooks/styles/useSpacingStyles';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';

import type { CarouselProps, CarouselRef } from '../../typings/components';

const isWeb = Platform.OS === 'web';

const TARGET = 44;

// Scroll events stop this long before the carousel counts as resting. Momentum
// events would tell, but Android and the web don't send them for every scroll.
const REST_DELAY = 120;
const RETRY_DELAY = 50;

// Room for the focus ring of a slide, on the sides where no shadow falls.
const RING = 4;

type KeyEvent = {
  key: string;
  target: unknown;
  currentTarget: unknown;
  preventDefault: () => void;
};

const clamp = (value: number, max: number) =>
  Math.min(Math.max(Math.trunc(value) || 0, 0), Math.max(max, 0));

const Carousel = memo(
  forwardRef<CarouselRef, CarouselProps>(
    (
      {
        children,
        defaultIndex = 0,
        onIndexChange,

        peek: peekProp = 0,
        gap = 12,
        dots = true,
        arrows = false,
        activeColor = 'primary',

        accessibilityLabel,
        style,
        testID,

        ...spacingProps
      },
      ref
    ) => {
      const { theme, config } = useNeo();
      const spacingStyles = useSpacingStyles(spacingProps);

      const slides = Children.toArray(children);
      const count = slides.length;
      const last = count - 1;

      const [rawIndex, setIndex] = useState(defaultIndex);
      const index = clamp(rawIndex, last);

      const [layout, setLayout] = useState({
        width: 0,
        rtl: I18nManager.isRTL,
      });
      const { width, rtl } = layout;

      const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
      const scroll = useRef({
        offset: 0,
        contentWidth: 0,
        /** Slide a press or a new layout is on its way to. */
        target: null as number | null,
        dragging: false,
        /** Slide it last came to rest on. */
        rested: null as number | null,
        /** How often a slide can still be put back in its place. */
        retries: 0,
        timer: undefined as ReturnType<typeof setTimeout> | undefined,
      });

      // Slides fill the width, less the next one's edge and the gap before it.
      const peek = Math.max(peekProp, 0);
      const slideWidth = peek > 0 ? Math.max(width - gap - peek, 1) : width;
      const step = slideWidth + gap;

      // A scroll view cuts off the shadows of its slides, so it reaches past
      // the carousel by a shadow's width, though never as far as the next slide.
      const shadow = Math.max(...Object.values(config.shadowSize));
      const side = Math.min(shadow, gap);
      const ring = isWeb ? Math.min(RING, gap - side) : 0;
      // The next slide shows on the right already when it peeks in from there.
      const right = peek > 0 && !rtl ? 0 : side;

      const furthest = Math.max(count * step - gap - width + (side - right), 0);
      const offsetOf = (slide: number) => Math.min(slide * step, furthest);

      const scrollToSlide = (slide: number, animated: boolean) => {
        const offset = offsetOf(slide);

        // Everyone counts from the left, except browsers: there the start is
        // zero, and what's to the left of it is negative.
        const x = !rtl ? offset : isWeb ? -offset : furthest - offset;

        scrollRef.current?.scrollTo({ x, animated });
      };

      const rest = () => {
        const state = scroll.current;
        if (!width || !count || state.dragging) return;

        // A scroll can reach the native view before the layout it was meant for,
        // which then cuts it short or moves the content once more.
        if (
          state.retries > 0 &&
          state.target !== null &&
          Math.abs(offsetOf(state.target) - state.offset) > 2
        ) {
          state.retries--;
          scrollToSlide(state.target, false);
          waitForRest(RETRY_DELAY);
          return;
        }

        const { slide, distance } = nearest(state.offset);

        // Not snapped yet, for example with two fingers still on a trackpad.
        if (isWeb && distance > 2) return;

        // Where slides are narrow the last ones share an offset.
        const { target } = state;
        const next =
          target !== null &&
          target <= last &&
          Math.abs(offsetOf(target) - state.offset) <= 2
            ? target
            : slide;

        state.target = null;
        setIndex(next);

        if (next !== state.rested) {
          state.rested = next;
          onIndexChange?.(next);
        }
      };

      const nearest = (offset: number) => {
        let slide = 0;
        let distance = Infinity;

        for (let i = 0; i < count; i++) {
          const away = Math.abs(offsetOf(i) - offset);

          if (away <= distance) {
            slide = i;
            distance = away;
          }
        }

        return { slide, distance };
      };

      const waitForRest = (delay = REST_DELAY) => {
        const state = scroll.current;
        clearTimeout(state.timer);
        state.timer = setTimeout(() => latest.current.rest(), delay);
      };

      useEffect(() => {
        const state = scroll.current;

        return () => clearTimeout(state.timer);
      }, []);

      const goTo = (slide: number, animated = true) => {
        if (!count) return;

        const next = clamp(slide, last);
        const state = scroll.current;

        state.target = next;
        state.retries = 0;
        setIndex(next);
        scrollToSlide(next, animated && !!theme.animation);
        // Longer, as no scroll event may come at all, or the first one late.
        waitForRest(400);
      };

      const move = (by: number, announce = false) => {
        const from = scroll.current.target ?? index;
        const next = clamp(from + by, last);
        if (next === from) return;

        goTo(next);

        // Does nothing on the web, which has the live region below.
        if (announce) {
          AccessibilityInfo.announceForAccessibility(
            `Slide ${next + 1} of ${count}`
          );
        }
      };

      useImperativeHandle(ref, () => ({
        scrollTo: goTo,
        next: () => move(1),
        previous: () => move(-1),
      }));

      // A new width moves every slide, and a removed one can leave the carousel
      // past its end. Go back to where it was, without a scroll to see.
      const place = () => {
        const state = scroll.current;
        if (!width || !count) return;

        if (state.rested === null) {
          state.rested = index;
        }

        state.target = index;
        state.retries = isWeb ? 0 : 10;
        scrollToSlide(index, false);
        waitForRest(state.retries ? RETRY_DELAY : undefined);
      };

      // For timers and native events that outlive the render they started in.
      const latest = useRef({ rest, place });
      useLayoutEffect(() => {
        latest.current = { rest, place };
      });

      useLayoutEffect(() => {
        latest.current.place();
      }, [step, furthest, rtl, count]);

      const handleLayout = (event: LayoutChangeEvent) => {
        const next = {
          width: event.nativeEvent.layout.width,
          rtl: isRTL(scrollRef.current),
        };

        if (next.width !== width || next.rtl !== rtl) {
          setLayout(next);
        }
      };

      const handleScroll = ({
        nativeEvent,
      }: NativeSyntheticEvent<NativeScrollEvent>) => {
        const { contentOffset, contentSize, layoutMeasurement } = nativeEvent;
        const state = scroll.current;

        state.offset = isWeb
          ? Math.abs(contentOffset.x)
          : rtl
            ? contentSize.width - layoutMeasurement.width - contentOffset.x
            : contentOffset.x;

        if (state.target === null && width && count) {
          setIndex(nearest(state.offset).slide);
        }

        waitForRest();
      };

      const startDrag = () => {
        scroll.current.dragging = true;
        scroll.current.target = null;
      };

      const endDrag = () => {
        scroll.current.dragging = false;
        waitForRest();
      };

      const handleKeyDown = (event: KeyEvent) => {
        // Keys pressed inside a slide belong to what's in the slide.
        if (event.target !== event.currentTarget) return;

        const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
        const back = rtl ? 'ArrowRight' : 'ArrowLeft';

        if (event.key === forward) move(1);
        else if (event.key === back) move(-1);
        else if (event.key === 'Home') goTo(0);
        else if (event.key === 'End') goTo(last);
        else return;

        event.preventDefault();
      };

      // Off-screen slides are out of the tab order on the web. Phones scroll to
      // what the screen reader moves to by themselves, so there they stay.
      const isOffScreen = (slide: number) => {
        if (!isWeb || slide === index) return false;

        const start = slide * step - offsetOf(index);

        return start >= width || start + slideWidth <= 0;
      };

      const several = count > 1;
      const snapping = several && width > 0;
      // iOS only stops a hard swipe at the next slide with an interval, and
      // that needs every slide to rest a full step after the one before.
      const evenSteps = Platform.OS === 'ios' && peek === 0;

      return (
        <View
          testID={testID}
          style={[spacingStyles, style]}
          {...(isWeb && {
            'role': 'group',
            'aria-label': accessibilityLabel,
            'aria-roledescription': 'carousel',
          })}
        >
          <View onLayout={handleLayout}>
            <ScrollView
              ref={scrollRef}
              horizontal
              scrollEnabled={several}
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              // Leaves the tap on the iOS status bar to the page around it.
              scrollsToTop={false}
              decelerationRate="fast"
              disableIntervalMomentum
              snapToInterval={snapping && evenSteps ? step : undefined}
              snapToOffsets={
                snapping && !evenSteps
                  ? slides.map((_, slide) => offsetOf(slide))
                  : undefined
              }
              scrollEventThrottle={16}
              onScroll={handleScroll}
              {...(isWeb
                ? {
                    onTouchStart: startDrag,
                    onTouchEnd: endDrag,
                    onTouchCancel: endDrag,
                    onKeyDown: handleKeyDown,
                    tabIndex: several ? 0 : undefined,
                  }
                : {
                    onScrollBeginDrag: startDrag,
                    onScrollEndDrag: endDrag,
                    // Until now the native view may have been too narrow.
                    onContentSizeChange: (contentWidth: number) => {
                      if (contentWidth === scroll.current.contentWidth) return;

                      scroll.current.contentWidth = contentWidth;
                      latest.current.place();
                    },
                  })}
              style={[
                {
                  marginTop: -ring,
                  marginBottom: -shadow,
                  // Shadows fall to the right in right-to-left layouts too.
                  // `start` and `end` say which side that is.
                  [I18nManager.isRTL ? 'marginStart' : 'marginEnd']: -right,
                  [I18nManager.isRTL ? 'marginEnd' : 'marginStart']: -ring,
                },
                isWeb && several && webSnap(ring, right),
                // Not shown at the first slide before it is at `defaultIndex`.
                !width && index > 0 && styles.hidden,
              ]}
              contentContainerStyle={[
                {
                  gap,
                  paddingTop: ring,
                  paddingBottom: shadow,
                  [I18nManager.isRTL ? 'paddingStart' : 'paddingEnd']: side,
                  [I18nManager.isRTL ? 'paddingEnd' : 'paddingStart']: ring,
                },
                !width && styles.measuring,
              ]}
            >
              {slides.map((slide, position) => (
                <View
                  key={isValidElement(slide) ? slide.key : position}
                  style={[
                    // Until it is measured, a slide is as wide as the carousel.
                    styles.slide,
                    width > 0 && { width: slideWidth },
                    isWeb && webSnapStop,
                  ]}
                  {...(isWeb && {
                    'role': 'group',
                    'aria-roledescription': 'slide',
                    'aria-label': `${position + 1} of ${count}`,
                    'inert': isOffScreen(position),
                  })}
                >
                  {typeof slide === 'string' || typeof slide === 'number' ? (
                    <Text>{slide}</Text>
                  ) : (
                    slide
                  )}
                </View>
              ))}
            </ScrollView>
          </View>

          {several && (dots || arrows) ? (
            <View
              style={[
                styles.controls,
                arrows && styles.withArrows,
                !dots && styles.arrowsOnly,
              ]}
            >
              {arrows ? (
                <Arrow
                  name="previous"
                  disabled={index === 0}
                  onPress={() => move(-1, true)}
                />
              ) : null}

              {dots ? (
                <Dots
                  index={index}
                  count={count}
                  activeColor={activeColor}
                  label={accessibilityLabel}
                  fits={
                    !width ||
                    count * TARGET <=
                      width - (arrows ? 2 * (TARGET + styles.controls.gap) : 0)
                  }
                  onSelect={goTo}
                  onMove={move}
                  onKeyDown={handleKeyDown}
                />
              ) : null}

              {arrows ? (
                <Arrow
                  name="next"
                  disabled={index === last}
                  onPress={() => move(1, true)}
                />
              ) : null}
            </View>
          ) : null}

          {isWeb && several ? (
            <Text aria-live="polite" style={styles.announcement}>
              {`Slide ${index + 1} of ${count}`}
            </Text>
          ) : null}
        </View>
      );
    }
  )
);

Carousel.displayName = 'Carousel';

export default Carousel;

type ArrowProps = {
  name: 'previous' | 'next';
  disabled: boolean;
  onPress: () => void;
};

function Arrow({ name, disabled, onPress }: ArrowProps) {
  const { theme } = useNeo();

  return (
    <Pressable
      accessibilityLabel={name === 'next' ? 'Next slide' : 'Previous slide'}
      backgroundColor="surface"
      padding={0}
      disabled={disabled}
      onPress={onPress}
      style={[styles.arrow, disabled && styles.disabled]}
    >
      <Glyph
        name={name === 'next' ? 'chevron-end' : 'chevron-start'}
        color={theme.colors.onSurface}
      />
    </Pressable>
  );
}

type DotsProps = {
  index: number;
  count: number;
  activeColor: NonNullable<CarouselProps['activeColor']>;
  label: string | undefined;
  /** Whether every marker can have a touch target of its own. */
  fits: boolean;
  onSelect: (index: number) => void;
  onMove: (by: number) => void;
  onKeyDown: (event: KeyEvent) => void;
};

function Dots({
  index,
  count,
  activeColor,
  label,
  fits,
  onSelect,
  onMove,
  onKeyDown,
}: DotsProps) {
  const { theme } = useNeo();
  const borderStyles = useBorderStyles({});

  // Like the page control of iOS: one element to swipe up and down on, rather
  // than a stop at every marker. Browsers get a button per marker.
  const adjustable = !isWeb || !fits;

  const adjustableProps: object | false = adjustable && {
    'accessible': true,
    'accessibilityRole': 'adjustable',
    'accessibilityLabel': label ?? 'Slides',
    'aria-valuemin': 1,
    'aria-valuemax': count,
    'aria-valuenow': index + 1,
    'aria-valuetext': `${index + 1} of ${count}`,
    'accessibilityActions': [{ name: 'increment' }, { name: 'decrement' }],
    'onAccessibilityAction': (event: { nativeEvent: { actionName: string } }) =>
      onMove(event.nativeEvent.actionName === 'increment' ? 1 : -1),
    ...(isWeb && { tabIndex: 0, onKeyDown }),
  };

  if (!fits) {
    return (
      <View style={styles.counter} {...adjustableProps}>
        <Box
          backgroundColor={activeColor}
          border={theme.border}
          paddingHorizontal="md"
          paddingVertical="xs"
        >
          <Text
            color={resolveColorFromBG(activeColor, theme.colors)}
            fontWeight="bold"
            style={styles.count}
          >
            {`${index + 1} / ${count}`}
          </Text>
        </Box>
      </View>
    );
  }

  return (
    <View style={styles.dots} {...adjustableProps}>
      {Array.from({ length: count }, (_, slide) => {
        const active = slide === index;

        const markerStyles: ViewStyle = {
          width: active ? 32 : 14,
          backgroundColor: resolveColors(
            // Without a border the surface color alone wouldn't stand out.
            active ? activeColor : theme.border ? 'surface' : 'muted',
            theme.colors
          ),
          ...(theme.animation && {
            transitionProperty: ['width', 'backgroundColor'],
            transitionDuration: theme.animationDuration,
            transitionTimingFunction: 'ease-in-out',
          }),
        };

        return (
          <RNPressable
            key={slide}
            accessible={isWeb}
            importantForAccessibility={isWeb ? undefined : 'no'}
            accessibilityRole="button"
            accessibilityLabel={`Slide ${slide + 1} of ${count}`}
            {...(isWeb && { 'aria-current': active })}
            onPress={() => onSelect(slide)}
            style={styles.dot}
          >
            <Animated.View
              style={[styles.marker, borderStyles, markerStyles]}
            />
          </RNPressable>
        );
      })}
    </View>
  );
}

// CSS that React Native has no types for, and does with `snapToOffsets`.
const webSnap = (left: number, right: number) =>
  ({
    scrollSnapType: 'x mandatory',
    scrollPaddingLeft: left,
    scrollPaddingRight: right,
  }) as ViewStyle;

const webSnapStop = {
  scrollSnapAlign: 'start',
  scrollSnapStop: 'always',
} as ViewStyle;

const styles = StyleSheet.create({
  hidden: {
    opacity: 0,
  },
  slide: {
    width: '100%',
  },
  measuring: {
    width: '100%',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  withArrows: {
    marginTop: 16,
  },
  arrowsOnly: {
    justifyContent: 'flex-end',
    gap: 12,
  },
  arrow: {
    width: TARGET,
    height: TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  dots: {
    flexGrow: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dot: {
    width: TARGET,
    height: TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marker: {
    height: 14,
  },
  counter: {
    flexGrow: 1,
    minHeight: TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    fontVariant: ['tabular-nums'],
  },
  announcement: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0,
  },
});
