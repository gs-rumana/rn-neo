import {
  Children,
  createContext,
  forwardRef,
  isValidElement,
  memo,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { type ImageSourcePropType, StyleSheet, View } from 'react-native';

import Animated from 'react-native-reanimated';
import { useMotionDuration } from '../../core/hooks/useMotionDuration';

import Box, { type BoxRef } from '../Box';
import Text from '../Text';

import { getInitials } from './initials';

import { leftToRight } from '../../core/a11y/isRTL';
import { useNeo } from '../../core/hooks/useNeo';
import { fill } from '../../core/styles/fill';

import { resolveColorFromBG } from '../../resolvers/colors';

import type {
  AvatarGroupProps,
  AvatarProps,
  ComponentSize,
} from '../../typings/components';

const SIZE_MAP: Record<ComponentSize, number> = {
  sm: 32,
  md: 44,
  lg: 60,
};

type AvatarSize = ComponentSize | number;

const toPixels = (size: AvatarSize) =>
  typeof size === 'number' ? size : SIZE_MAP[size];

/** The size of the group around an avatar. */
const AvatarSizeContext = createContext<AvatarSize>('md');

export const Avatar = memo(
  forwardRef<BoxRef, AvatarProps>(
    (
      {
        source,
        name,
        fallback,
        size,
        textColor,

        backgroundColor = 'secondary',
        border,
        accessibilityLabel = name,
        style,

        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();
      const groupSize = useContext(AvatarSizeContext);
      const pixels = toPixels(size ?? groupSize);

      // By content, because `source` is often a new object on every render.
      const image = useMemo(
        () => (hasImage(source) ? JSON.stringify(source) : undefined),
        [source]
      );

      const [settled, setSettled] = useState<{ image: string; ok: boolean }>();
      const result = settled?.image === image ? settled : undefined;

      const settle = useCallback(
        (ok: boolean) => image !== undefined && setSettled({ image, ok }),
        [image]
      );
      // React Native Web loads the image again whenever these two change.
      const handleLoad = useCallback(() => settle(true), [settle]);
      const handleError = useCallback(() => settle(false), [settle]);

      const label = accessibilityLabel?.trim() || undefined;
      const duration = useMotionDuration();
      const fade = {
        transitionProperty: 'opacity',
        transitionDuration: duration,
        transitionTimingFunction: 'ease-out',
      } as const;

      const content = fallback || getInitials(name);
      // Two letters fill the tile well. A longer fallback, such as +128, is set smaller.
      const length =
        typeof fallback === 'string' || typeof fallback === 'number'
          ? Array.from(String(fallback)).length
          : 2;

      return (
        <Box
          ref={ref}
          accessible={!!label}
          accessibilityRole="image"
          accessibilityLabel={label}
          aria-hidden={!label}
          backgroundColor={backgroundColor}
          border={border ?? theme.border}
          style={[styles.avatar, { width: pixels, height: pixels }, style]}
          {...props}
        >
          <Animated.View
            aria-hidden={!!result?.ok}
            pointerEvents={result?.ok ? 'none' : 'auto'}
            style={[
              styles.fallback,
              fade,
              result?.ok ? styles.hidden : styles.visible,
            ]}
          >
            {typeof content === 'string' || typeof content === 'number' ? (
              <Text
                color={
                  textColor ?? resolveColorFromBG(backgroundColor, theme.colors)
                }
                fontWeight="bold"
                // The letters are a picture here, and have to fit in the tile.
                allowFontScaling={false}
                numberOfLines={1}
                ellipsizeMode="clip"
                style={[
                  styles.text,
                  { fontSize: pixels * Math.min(0.36, 1 / length) },
                ]}
              >
                {content}
              </Text>
            ) : (
              content
            )}
          </Animated.View>
          {source && image !== undefined && result?.ok !== false ? (
            <Animated.Image
              key={image}
              source={source}
              resizeMode="cover"
              fadeDuration={0}
              onLoad={handleLoad}
              onError={handleError}
              style={[
                styles.image,
                fade,
                result?.ok ? styles.visible : styles.hidden,
              ]}
            />
          ) : null}
        </Box>
      );
    }
  )
);

Avatar.displayName = 'Avatar';

function hasImage(source: ImageSourcePropType | undefined) {
  // `{ uri: undefined }` is what a person without a picture often comes with.
  return source && typeof source === 'object' && 'uri' in source
    ? !!source.uri
    : !!source;
}

export const AvatarGroup = memo(
  forwardRef<BoxRef, AvatarGroupProps>(
    ({ max = Infinity, size = 'md', children, style, ...props }, ref) => {
      const { theme } = useNeo();

      const avatars = Children.toArray(children);
      const shown = avatars.slice(0, Math.max(max, 0));
      const hidden = avatars.length - shown.length;

      // Half of the overlap on both sides, so that it is the same from right to
      // left. More than this would cover the end of wide initials, such as KM.
      const half = Math.floor(toPixels(size) / 12);

      // Borders keep overlapping avatars apart. Without them, a gap has to.
      const rowStyle = theme.border ? { paddingHorizontal: half } : styles.open;
      const avatarStyle = theme.border && { marginHorizontal: -half };

      return (
        <AvatarSizeContext.Provider value={size}>
          <Box ref={ref} role="group" style={[styles.group, style]} {...props}>
            <View style={[styles.group, rowStyle]}>
              {shown.map((avatar, index) => (
                <View
                  key={isValidElement(avatar) ? avatar.key : index}
                  style={avatarStyle}
                >
                  {avatar}
                </View>
              ))}

              {hidden > 0 ? (
                <Avatar
                  backgroundColor="surface"
                  fallback={leftToRight(`+${hidden}`)}
                  accessibilityLabel={`${hidden} more`}
                  style={avatarStyle}
                />
              ) : null}
            </View>
          </Box>
        </AvatarSizeContext.Provider>
      );
    }
  )
);

AvatarGroup.displayName = 'AvatarGroup';

const styles = StyleSheet.create({
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  text: {
    includeFontPadding: false,
  },
  fallback: { ...fill, alignItems: 'center', justifyContent: 'center' },
  visible: { opacity: 1 },
  hidden: { opacity: 0 },
  image: {
    ...fill,
    width: '100%',
    height: '100%',
  },
  group: {
    flexDirection: 'row',
  },
  open: {
    gap: 4,
  },
});
