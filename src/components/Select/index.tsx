import {
  type ForwardedRef,
  forwardRef,
  memo,
  type ReactElement,
  type RefAttributes,
  useMemo,
  useState,
} from 'react';
import {
  Modal,
  Platform,
  Pressable as RNPressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';

import Box from '../Box';
import Pressable, { type PressableRef } from '../Pressable';
import Text from '../Text';
import Glyph from '../internal/Glyph';
import { ORIENTATIONS } from '../internal/orientations';

import { pressOnSpace } from '../../core/a11y/pressOnSpace';
import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';
import { fill } from '../../core/styles/fill';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';

import type { SelectProps } from '../../typings/components';

const isWeb = Platform.OS === 'web';

const AnimatedBox = Animated.createAnimatedComponent(Box);

// Without a safe-area dependency, this clears the home indicator and the gesture bar on most phones.
const DEFAULT_BOTTOM_INSET = Platform.select({
  ios: 34,
  android: 24,
  default: 0,
});

const slideUpKeyframes = {
  from: { transform: [{ translateY: '100%' }] },
  to: { transform: [{ translateY: '0%' }] },
} as const;

function Select<T extends string | number = string>(
  {
    value,
    onChange,
    options,
    placeholder = 'Select…',
    title,
    disabled,
    style,

    presentation = 'dialog',
    bottomInset = DEFAULT_BOTTOM_INSET,

    backgroundColor = 'surface',
    activeBackgroundColor = 'primary',
    backdropColor = 'rgba(0,0,0,0.5)',

    border,
    borderColor,
    borderSize,
    radius,

    shadow,
    shadowColor,
    shadowSize,

    fontFamily,
    fontSize,
    fontWeight,
    textColor,

    accessibilityLabel,
    testID,

    ...spacingProps
  }: SelectProps<T>,
  ref: ForwardedRef<PressableRef>
) {
  const { theme } = useNeo();

  const [open, setOpen] = useState(false);

  const selected = options.find((option) => option.value === value);

  const color = textColor ?? resolveColorFromBG(backgroundColor, theme.colors);
  const activeColor = resolveColorFromBG(activeBackgroundColor, theme.colors);

  // Rows and the title are ruled off with the same line the panel is drawn with.
  const rule = useBorderStyles({ border, borderColor, borderSize });

  const sheet = presentation === 'sheet';

  const slideUp = useMemo(
    () =>
      theme.animation
        ? ({
            animationName: slideUpKeyframes,
            animationDuration: theme.animationDuration,
            animationTimingFunction: 'ease-out',
          } as const)
        : undefined,
    [theme.animation, theme.animationDuration]
  );

  const close = () => setOpen(false);

  return (
    <>
      <Pressable
        ref={ref}
        accessibilityRole="combobox"
        accessibilityLabel={accessibilityLabel}
        // A label replaces the text inside, which is the picked option.
        accessibilityValue={
          accessibilityLabel
            ? { text: selected ? selected.label : placeholder }
            : undefined
        }
        // aria-* rather than accessibilityState, which react-native-web ignores.
        aria-expanded={open}
        aria-disabled={!!disabled}
        {...(isWeb && {
          'aria-haspopup': 'listbox',
          ...(!disabled && pressOnSpace(() => setOpen(true))),
        })}
        testID={testID}
        disabled={disabled}
        onPress={() => setOpen(true)}
        backgroundColor={backgroundColor}
        border={border}
        borderColor={borderColor}
        borderSize={borderSize}
        radius={radius}
        shadow={shadow}
        shadowColor={shadowColor}
        shadowSize={shadowSize}
        style={[styles.trigger, disabled && styles.disabled, style]}
        {...spacingProps}
      >
        <Text
          color={selected ? color : 'muted'}
          fontFamily={fontFamily}
          fontSize={fontSize}
          fontWeight={fontWeight}
          numberOfLines={1}
          style={styles.label}
        >
          {selected ? selected.label : placeholder}
        </Text>

        <Glyph name="chevron-down" color={resolveColors(color, theme.colors)} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={close}
        statusBarTranslucent
        supportedOrientations={ORIENTATIONS}
      >
        <View style={sheet ? styles.sheetContainer : styles.container}>
          <RNPressable
            style={[styles.backdrop, { backgroundColor: backdropColor }]}
            onPress={close}
            accessibilityRole="button"
            accessibilityLabel="Close options"
          />

          <AnimatedBox
            accessibilityViewIsModal
            backgroundColor={backgroundColor}
            border={border ?? theme.border}
            borderColor={borderColor}
            borderSize={borderSize}
            radius={radius}
            // A sheet runs off the bottom edge, where an offset shadow has nowhere to fall.
            shadow={sheet ? false : (shadow ?? theme.shadow)}
            shadowColor={shadowColor}
            shadowSize={shadowSize}
            style={
              sheet
                ? [
                    styles.panel,
                    styles.sheet,
                    { paddingBottom: bottomInset },
                    slideUp,
                  ]
                : [styles.panel, styles.dialog]
            }
          >
            {title ? (
              <Text
                color={color}
                fontSize="lg"
                fontWeight="bold"
                style={[
                  styles.title,
                  {
                    borderBottomWidth: rule.borderWidth,
                    borderBottomColor: rule.borderColor,
                  },
                ]}
              >
                {title}
              </Text>
            ) : null}

            <ScrollView
              bounces={false}
              // React Native has no such role.
              {...(isWeb &&
                ({
                  'role': 'listbox',
                  'aria-label': title ?? accessibilityLabel ?? placeholder,
                } as object))}
            >
              {options.map((option, index) => {
                const active = option.value === value;

                const pick = () => {
                  close();
                  onChange(option.value);
                };

                return (
                  <RNPressable
                    key={option.value}
                    accessibilityRole="menuitem"
                    aria-selected={active}
                    aria-disabled={!!option.disabled}
                    disabled={option.disabled}
                    onPress={pick}
                    // A native `option` is announced without a role.
                    {...(isWeb && {
                      role: 'option',
                      ...(!option.disabled && pressOnSpace(pick)),
                    })}
                    style={({ pressed }) => [
                      styles.option,
                      index > 0 && {
                        borderTopWidth: rule.borderWidth,
                        borderTopColor: rule.borderColor,
                      },
                      active && {
                        backgroundColor: resolveColors(
                          activeBackgroundColor,
                          theme.colors
                        ),
                      },
                      pressed && styles.pressed,
                      option.disabled && styles.disabled,
                    ]}
                  >
                    <Text
                      color={active ? activeColor : color}
                      fontFamily={fontFamily}
                      fontSize={fontSize}
                      fontWeight={active ? 'bold' : fontWeight}
                    >
                      {option.label}
                    </Text>
                  </RNPressable>
                );
              })}
            </ScrollView>
          </AnimatedBox>
        </View>
      </Modal>
    </>
  );
}

const MemoSelect = memo(forwardRef(Select));

MemoSelect.displayName = 'Select';

// `memo` and `forwardRef` erase the type parameter, so it is put back with the cast.
export default MemoSelect as <T extends string | number = string>(
  props: SelectProps<T> & RefAttributes<PressableRef>
) => ReactElement | null;

const styles = StyleSheet.create({
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  label: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  backdrop: {
    ...fill,
  },
  sheetContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  panel: {
    width: '100%',
    maxHeight: '70%',
    overflow: 'hidden',
  },
  dialog: {
    maxWidth: 420,
  },
  // Open at the bottom: the sheet continues past the edge of the screen instead of ending in a border.
  sheet: {
    borderBottomWidth: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
  },
  title: {
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  option: {
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.5,
  },
});
