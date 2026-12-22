import { type ComponentRef, forwardRef, memo, useMemo } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';

import Text from '../Text';

import { useNeo } from '../../core/hooks/useNeo';
import { useSpacingStyles } from '../../core/hooks/styles/useSpacingStyles';

import { resolveBorderSize } from '../../resolvers/border';
import { resolveColors } from '../../resolvers/colors';

import type { SeparatorProps } from '../../typings/components';

type SeparatorRef = ComponentRef<typeof View>;

const Separator = memo(
  forwardRef<SeparatorRef, SeparatorProps>(
    (
      {
        orientation = 'horizontal',
        label,
        size,
        color = 'border',
        textColor = 'onBackground',
        style,
        testID,
        ...spacingProps
      },
      ref
    ) => {
      const { theme, config } = useNeo();

      const spacingStyles = useSpacingStyles(spacingProps);

      const vertical = orientation === 'vertical';

      // A theme without borders has a size of 0, but a separator still has to separate.
      const thickness =
        resolveBorderSize(size ?? theme.borderSize, config.borderSize) || 1;

      const lineStyle = useMemo<ViewStyle>(
        () => ({
          [vertical ? 'width' : 'height']: thickness,
          backgroundColor: resolveColors(color, theme.colors),
        }),
        [color, theme.colors, thickness, vertical]
      );

      const line = <View style={[styles.line, lineStyle]} />;
      const text = vertical ? undefined : label;

      return (
        <View
          ref={ref}
          aria-hidden={text ? undefined : true}
          testID={testID}
          style={[
            styles.container,
            !vertical && styles.horizontal,
            spacingStyles,
            style,
          ]}
        >
          {line}

          {text ? (
            <>
              <Text
                color={textColor}
                align="center"
                fontWeight="medium"
                style={styles.label}
              >
                {text}
              </Text>
              {line}
            </>
          ) : null}
        </View>
      );
    }
  )
);

Separator.displayName = 'Separator';

export default Separator;

const styles = StyleSheet.create({
  // Stretched, so it also fills parents that center their children.
  container: {
    alignSelf: 'stretch',
  },
  horizontal: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  line: {
    flexGrow: 1,
    flexBasis: 0,
  },
  label: {
    flexShrink: 1,
    // Long text leaves a piece of the line on both sides.
    maxWidth: '80%',
  },
});
