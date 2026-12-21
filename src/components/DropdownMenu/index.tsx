import {
  cloneElement,
  type ComponentRef,
  forwardRef,
  memo,
  type ReactElement,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import {
  Dimensions,
  I18nManager,
  type LayoutChangeEvent,
  Modal,
  type ModalProps,
  Platform,
  Pressable as RNPressable,
  type PressableProps as RNPressableProps,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import Box from '../Box';
import Glyph from '../internal/Glyph';
import { capRadius, PressedTint } from '../internal/parts';
import Text from '../Text';

import { pressOnSpace } from '../../core/a11y/pressOnSpace';
import { isRTL } from '../../core/a11y/isRTL';
import { useNeo } from '../../core/hooks/useNeo';
import { useBorderStyles } from '../../core/hooks/styles/useBorderStyles';

import { resolveColorFromBG, resolveColors } from '../../resolvers/colors';
import { readableColor } from '../../resolvers/readableColor';

import type { NeoColor } from '../../typings';
import type {
  DropdownMenuItem,
  DropdownMenuProps,
} from '../../typings/components';

const AnimatedBox = Animated.createAnimatedComponent(Box);

// Space kept between the menu and the edges of the window.
const MARGIN = 8;

const MAX_WIDTH = 320;

// iOS turns the screen upright for a Modal that doesn't list the orientation it is opened in.
const ORIENTATIONS: ModalProps['supportedOrientations'] = [
  'portrait',
  'portrait-upside-down',
  'landscape',
];

type ViewRef = ComponentRef<typeof View>;

type KeyEvent = { key: string; preventDefault: () => void };

type Anchor = {
  x: number;
  y: number;
  width: number;
  height: number;
  rtl: boolean;
};

type TriggerProps = Pick<RNPressableProps, 'onPress' | 'aria-expanded'>;

const DropdownMenu = memo(function DropdownMenu({
  trigger,
  items,
  onOpenChange,
  ...menuProps
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<Anchor | null>(null);

  // Known at once, where `open` waits for a render: a double press opens it once.
  const isOpen = useRef(false);

  const wrapper = useRef<ViewRef>(null);
  const picked = useRef<(() => void) | undefined>(undefined);

  const triggerElement = trigger as ReactElement<TriggerProps>;

  const show: RNPressableProps['onPress'] = (event) => {
    triggerElement.props.onPress?.(event);

    const node = wrapper.current;

    node?.measureInWindow((x, y, width, height) => {
      if (isOpen.current) return;

      isOpen.current = true;
      setAnchor({
        x,
        y: y + statusBarOffset(node),
        width,
        height,
        rtl: isRTL(node),
      });
      setOpen(true);
      onOpenChange?.(true);
    });
  };

  const close = () => {
    if (!isOpen.current) return;

    isOpen.current = false;
    setOpen(false);
    onOpenChange?.(false);
  };

  const id = useId();

  // Without a title, web names the menu after its trigger. Native reads the items only.
  const name: ViewProps = menuProps.title
    ? { 'aria-label': menuProps.title }
    : Platform.OS === 'web'
      ? { 'aria-labelledby': id }
      : {};

  // iOS hangs when a Modal is presented while another one is going away, so the
  // item's `onPress` waits until the menu's Modal is gone.
  const runPicked = () => {
    const onPress = picked.current;

    picked.current = undefined;
    onPress?.();
  };

  useEffect(() => {
    // Android removes the Modal in this same commit and has no `onDismiss`.
    if (!open && Platform.OS === 'android') runPicked();
  }, [open]);

  return (
    <>
      <View ref={wrapper} id={id} collapsable={false} style={styles.wrapper}>
        {cloneElement(triggerElement, {
          'onPress': show,
          'aria-expanded': open,
          // Only known on web.
          ...({ 'aria-haspopup': 'menu' } as object),
        })}
      </View>

      <Modal
        visible={open}
        transparent
        animationType="none"
        onRequestClose={close}
        onDismiss={runPicked}
        statusBarTranslucent
        supportedOrientations={ORIENTATIONS}
        // Names the dialog that web puts around the menu. Native ignores it.
        {...name}
      >
        {anchor ? (
          <Menu
            {...menuProps}
            anchor={anchor}
            items={items}
            name={name}
            onClose={close}
            onPick={(item) => {
              if (isOpen.current) picked.current = item.onPress;
              close();
            }}
          />
        ) : null}
      </Modal>
    </>
  );
});

DropdownMenu.displayName = 'DropdownMenu';

export default DropdownMenu;

type MenuProps = Omit<DropdownMenuProps, 'trigger' | 'onOpenChange'> & {
  anchor: Anchor;
  name: ViewProps;
  onClose: () => void;
  onPick: (item: DropdownMenuItem) => void;
};

function Menu({
  anchor,
  items,
  name,
  title,
  align = 'start',
  offset = 8,
  onClose,
  onPick,
  style,
  testID,

  backgroundColor = 'surface',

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
}: MenuProps) {
  const { theme } = useNeo();

  // Size of the Modal.
  const [area, setArea] = useState({ width: 0, height: 0 });
  const [width, setWidth] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);

  const color = textColor ?? resolveColorFromBG(backgroundColor, theme.colors);
  const destructiveColor = readableColor(
    'error',
    [backgroundColor],
    theme.colors
  );

  const rule = useBorderStyles({ border, borderColor, borderSize, radius });
  const borderWidth = Number(rule.borderWidth ?? 0);

  // Lines between groups stay when the theme has no borders.
  const line: ViewStyle = {
    height: Math.max(borderWidth, 1),
    backgroundColor:
      rule.borderColor ?? resolveColors('border', theme.colors) ?? undefined,
  };

  const fade = theme.animation
    ? {
        transitionProperty: 'opacity' as const,
        transitionDuration: theme.animationDuration,
      }
    : undefined;

  const maxWidth = Math.min(MAX_WIDTH, area.width - 2 * MARGIN);

  const measured = width > 0 && contentHeight > 0;

  // The menu can't stay lined up with a trigger that moves.
  const latestClose = useRef(onClose);

  useEffect(() => {
    latestClose.current = onClose;
  });

  useEffect(() => {
    const subscription = Dimensions.addEventListener('change', () =>
      latestClose.current()
    );

    return () => subscription.remove();
  }, []);

  const rows = useRef<(ViewRef | null)[]>([]);
  const focused = useRef(-1);

  const enabled = items.flatMap((item, index) =>
    item === 'separator' || item.disabled ? [] : [index]
  );

  const first = enabled[0] ?? -1;

  useEffect(() => {
    if (Platform.OS === 'web' && measured) rows.current[first]?.focus();
  }, [first, measured]);

  const moveFocus = (event: KeyEvent) => {
    const at = enabled.indexOf(focused.current);

    const next = {
      ArrowDown: at + 1,
      ArrowUp: at < 0 ? -1 : at - 1,
      Home: 0,
      End: -1,
    }[event.key];

    if (event.key === 'Tab') {
      event.preventDefault();
      onClose();
    } else if (next !== undefined && enabled.length > 0) {
      // Keeps the page and the menu from scrolling.
      event.preventDefault();
      rows.current[enabled.at(next % enabled.length) ?? -1]?.focus();
    }
  };

  return (
    <View
      style={styles.fill}
      onLayout={({ nativeEvent: { layout } }) =>
        setArea({ width: layout.width, height: layout.height })
      }
    >
      <View
        aria-hidden
        style={StyleSheet.absoluteFill}
        onStartShouldSetResponder={() => true}
        onResponderRelease={onClose}
      />

      {area.height > 0 ? (
        <AnimatedBox
          accessibilityRole="menu"
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          {...name}
          testID={testID}
          backgroundColor={backgroundColor}
          border={border ?? theme.border}
          borderColor={borderColor}
          borderSize={borderSize}
          radius={capRadius(rule)}
          shadow={shadow ?? theme.shadow}
          shadowColor={shadowColor}
          shadowSize={shadowSize}
          onLayout={({ nativeEvent: { layout } }: LayoutChangeEvent) =>
            setWidth(layout.width)
          }
          style={[
            styles.menu,
            {
              minWidth: Math.min(anchor.width, maxWidth),
              maxWidth,
            },
            style,
            place(
              anchor,
              area,
              { width, height: contentHeight + 2 * borderWidth },
              align,
              offset
            ),
            // Not seen until its size, and with that its place, is known.
            measured ? styles.visible : styles.hidden,
            fade,
          ]}
          {...(Platform.OS === 'web' && ({ onKeyDown: moveFocus } as object))}
        >
          <ScrollView
            bounces={false}
            onContentSizeChange={(_width, height) => setContentHeight(height)}
          >
            {title ? (
              <>
                <Text
                  color={color}
                  fontFamily={fontFamily}
                  fontSize="sm"
                  fontWeight="bold"
                  style={styles.title}
                >
                  {title}
                </Text>
                <View style={line} />
              </>
            ) : null}

            {items.map((item, index) =>
              item === 'separator' ? (
                <View key={index} role="separator" style={line} />
              ) : (
                <Row
                  key={index}
                  ref={(node) => {
                    rows.current[index] = node;
                  }}
                  item={item}
                  color={item.destructive ? destructiveColor : color}
                  fontFamily={fontFamily}
                  fontSize={fontSize}
                  fontWeight={fontWeight}
                  onFocus={() => {
                    focused.current = index;
                  }}
                  onPress={() => onPick(item)}
                />
              )
            )}
          </ScrollView>
        </AnimatedBox>
      ) : null}
    </View>
  );
}

type RowProps = Pick<
  DropdownMenuProps,
  'fontFamily' | 'fontSize' | 'fontWeight'
> &
  Pick<RNPressableProps, 'onFocus'> & {
    item: DropdownMenuItem;
    color: NeoColor;
    onPress: () => void;
  };

const Row = forwardRef<ViewRef, RowProps>(
  ({ item, color, onPress, onFocus, ...fontProps }, ref) => {
    const { theme } = useNeo();

    const { label, icon, checked, disabled } = item;
    const resolved = resolveColors(color, theme.colors);

    return (
      <RNPressable
        ref={ref}
        accessibilityRole="menuitem"
        accessibilityLabel={label}
        aria-checked={checked}
        aria-disabled={!!disabled}
        disabled={disabled}
        onPress={onPress}
        onFocus={onFocus}
        {...(Platform.OS === 'web' && {
          // The arrow keys move the focus.
          tabIndex: -1,
          // React Native has no such role, and there `aria-checked` is enough.
          ...(checked !== undefined && { role: 'menuitemcheckbox' as 'none' }),
          ...pressOnSpace(onPress),
        })}
        style={[styles.row, disabled && styles.disabled]}
      >
        {/* `hovered` only exists on web. */}
        {({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => (
          <>
            {pressed || hovered ? <PressedTint color={resolved} /> : null}

            {checked === undefined ? null : (
              <View style={styles.tick}>
                {checked ? <Glyph name="check" color={resolved} /> : null}
              </View>
            )}

            {icon}

            <Text color={color} {...fontProps} style={styles.label}>
              {label}
            </Text>
          </>
        )}
      </RNPressable>
    );
  }
);

Row.displayName = 'DropdownMenuRow';

/**
 * Android measures views from below the status bar, but the menu's Modal starts
 * at the top of the screen. A trigger that is in a Modal itself is measured from
 * the top of that one.
 */
function statusBarOffset(node: ViewRef) {
  if (Platform.OS !== 'android') return 0;

  for (let parent = node.parentElement; parent; parent = parent.parentElement) {
    if (parent.tagName.includes('ModalHostView')) return 0;
  }

  return StatusBar.currentHeight ?? 0;
}

/** Where the menu goes, in the coordinates of its Modal. */
function place(
  anchor: Anchor,
  area: { width: number; height: number },
  menu: { width: number; height: number },
  align: 'start' | 'end',
  offset: number
): ViewStyle {
  const linedUp =
    (align === 'start') !== anchor.rtl
      ? anchor.x
      : anchor.x + anchor.width - menu.width;

  const x = Math.max(
    MARGIN,
    Math.min(linedUp, area.width - MARGIN - menu.width)
  );

  // Moved with a transform, because `left` would leave the menu less room to be
  // wide in. In right-to-left layouts `start` is the right edge.
  const side = {
    start: 0,
    transform: [
      { translateX: I18nManager.isRTL ? x + menu.width - area.width : x },
    ],
  };

  const top = Math.max(MARGIN, anchor.y + anchor.height + offset);
  const bottom = Math.max(MARGIN, area.height - anchor.y + offset);

  const below = Math.max(0, area.height - MARGIN - top);
  const above = Math.max(0, area.height - MARGIN - bottom);

  return menu.height > below && above > below
    ? { ...side, bottom, maxHeight: above }
    : { ...side, top, maxHeight: below };
}

const styles = StyleSheet.create({
  wrapper: {
    alignSelf: 'flex-start',
  },
  fill: {
    flex: 1,
  },
  menu: {
    position: 'absolute',
    overflow: 'hidden',
  },
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
  },
  // Without the limits here and in `label`, web makes a text as wide as its longest word.
  title: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
    paddingVertical: 10,
    paddingHorizontal: 14,
    outlineOffset: -2,
  },
  tick: {
    width: 16,
  },
  label: {
    flexShrink: 1,
    minWidth: 0,
  },
  disabled: {
    opacity: 0.5,
  },
});
