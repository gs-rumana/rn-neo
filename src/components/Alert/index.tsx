import { forwardRef, memo } from 'react';
import { StyleSheet, View } from 'react-native';

import Box, { type BoxRef } from '../Box';
import Text from '../Text';

import { useNeo } from '../../core/hooks/useNeo';

import { resolveColorFromBG } from '../../resolvers/colors';

import type { AlertProps } from '../../typings/components';

const Alert = memo(
  forwardRef<BoxRef, AlertProps>(
    (
      {
        title,
        description,
        icon,
        children,
        textColor,

        backgroundColor = 'surface',
        border = true,
        shadow = true,
        padding = 'lg',
        style,

        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();

      const color =
        textColor ?? resolveColorFromBG(backgroundColor, theme.colors);

      return (
        <Box
          ref={ref}
          accessibilityRole="alert"
          backgroundColor={backgroundColor}
          border={border}
          shadow={shadow}
          padding={padding}
          style={[styles.container, style]}
          {...props}
        >
          {icon}

          <View style={styles.body}>
            {title ? (
              <Text color={color} fontSize="lg" fontWeight="bold">
                {title}
              </Text>
            ) : null}

            {description ? <Text color={color}>{description}</Text> : null}

            {children}
          </View>
        </Box>
      );
    }
  )
);

Alert.displayName = 'Alert';

export default Alert;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  body: {
    flex: 1,
    gap: 2,
  },
});
