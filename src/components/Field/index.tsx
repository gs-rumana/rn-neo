import {
  Children,
  cloneElement,
  forwardRef,
  Fragment,
  isValidElement,
  memo,
  type ReactElement,
  useEffect,
  useId,
  useRef,
} from 'react';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';

import Box, { type BoxRef } from '../Box';
import Text from '../Text';

import { useNeo } from '../../core/hooks/useNeo';

import { resolveColorFromBG } from '../../resolvers/colors';
import { readableColor } from '../../resolvers/readableColor';

import type { FieldProps } from '../../typings/components';

type ControlProps = {
  'accessibilityLabel'?: string;
  'aria-label'?: string;
  'accessibilityLabelledBy'?: string | string[];
  'aria-invalid'?: boolean;
  'aria-required'?: boolean;
  'aria-describedby'?: string;
};

const web = Platform.OS === 'web';

const Field = memo(
  forwardRef<BoxRef, FieldProps>(
    (
      {
        label,
        hint,
        error,
        errorKey,
        required = false,
        children,

        backgroundColor,
        style,

        ...props
      },
      ref
    ) => {
      const { theme } = useNeo();

      const id = useId();
      const labelId = `${id}-label`;
      const messageId = `${id}-message`;

      const color = resolveColorFromBG(
        backgroundColor ?? 'background',
        theme.colors
      );

      // iOS has no live regions. Like the alert role on web, this stays quiet
      // about an error that was there from the start.
      const announced = useRef({ error, errorKey });

      useEffect(() => {
        const last = announced.current;
        announced.current = { error, errorKey };

        if (
          Platform.OS === 'ios' &&
          error &&
          (error !== last.error || errorKey !== last.errorKey)
        ) {
          // Queued, so several fields that fail together are all read.
          AccessibilityInfo.announceForAccessibilityWithOptions(error, {
            queue: true,
          });
        }
      }, [error, errorKey]);

      const messageRef = error || hint ? messageId : undefined;
      const single = Children.toArray(children).length === 1;

      const labelControl = (control: ReactElement<ControlProps>) => {
        const own = control.props;

        return cloneElement(control, {
          accessibilityLabel:
            own.accessibilityLabel ?? own['aria-label'] ?? label,
          // TalkBack reads the placeholder of an input instead of its label, but
          // still says what the input is labelled by.
          accessibilityLabelledBy:
            own.accessibilityLabelledBy ??
            (Platform.OS === 'android' && label ? labelId : undefined),
          ...(web && {
            'aria-invalid': own['aria-invalid'] ?? (error ? true : undefined),
            'aria-required': own['aria-required'] ?? (required || undefined),
            'aria-describedby':
              [own['aria-describedby'], messageRef].filter(Boolean).join(' ') ||
              undefined,
          }),
        });
      };

      return (
        <Box
          ref={ref}
          backgroundColor={backgroundColor}
          // Several controls are one group with the label as its name.
          {...(web &&
            !single && {
              'role': 'group',
              'aria-labelledby': label ? labelId : undefined,
              'aria-describedby': messageRef,
            })}
          style={[styles.field, style]}
          {...props}
        >
          {label ? (
            <Text
              nativeID={labelId}
              color={color}
              fontSize="md"
              fontWeight="medium"
            >
              {label}
              {/* Nested, so on web screen readers hear aria-required instead. */}
              {required ? (
                <Text color={color} aria-hidden>
                  {' '}
                  *
                </Text>
              ) : null}
            </Text>
          ) : null}

          <View style={styles.controls}>
            {Children.map(children, (child) => {
              if (typeof child === 'string' || typeof child === 'number') {
                return <Text color={color}>{child}</Text>;
              }

              return single &&
                isValidElement<ControlProps>(child) &&
                child.type !== Fragment
                ? labelControl(child)
                : child;
            })}
          </View>

          {error ? (
            <Text
              // A new element is announced again, also with the same text.
              key={`error-${errorKey}`}
              nativeID={messageId}
              accessibilityRole="alert"
              // Read after what the screen reader is saying, and on Android too.
              accessibilityLiveRegion="polite"
              color={readableColor(
                'error',
                // Without a background of its own, a field is on the screen or in a card.
                backgroundColor ? [backgroundColor] : ['background', 'surface'],
                theme.colors
              )}
              fontSize="md"
              style={styles.message}
            >
              {error}
            </Text>
          ) : hint ? (
            <Text
              key="hint"
              nativeID={messageId}
              color={color}
              fontSize="md"
              style={[styles.message, styles.hint]}
            >
              {hint}
            </Text>
          ) : null}
        </Box>
      );
    }
  )
);

Field.displayName = 'Field';

export default Field;

const styles = StyleSheet.create({
  field: {
    gap: 8,
  },
  // Room for the shadow of the control above.
  controls: {
    gap: 12,
  },
  // Clears the shadow of the control.
  message: {
    marginTop: 2,
  },
  // The `muted` token is too faint for small text.
  hint: {
    opacity: 0.7,
  },
});
