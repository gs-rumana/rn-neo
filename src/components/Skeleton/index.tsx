import { forwardRef, memo } from 'react';
import Animated from 'react-native-reanimated';

import { type BoxRef } from '../Box';

import { useNeo } from '../../core/hooks/useNeo';
import { useBackgroundStyles } from '../../core/hooks/styles/useBackgroundStyles';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { useShadowStyles } from '../../core/hooks/styles/useShadowStyles';
import { useSpacingStyles } from '../../core/hooks/styles/useSpacingStyles';

import type { SkeletonProps } from '../../typings/components';

const pulse = {
  animationName: {
    from: { opacity: 1 },
    to: { opacity: 0.4 },
  },
  // Loop period of an idle pulse, not a UI transition, so it doesn't follow theme.animationDuration.
  animationDuration: 800,
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
  animationTimingFunction: 'ease-in-out',
} as const;

const Skeleton = memo(
  forwardRef<BoxRef, SkeletonProps>(
    (
      {
        width = '100%',
        height = 16,
        animated,
        style,
        testID,

        backgroundColor = 'muted',

        border,
        borderColor,
        borderSize,
        radius,

        shadow = false,
        shadowColor,
        shadowSize,

        ...spacingProps
      },
      ref
    ) => {
      const { theme } = useNeo();

      const backgroundStyles = useBackgroundStyles({ backgroundColor });

      const borderStyles = useBorderStyles({
        border,
        borderColor,
        borderSize,
        radius,
      });

      const shadowStyles = useShadowStyles({ shadow, shadowColor, shadowSize });

      const spacingStyles = useSpacingStyles(spacingProps);

      return (
        <Animated.View
          ref={ref}
          testID={testID}
          // A placeholder says nothing useful to a screen reader; label the loading region instead.
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            { width, height },
            backgroundStyles,
            borderStyles,
            shadowStyles && {
              boxShadow: `${shadowStyles.shadowSize}px ${shadowStyles.shadowSize}px 0 ${shadowStyles.shadowColor}`,
            },
            spacingStyles,
            (animated ?? theme.animation) && pulse,
            style,
          ]}
        />
      );
    }
  )
);

Skeleton.displayName = 'Skeleton';

export default Skeleton;
