import { forwardRef, memo, useMemo } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import Box, { type BoxRef } from '../Box';

import { useNeo } from '../../core/hooks/useNeo';
import { useBackgroundStyles } from '../../core/hooks/styles/useBackgroundStyles';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';

import type { ComponentSize, ProgressProps } from '../../typings/components';

const SIZE_MAP: Record<ComponentSize, number> = {
  sm: 12,
  md: 18,
  lg: 26,
};

const Progress = memo(
  forwardRef<BoxRef, ProgressProps>(
    (
      {
        value,
        max = 1,
        size = 'md',
        fillColor = 'primary',

        backgroundColor = 'surface',
        border,
        borderColor,
        borderSize,
        style,

        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();

      const borderEnabled = border ?? theme.border ?? false;

      const raw = value / max;
      // NaN (e.g. 0 / 0) reads as empty; Infinity clamps to full.
      const ratio =
        max > 0 && !Number.isNaN(raw) ? Math.min(Math.max(raw, 0), 1) : 0;
      const percent = Math.round(ratio * 100);

      const fillBackground = useBackgroundStyles({
        backgroundColor: fillColor,
      });

      const dividerStyles = useBorderStyles({
        border: borderEnabled,
        borderColor,
        borderSize,
      });

      const fillStyles = useMemo<ViewStyle>(
        () => ({
          width: `${ratio * 100}%`,
          // The track's own border closes the bar at both ends.
          borderRightWidth:
            ratio > 0 && ratio < 1 ? dividerStyles.borderWidth : 0,
          borderRightColor: dividerStyles.borderColor,
          ...(theme.animation && {
            transitionProperty: 'width',
            transitionDuration: theme.animationDuration,
            transitionTimingFunction: 'ease-in-out',
          }),
        }),
        [ratio, dividerStyles, theme.animation, theme.animationDuration]
      );

      return (
        <Box
          ref={ref}
          accessible
          accessibilityRole="progressbar"
          // aria-* rather than accessibilityValue, which react-native-web ignores.
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          backgroundColor={backgroundColor}
          border={borderEnabled}
          borderColor={borderColor}
          borderSize={borderSize}
          style={[styles.track, { height: SIZE_MAP[size] }, style]}
          {...props}
        >
          <Animated.View style={[styles.fill, fillBackground, fillStyles]} />
        </Box>
      );
    }
  )
);

Progress.displayName = 'Progress';

export default Progress;

const styles = StyleSheet.create({
  track: {
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
