import { forwardRef, memo, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  View,
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import Box, { type BoxRef } from '../Box';
import { addSteps } from '../internal/addSteps';

import { isRTL } from '../../core/a11y/isRTL';
import { useNeo } from '../../core/hooks/useNeo';
import { useBackgroundStyles } from '../../core/hooks/styles/useBackgroundStyles';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { useShadowStyles } from '../../core/hooks/styles/useShadowStyles';
import { fill } from '../../core/styles/fill';

import type { ComponentSize, SliderProps } from '../../typings/components';

const SIZE_MAP: Record<
  ComponentSize,
  { track: number; thumbWidth: number; thumbHeight: number }
> = {
  sm: { track: 10, thumbWidth: 16, thumbHeight: 24 },
  md: { track: 14, thumbWidth: 20, thumbHeight: 32 },
  lg: { track: 20, thumbWidth: 26, thumbHeight: 40 },
};

// How far a finger goes sideways before it drags the thumb. Less than the
// distance after which a native scroll view starts to scroll.
const DRAG_DISTANCE = 4;

// How far a finger may slip and still count as a tap.
const TAP_DISTANCE = 10;

type Drag = {
  touch: GestureResponderEvent['nativeEvent']['identifier'];
  pageX: number;
  pageY: number;
  mouse: boolean;
  /** Whether it started on the thumb, which then doesn't jump. */
  grabbed: boolean;
  /** Center of the thumb when it started, counted from the start edge. */
  center: number;
  /** -1 where the slider fills from the right. */
  direction: 1 | -1;
  /** The value passed to `onChange` last. */
  value: number;
};

type KeyEvent = {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  currentTarget: unknown;
  preventDefault: () => void;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const Slider = memo(
  forwardRef<BoxRef, SliderProps>(
    (
      {
        value,
        onChange,
        onChangeEnd,
        min = 0,
        max = 1,
        step = 0,
        disabled = false,

        size = 'md',
        fillColor = 'primary',
        thumbColor = 'secondary',
        backgroundColor = 'surface',

        border,
        borderColor,
        borderSize,
        radius,

        shadow,
        shadowColor,
        shadowSize = 'sm',

        formatValue,
        accessibilityLabel,
        style,
        testID,

        ...spacingProps
      },
      ref
    ) => {
      const { theme } = useNeo();

      const [held, setHeld] = useState(false);
      const drag = useRef<Drag>(null);
      const width = useRef(0);

      const { track, thumbWidth, thumbHeight } = SIZE_MAP[size];

      // An empty or backwards range has nowhere to go: the thumb stays at the start.
      const range = Number.isFinite(max - min) ? Math.max(max - min, 0) : 0;
      const enabled = !disabled && range > 0;
      const current =
        range > 0 && !Number.isNaN(value) ? clamp(value, min, max) : min;
      const ratio = range > 0 ? (current - min) / range : 0;

      const stepped = step > 0;
      // Without a step, the keyboard still needs one.
      const unit = stepped ? step : range / 100;
      const lastStep = Math.floor(range / unit + 1e-9);

      const valueAtStep = (count: number) =>
        !stepped && count >= lastStep
          ? max
          : addSteps(min, clamp(count, 0, lastStep), unit);

      const valueAt = (center: number) => {
        const travel = width.current - thumbWidth;
        const moved = clamp((center - thumbWidth / 2) / travel, 0, 1);

        // Adding up fractions of the range can end just short of `max`.
        if (!stepped) return moved === 1 ? max : min + moved * range;

        return valueAtStep(Math.round((moved * range) / step));
      };

      const change = (next: number) => {
        if (drag.current && drag.current.value !== next) {
          drag.current.value = next;
          onChange(next);
        }
      };

      const start = (event: GestureResponderEvent) => {
        const { nativeEvent, currentTarget } = event;
        const direction = isRTL(currentTarget) ? -1 : 1;
        const x =
          direction === 1
            ? nativeEvent.locationX
            : width.current - nativeEvent.locationX;
        const center = thumbWidth / 2 + ratio * (width.current - thumbWidth);
        const grabbed = Math.abs(x - center) <= thumbWidth / 2;
        const mouse = (nativeEvent as { type?: string }).type === 'mousedown';

        drag.current = {
          touch: nativeEvent.identifier,
          pageX: nativeEvent.pageX,
          pageY: nativeEvent.pageY,
          mouse,
          grabbed,
          center: grabbed ? center : x,
          direction,
          value,
        };
        setHeld(true);

        // A finger may be about to scroll the page, a mouse button can't.
        if (mouse && !grabbed) {
          change(valueAt(x));
        }

        return false;
      };

      const distance = ({ nativeEvent }: GestureResponderEvent) => ({
        // React Native Web leaves these out at the very edge of the page.
        x: (nativeEvent.pageX || 0) - (drag.current?.pageX ?? 0),
        y: (nativeEvent.pageY || 0) - (drag.current?.pageY ?? 0),
      });

      const shouldDrag = (event: GestureResponderEvent) => {
        if (!enabled || !drag.current) return false;

        const { x, y } = distance(event);

        return (
          drag.current.mouse ||
          (Math.abs(x) > DRAG_DISTANCE && Math.abs(x) > Math.abs(y))
        );
      };

      const move = (event: GestureResponderEvent) => {
        if (
          !enabled ||
          !drag.current ||
          event.nativeEvent.identifier !== drag.current.touch
        ) {
          return;
        }

        const { center, direction } = drag.current;

        // Here and not on grant: React Native calls that before the view inside
        // hears that it lost the touch, which lets go of the thumb.
        setHeld(true);
        change(valueAt(center + distance(event).x * direction));
      };

      const end = () => {
        const last = drag.current;

        drag.current = null;
        setHeld(false);

        if (last) {
          onChangeEnd?.(last.value);
        }
      };

      const tap = (event: GestureResponderEvent) => {
        const { x, y } = distance(event);

        if (!enabled || !drag.current || Math.hypot(x, y) > TAP_DISTANCE) {
          drag.current = null;
          setHeld(false);
          return;
        }

        if (!drag.current.grabbed) {
          change(valueAt(drag.current.center));
        }

        end();
      };

      /** For the keyboard and screen readers, where every press is a whole change. */
      const jumpTo = (next: number) => {
        if (next === value) return;

        onChange(next);
        onChangeEnd?.(next);
      };

      const nudge = (count: number) => {
        const position = (current - min) / unit;
        const next = valueAtStep(
          count +
            (count > 0
              ? Math.floor(position + 1e-9)
              : Math.ceil(position - 1e-9))
        );

        // The last step can lie before `max`, so up could lead back down.
        if ((next - current) * count > 0) {
          jumpTo(next);
          return next;
        }

        return undefined;
      };

      const handleAccessibilityAction = ({
        nativeEvent: { actionName },
      }: AccessibilityActionEvent) => {
        if (
          !enabled ||
          (actionName !== 'increment' && actionName !== 'decrement')
        ) {
          return;
        }

        const next = nudge(
          (actionName === 'increment' ? 1 : -1) * (stepped ? 1 : 10)
        );

        // TalkBack says a new percentage by itself, but not a new text.
        if (Platform.OS === 'android' && formatValue && next !== undefined) {
          AccessibilityInfo.announceForAccessibility(formatValue(next));
        }
      };

      const handleKeyDown = (event: KeyEvent) => {
        if (!enabled || event.altKey || event.ctrlKey || event.metaKey) return;

        const page = Math.max(1, Math.round(range / 10 / unit));
        const forward = isRTL(event.currentTarget) ? -1 : 1;

        const keys: Record<string, () => void> = {
          ArrowUp: () => nudge(1),
          ArrowDown: () => nudge(-1),
          ArrowRight: () => nudge(forward),
          ArrowLeft: () => nudge(-forward),
          PageUp: () => nudge(page),
          PageDown: () => nudge(-page),
          Home: () => jumpTo(valueAtStep(0)),
          End: () => jumpTo(valueAtStep(lastStep)),
        };

        if (keys[event.key]) {
          // Keeps the page from scrolling.
          event.preventDefault();
          keys[event.key]?.();
        }
      };

      const fillBackground = useBackgroundStyles({
        backgroundColor: fillColor,
      });
      const thumbBackground = useBackgroundStyles({
        backgroundColor: thumbColor,
      });

      const borderEnabled = border ?? theme.border ?? false;

      const thumbBorder = useBorderStyles({
        border: borderEnabled,
        borderColor,
        borderSize,
        radius,
      });

      const pressed = held && enabled;

      const shadowStyles = useShadowStyles(
        { shadow, shadowColor, shadowSize },
        pressed ? 2 : 1
      );

      const thumbStyles = useMemo<ViewStyle>(() => {
        const base = { width: thumbWidth, height: thumbHeight };

        if (!shadowStyles) {
          return base;
        }

        const offset = pressed ? shadowStyles.shadowSize : 0;

        return {
          ...base,
          boxShadow: `${shadowStyles.shadowSize}px ${shadowStyles.shadowSize}px 0 ${shadowStyles.shadowColor}`,
          transform: [{ translateX: offset }, { translateY: offset }],
          ...(theme.animation && {
            transitionProperty: ['boxShadow', 'transform'],
            transitionDuration: theme.animationDuration,
            transitionTimingFunction: 'ease-in-out',
          }),
        };
      }, [
        pressed,
        shadowStyles,
        theme.animation,
        theme.animationDuration,
        thumbHeight,
        thumbWidth,
      ]);

      const text = formatValue?.(current);

      return (
        <Box
          ref={ref}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={accessibilityLabel}
          accessibilityActions={ACTIONS}
          onAccessibilityAction={handleAccessibilityAction}
          // Without this, a double tap with VoiceOver counts as a touch in the
          // middle of the slider and jumps there.
          onAccessibilityTap={ignore}
          aria-disabled={disabled}
          aria-valuetext={text}
          // Native only takes whole numbers here, so it gets a percentage.
          {...(Platform.OS === 'web'
            ? {
                'aria-valuemin': min,
                'aria-valuemax': range > 0 ? max : min,
                'aria-valuenow': current,
                'tabIndex': disabled ? -1 : 0,
                'onKeyDown': handleKeyDown,
              }
            : {
                'aria-valuemin': 0,
                'aria-valuemax': 100,
                'aria-valuenow': Math.round(ratio * 100),
              })}
          testID={testID}
          // Fades the slider as one picture on Android, so the track doesn't show through the thumb.
          needsOffscreenAlphaCompositing={disabled}
          style={[disabled && styles.disabled, style]}
          // The view inside gets every touch first and handles taps. This one
          // takes over once the finger clearly goes sideways, and only then
          // keeps scroll views from taking the touch.
          onMoveShouldSetResponderCapture={shouldDrag}
          onResponderGrant={() => true}
          onResponderMove={move}
          onResponderTerminationRequest={() => false}
          onResponderRelease={end}
          onResponderTerminate={end}
          {...spacingProps}
        >
          <View
            onLayout={(event) => {
              width.current = event.nativeEvent.layout.width;
            }}
            onStartShouldSetResponder={() => enabled}
            onResponderGrant={start}
            onResponderRelease={tap}
            onResponderTerminate={() => setHeld(false)}
            style={[styles.touchArea, webTouchArea(enabled)]}
          >
            <Box
              backgroundColor={backgroundColor}
              border={borderEnabled}
              borderColor={borderColor}
              borderSize={borderSize}
              radius={radius}
              style={[styles.track, { height: track }]}
            >
              {/* Flex rather than offsets, because it needs no measuring and flips in RTL. */}
              <View
                style={[
                  fillBackground,
                  { flexBasis: thumbWidth / 2, flexGrow: ratio },
                ]}
              />
              <View
                style={{ flexBasis: thumbWidth / 2, flexGrow: 1 - ratio }}
              />
            </Box>

            <View style={styles.rail}>
              <View style={{ flexGrow: ratio }} />
              <Animated.View
                style={[thumbBackground, thumbBorder, thumbStyles]}
              />
              <View style={{ flexGrow: 1 - ratio }} />
            </View>
          </View>
        </Box>
      );
    }
  )
);

Slider.displayName = 'Slider';

export default Slider;

const ignore = () => {};

const ACTIONS = [{ name: 'increment' }, { name: 'decrement' }];

const webTouchArea = (enabled: boolean) =>
  Platform.OS === 'web'
    ? ({
        cursor: enabled ? 'pointer' : 'auto',
        // The browser keeps vertical swipes for scrolling, sideways ones come here.
        touchAction: 'pan-y',
        userSelect: 'none',
      } as ViewStyle)
    : undefined;

const styles = StyleSheet.create({
  disabled: {
    opacity: 0.5,
  },
  touchArea: {
    minHeight: 44,
    justifyContent: 'center',
    // Touch positions are then always measured from this view.
    pointerEvents: 'box-only',
  },
  track: {
    flexDirection: 'row',
    overflow: 'hidden',
  },
  rail: {
    ...fill,
    flexDirection: 'row',
    alignItems: 'center',
  },
});
