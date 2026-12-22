import { forwardRef, memo } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import Box, { type BoxRef } from '../Box';

import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';

import type { ComponentSize, SpinnerProps } from '../../typings/components';

const SIZE_MAP: Record<ComponentSize, number> = {
  sm: 16,
  md: 24,
  lg: 40,
};

// Clockwise. Every block is marked for a quarter of the loop.
const BLOCKS = (
  ['TopStart', 'TopEnd', 'BottomEnd', 'BottomStart'] as const
).map((corner, index) => ({
  corner,
  animation: {
    animationName: {
      '0%': { opacity: index === 0 ? 1 : 0 },
      '25%': { opacity: index === 1 ? 1 : 0 },
      '50%': { opacity: index === 2 ? 1 : 0 },
      '75%': { opacity: index === 3 ? 1 : 0 },
      '100%': { opacity: index === 0 ? 1 : 0 },
    },
    // Loop period, not a UI transition, so it doesn't follow theme.animationDuration.
    animationDuration: 800,
    animationIterationCount: 'infinite',
    animationTimingFunction: 'step-end',
  } as const,
}));

const Spinner = memo(
  forwardRef<BoxRef, SpinnerProps>(
    (
      {
        size = 'md',
        color = 'primary',
        animated,
        accessibilityLabel = 'Loading',
        style,
        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();

      const side = typeof size === 'number' ? size : SIZE_MAP[size];

      const borderStyles = useBorderStyles({});
      const line = Math.min(Number(borderStyles.borderWidth ?? 0), side / 8);
      // A rounder mark would read as a ring.
      const radius = Math.min(Number(borderStyles.borderRadius ?? 0), side / 4);

      const blockColor = resolveColors(color, theme.colors);
      const markColor = resolveColors(
        resolveColorFromBG(color, theme.colors),
        theme.colors
      );

      const block = ({ corner, animation }: (typeof BLOCKS)[number]) => {
        const shape: ViewStyle = {
          [`border${corner}Radius`]: Math.max(radius - line, 0),
        };

        return (
          <View
            key={corner}
            style={[
              styles.block,
              POSITION[corner],
              shape,
              {
                width: (side - line * 3) / 2,
                height: (side - line * 3) / 2,
                margin: line,
                backgroundColor: blockColor,
              },
            ]}
          >
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                shape,
                { backgroundColor: markColor },
                corner !== 'TopStart' && styles.hidden,
                (animated ?? theme.animation) && animation,
              ]}
            />
          </View>
        );
      };

      return (
        <Box
          ref={ref}
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={accessibilityLabel}
          aria-busy
          style={style}
          {...props}
        >
          <View
            style={{
              width: side,
              height: side,
              borderRadius: radius,
              backgroundColor: borderStyles.borderColor,
            }}
          >
            {BLOCKS.map(block)}
          </View>
        </Box>
      );
    }
  )
);

Spinner.displayName = 'Spinner';

export default Spinner;

const styles = StyleSheet.create({
  block: {
    position: 'absolute',
  },
  hidden: {
    opacity: 0,
  },
});

const POSITION = StyleSheet.create({
  TopStart: { top: 0, start: 0 },
  TopEnd: { top: 0, end: 0 },
  BottomEnd: { bottom: 0, end: 0 },
  BottomStart: { bottom: 0, start: 0 },
});
