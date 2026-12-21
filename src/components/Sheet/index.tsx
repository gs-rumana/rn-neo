import {
  type ComponentRef,
  forwardRef,
  memo,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  type ModalProps,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import Box, { type BoxRef } from '../Box';
import { capRadius, wrapText } from '../internal/parts';
import Text from '../Text';

import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { useSpacingStyles } from '../../core/hooks/styles/useSpacingStyles';
import { fill } from '../../core/styles/fill';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';

import type { SheetProps } from '../../typings/components';

const AnimatedBox = Animated.createAnimatedComponent(Box);

// Without a safe-area dependency, this clears the home indicator and the gesture bar on most phones.
const DEFAULT_BOTTOM_INSET = Platform.select({
  ios: 34,
  android: 24,
  default: 0,
});

// iOS turns the screen upright for a Modal that doesn't list the orientation it is opened in.
const ORIENTATIONS: ModalProps['supportedOrientations'] = [
  'portrait',
  'portrait-upside-down',
  'landscape',
];

// Pixels per millisecond.
const FLICK = 0.5;

const HANDLE_SLOP = { bottom: 12 };

const web = Platform.OS === 'web';

const Sheet = memo(
  forwardRef<BoxRef, SheetProps>(({ visible, onClose, ...props }, ref) => {
    const { theme } = useNeo();

    const duration = theme.animation ? (theme.animationDuration ?? 0) : 0;

    // Keeps the Modal up after `visible` turned false, for as long as the sheet slides down.
    const [present, setPresent] = useState(visible);
    const [shown, setShown] = useState(false);

    useEffect(() => {
      if (visible) {
        setPresent(true);
        return undefined;
      }

      const timer = setTimeout(
        () => {
          setPresent(false);
          setShown(false);
        },
        // The slide starts a frame or two after this render.
        duration && duration + 32
      );

      return () => clearTimeout(timer);
    }, [visible, duration]);

    const requestClose = () => {
      if (visible) onClose();
    };

    return (
      <Modal
        visible={visible || present}
        transparent
        animationType="none"
        onRequestClose={requestClose}
        onShow={() => setShown(true)}
        statusBarTranslucent
        supportedOrientations={ORIENTATIONS}
        // Names the dialog on web. Native ignores it.
        aria-label={props.accessibilityLabel ?? props.title}
      >
        <SheetPanel
          {...props}
          ref={ref}
          open={visible && shown}
          duration={duration}
          onClose={requestClose}
        />
      </Modal>
    );
  })
);

Sheet.displayName = 'Sheet';

export default Sheet;

type SheetPanelProps = Omit<SheetProps, 'visible'> & {
  open: boolean;
  duration: number;
};

const SheetPanel = forwardRef<BoxRef, SheetPanelProps>(
  (
    {
      open,
      duration,
      onClose,
      children,

      title,
      titleColor,
      description,
      footer,

      dismissable = true,
      scrollable = true,
      bottomInset = DEFAULT_BOTTOM_INSET,
      backdropColor = 'rgba(0,0,0,0.5)',

      backgroundColor = 'surface',
      border,
      borderColor,
      borderSize,
      radius,
      shadow = false,
      style,

      padding = 'xl',
      paddingVertical,
      paddingHorizontal,
      paddingTop,
      paddingBottom,
      paddingLeft,
      paddingRight,

      ...boxProps
    },
    ref
  ) => {
    const { theme } = useNeo();

    const color = resolveColorFromBG(backgroundColor, theme.colors);

    // The parts are ruled off with the same line the sheet is drawn with.
    const rule = useBorderStyles({ border, borderColor, borderSize, radius });

    const spacing: ViewStyle = useSpacingStyles({
      padding,
      paddingVertical,
      paddingHorizontal,
      paddingTop,
      paddingBottom,
      paddingLeft,
      paddingRight,
    });

    const [height, setHeight] = useState(0);

    // Part of the height that is below the screen: 0 is open, 1 is closed.
    const hidden = useSharedValue(1);

    // Counts swipes, so a sheet that stays `visible` after one goes back up.
    const [swipes, setSwipes] = useState(0);

    const measured = height > 0;

    useEffect(() => {
      if (!measured) return;

      const target = open ? 0 : 1;

      hidden.set(
        duration
          ? withTiming(target, {
              duration,
              easing: open ? Easing.out(Easing.quad) : Easing.in(Easing.quad),
            })
          : target
      );
    }, [open, measured, swipes, duration, hidden]);

    // Reanimated needs the dependencies on web, and warns about them elsewhere.
    const panelStyle = useAnimatedStyle(
      () => ({
        // The first frame is only there to be measured.
        opacity: height ? 1 : 0,
        transform: [{ translateY: hidden.get() * height }],
      }),
      web ? [height, hidden] : undefined
    );

    const backdropStyle = useAnimatedStyle(
      () => ({ opacity: 1 - hidden.get() }),
      web ? [hidden] : undefined
    );

    // The responder is created once: a new one would lose the swipe in progress.
    const latest = useRef({ open, height, onClose });

    useEffect(() => {
      latest.current = { open, height, onClose };
    });

    const [responder] = useState(() =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        // Takes the touch over from the handle.
        onMoveShouldSetPanResponder: (_event, { dx, dy }) =>
          Math.abs(dy) > 4 && Math.abs(dy) > Math.abs(dx),
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_event, { dy }) => {
          if (latest.current.open) {
            hidden.set(Math.max(0, dy) / latest.current.height);
          }
        },
        onPanResponderRelease: (_event, { dy, vy }) => {
          const far = dy > latest.current.height / 3;

          if (dy > 0 && (far || vy > FLICK)) latest.current.onClose();
          setSwipes((count) => count + 1);
        },
        onPanResponderTerminate: () => setSwipes((count) => count + 1),
      })
    );

    const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
    const content = useRef<ComponentRef<typeof View>>(null);
    const scrollY = useRef(0);

    // The keyboard makes the sheet shorter, which can leave the focused input below the fold.
    const revealInput = (viewport: number) => {
      if (web || !content.current) return;

      TextInput.State.currentlyFocusedInput()?.measureLayout(
        content.current,
        (_x, y, _width, inputHeight) => {
          const target = y + inputHeight + 12 - viewport;

          if (target > scrollY.current) scroll.current?.scrollTo({ y: target });
        },
        // The input is somewhere else, for example in the footer.
        () => {}
      );
    };

    const body = wrapText(children, { color });
    const heading = !!title || !!description;

    return (
      <>
        <Animated.View
          aria-hidden
          style={[
            styles.backdrop,
            { backgroundColor: backdropColor },
            backdropStyle,
          ]}
          onStartShouldSetResponder={() => true}
          onResponderRelease={dismissable ? onClose : undefined}
        />

        <KeyboardAvoidingView
          behavior="padding"
          // The keyboard covers what the inset is there to clear.
          keyboardVerticalOffset={-bottomInset}
          style={styles.container}
        >
          <AnimatedBox
            ref={ref}
            accessibilityViewIsModal
            onAccessibilityEscape={onClose}
            backgroundColor={backgroundColor}
            border={border ?? theme.border}
            borderColor={borderColor}
            borderSize={borderSize}
            radius={capRadius(rule)}
            shadow={shadow}
            {...boxProps}
            style={[
              styles.panel,
              openBottom,
              { paddingBottom: bottomInset },
              style,
              panelStyle,
            ]}
            onLayout={(event) => {
              setHeight(event.nativeEvent.layout.height);
              boxProps.onLayout?.(event);
            }}
          >
            {dismissable || heading ? (
              <View
                {...(dismissable && responder.panHandlers)}
                style={[
                  spacing,
                  styles.header,
                  dismissable && underHandle,
                  heading
                    ? {
                        borderBottomWidth: rule.borderWidth,
                        borderBottomColor: rule.borderColor,
                      }
                    : handleOnly,
                ]}
              >
                {dismissable ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Close sheet"
                    hitSlop={HANDLE_SLOP}
                    onPress={onClose}
                    style={styles.handle}
                  >
                    <View
                      style={[
                        styles.bar,
                        { backgroundColor: resolveColors(color, theme.colors) },
                      ]}
                    />
                  </Pressable>
                ) : null}

                {title ? (
                  <Text
                    accessibilityRole="header"
                    color={titleColor ?? color}
                    fontSize="xl"
                    fontWeight="bold"
                    style={styles.text}
                  >
                    {title}
                  </Text>
                ) : null}

                {description ? (
                  <Text color={color} style={styles.text}>
                    {description}
                  </Text>
                ) : null}
              </View>
            ) : null}

            {body.length === 0 ? null : scrollable ? (
              <ScrollView
                ref={scroll}
                bounces={false}
                keyboardShouldPersistTaps="handled"
                onLayout={(event) =>
                  revealInput(event.nativeEvent.layout.height)
                }
                onScroll={(event) => {
                  scrollY.current = event.nativeEvent.contentOffset.y;
                }}
                scrollEventThrottle={16}
              >
                <View ref={content} collapsable={false} style={spacing}>
                  {body}
                </View>
              </ScrollView>
            ) : (
              <View style={[spacing, styles.fill]}>{body}</View>
            )}

            {footer ? (
              <View
                style={[
                  spacing,
                  // Without content, the rule under the heading is right above.
                  !(heading && body.length === 0) && {
                    borderTopWidth: rule.borderWidth,
                    borderTopColor: rule.borderColor,
                  },
                ]}
              >
                {footer}
              </View>
            ) : null}
          </AnimatedBox>
        </KeyboardAvoidingView>
      </>
    );
  }
);

SheetPanel.displayName = 'SheetPanel';

// These three undo part of a shorthand such as `padding`. Web lets the shorthand
// win over a style from `StyleSheet.create`, so they are plain objects.

// The sheet continues past the edge of the screen instead of ending in a border.
const openBottom: ViewStyle = {
  borderBottomWidth: 0,
  borderBottomLeftRadius: 0,
  borderBottomRightRadius: 0,
};

// The handle takes the place of the padding above the title.
const underHandle: ViewStyle = {
  paddingTop: 0,
  ...(web && ({ touchAction: 'none', userSelect: 'none' } as object)),
};

const handleOnly: ViewStyle = { paddingBottom: 0 };

const styles = StyleSheet.create({
  backdrop: {
    ...fill,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    pointerEvents: 'box-none',
  },
  panel: {
    width: '100%',
    maxWidth: 640,
    maxHeight: '90%',
    overflow: 'hidden',
  },
  header: {
    alignItems: 'flex-start',
    gap: 4,
  },
  // Without this, web makes the text as wide as its longest word.
  text: {
    maxWidth: '100%',
  },
  handle: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    width: 96,
    height: 32,
    outlineOffset: -2,
  },
  bar: {
    width: 48,
    height: 5,
  },
  // Lets a list shrink to the height that is left and scroll.
  fill: {
    flexShrink: 1,
  },
});
