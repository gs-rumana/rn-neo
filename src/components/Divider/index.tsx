import { forwardRef, memo } from 'react';
import { StyleSheet } from 'react-native';

import Box, { type BoxRef } from '../Box';
import { useNeo } from '../../core/hooks/useNeo';
import { resolveBorderSize } from '../../resolvers/border';
import type { DividerProps } from '../../typings';

const Divider = memo(
  forwardRef<BoxRef, DividerProps>(
    (
      {
        orientation = 'horizontal',
        borderSize,
        borderColor = 'border',
        style,
        ...props
      },
      ref
    ) => {
      const { theme, config } = useNeo();
      const thickness =
        resolveBorderSize(borderSize ?? theme.borderSize, config.borderSize) ||
        1;

      return (
        <Box
          ref={ref}
          aria-hidden
          accessible={false}
          backgroundColor={borderColor}
          radius="none"
          style={[
            styles.line,
            orientation === 'vertical'
              ? { width: thickness }
              : { height: thickness },
            style,
          ]}
          {...props}
        />
      );
    }
  )
);

Divider.displayName = 'Divider';

export default Divider;

const styles = StyleSheet.create({
  line: { alignSelf: 'stretch', flexShrink: 0 },
});
