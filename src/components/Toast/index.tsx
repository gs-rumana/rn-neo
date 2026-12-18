import {
  forwardRef,
  memo,
  useEffect,
  useLayoutEffect,
  useSyncExternalStore,
} from 'react';
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeOutDown,
  FadeOutUp,
  LinearTransition,
} from 'react-native-reanimated';

import Alert from '../Alert';
import { type BoxRef } from '../Box';

import { useNeo } from '../../core/hooks/useNeo';

import {
  configure,
  getSnapshot,
  subscribe,
  toast,
  type ToastItem,
} from './store';

import type { ToasterProps } from '../../typings/components';

// Without a safe-area dependency, these clear the notch and the home indicator on most phones.
const DEFAULT_OFFSET = Platform.select({
  web: { top: 16, bottom: 16 },
  default: { top: 56, bottom: 40 },
});

// useEffect only on the server, where neither runs, to avoid the SSR warning.
const useIsomorphicLayoutEffect =
  Platform.OS === 'web' && !('document' in globalThis)
    ? useEffect
    : useLayoutEffect;

type ToastCardProps = {
  item: ToastItem;
  position: NonNullable<ToasterProps['position']>;
};

const ToastCard = memo(function ToastCard({ item, position }: ToastCardProps) {
  const { theme } = useNeo();

  const label =
    [item.title, item.description].filter(Boolean).join(', ') || undefined;

  // iOS has no live regions, so native platforms announce each fire
  // explicitly. On web the role="alert" wrapper below does it.
  useEffect(() => {
    if (Platform.OS !== 'web' && label) {
      AccessibilityInfo.announceForAccessibilityWithOptions(label, {
        queue: true,
      });
    }
  }, [item.version, label]);

  const top = position === 'top';
  const motion = theme.animation ? theme.animationDuration : undefined;

  return (
    <Animated.View
      // A button's children are presentational on web, so the alert role
      // goes on this wrapper rather than on the Alert inside the Pressable.
      accessibilityRole={Platform.OS === 'web' ? 'alert' : undefined}
      style={styles.card}
      {...(motion !== undefined && {
        entering: (top ? FadeInUp : FadeInDown).duration(motion),
        exiting: (top ? FadeOutUp : FadeOutDown).duration(motion),
        layout: LinearTransition.duration(motion),
      })}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Dismisses the notification"
        onPress={() => {
          item.onPress?.();
          toast.dismiss(item.id);
        }}
      >
        <Alert
          accessibilityRole="none"
          title={item.title}
          description={item.description}
          icon={item.icon}
          backgroundColor={item.backgroundColor}
        />
      </Pressable>
    </Animated.View>
  );
});

const Toaster = memo(
  forwardRef<BoxRef, ToasterProps>(
    ({ position = 'top', offset, max = 3, duration = 3000, style }, ref) => {
      const items = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

      // Timers and eviction run in the store; it only needs this Toaster's
      // settings. A layout effect applies them before any passive effect in
      // the tree, so a toast fired from a mount effect already gets them.
      useIsomorphicLayoutEffect(() => {
        configure({ duration, max });
      }, [duration, max]);

      // Guards the render until the store has applied this `max`.
      const visible =
        items.length > max ? items.slice(items.length - max) : items;

      return (
        <View
          ref={ref}
          style={[
            styles.host,
            { [position]: offset ?? DEFAULT_OFFSET[position] },
            style,
          ]}
        >
          {/* The newest toast sits nearest the edge the stack grows from. */}
          {(position === 'top' ? [...visible].reverse() : visible).map(
            (item) => (
              <ToastCard key={item.id} item={item} position={position} />
            )
          )}
        </View>
      );
    }
  )
);

Toaster.displayName = 'Toaster';

export { toast };
export default Toaster;

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 1000,
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    // Touches outside a toast fall through to the screen underneath.
    pointerEvents: 'box-none',
  },
  card: {
    width: '100%',
    maxWidth: 420,
  },
});
