import { memo, useEffect, useSyncExternalStore } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
  FadeOutDown,
  FadeOutUp,
  LinearTransition,
} from 'react-native-reanimated';

import Alert from '../Alert';

import { useNeo } from '../../core/hooks/useNeo';

import { getSnapshot, subscribe, toast, type ToastItem } from './store';

import type { ToasterProps } from '../../typings/components';

const ANIMATION_DURATION = 200;

// Without a safe-area dependency, these clear the notch and the home indicator on most phones.
const DEFAULT_OFFSET = Platform.select({
  web: { top: 16, bottom: 16 },
  default: { top: 56, bottom: 40 },
});

type ToastCardProps = {
  item: ToastItem;
  position: NonNullable<ToasterProps['position']>;
  duration: number;
};

const ToastCard = memo(function ToastCard({
  item,
  position,
  duration,
}: ToastCardProps) {
  const { theme } = useNeo();

  const lifetime = item.duration ?? duration;

  useEffect(() => {
    if (lifetime <= 0 || !Number.isFinite(lifetime)) {
      return undefined;
    }

    const timeout = setTimeout(() => toast.dismiss(item.id), lifetime);

    return () => clearTimeout(timeout);
    // The title and description are dependencies so an update in place restarts the clock.
  }, [item.id, item.title, item.description, lifetime]);

  const top = position === 'top';

  return (
    <Animated.View
      style={styles.card}
      {...(theme.animation && {
        entering: (top ? FadeInUp : FadeInDown).duration(ANIMATION_DURATION),
        exiting: (top ? FadeOutUp : FadeOutDown).duration(ANIMATION_DURATION),
        layout: LinearTransition.duration(ANIMATION_DURATION),
      })}
    >
      <Pressable
        accessibilityHint="Dismisses the notification"
        onPress={() => {
          item.onPress?.();
          toast.dismiss(item.id);
        }}
      >
        <Alert
          accessibilityLiveRegion="polite"
          title={item.title}
          description={item.description}
          icon={item.icon}
          backgroundColor={item.backgroundColor}
        />
      </Pressable>
    </Animated.View>
  );
});

const Toaster = memo(function Toaster({
  position = 'top',
  offset,
  max = 3,
  duration = 3000,
  style,
}: ToasterProps) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  const overflow = items.length - max;

  useEffect(() => {
    if (overflow > 0) {
      getSnapshot()
        .slice(0, overflow)
        .forEach((item) => toast.dismiss(item.id));
    }
  }, [overflow]);

  const visible = overflow > 0 ? items.slice(overflow) : items;

  return (
    <View
      style={[
        styles.host,
        { [position]: offset ?? DEFAULT_OFFSET[position] },
        style,
      ]}
    >
      {/* The newest toast sits nearest the edge the stack grows from. */}
      {(position === 'top' ? [...visible].reverse() : visible).map((item) => (
        <ToastCard
          key={item.id}
          item={item}
          position={position}
          duration={duration}
        />
      ))}
    </View>
  );
});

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
