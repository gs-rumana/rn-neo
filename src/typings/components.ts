import {
  type ViewStyle,
  type TextStyle,
  type TextInputProps,
  type ViewProps,
  type TextProps as RNTextProps,
  type PressableProps as RNPressableProps,
  type StyleProp,
  type ModalProps,
  type DimensionValue,
} from 'react-native';
import type { ReactNode } from 'react';

import type { Colors, BgColors } from './theme';
import type {
  BackgroundProps,
  BorderProps,
  FontProps,
  ShadowProps,
  SpacingProps,
} from './props';

export type ComponentSize = 'sm' | 'md' | 'lg';

interface ToggleComponentProps
  extends
    Omit<RNPressableProps, 'style' | 'disabled' | 'children' | 'onPress'>,
    BorderProps,
    ShadowProps,
    SpacingProps {
  backgroundColor?: Record<'true' | 'false', BgColors & string>;
}

export interface AlertProps extends BoxProps {
  /**
   * Bold heading shown above the description.
   */
  title?: string;

  /**
   * Body text shown below the title.
   */
  description?: string;

  /**
   * Element rendered to the left of the text, e.g. an icon.
   */
  icon?: ReactNode;

  /**
   * Color of the title and description.
   *
   * Picked from `backgroundColor` when not set.
   */
  textColor?: Colors & string;
}

export interface BadgeProps extends BoxProps, FontProps {
  textStyle?: TextStyle;
  size?: ComponentSize;
}

export interface BoxProps
  extends ViewProps, BackgroundProps, BorderProps, ShadowProps, SpacingProps {}

export interface CardProps extends BoxProps {}

export interface DialogProps extends BoxProps {
  /**
   * Controls visibility of the dialog.
   */
  visible: boolean;

  /**
   * Called when the dialog requests to close — backdrop press (when
   * `dismissable`) or the hardware back button on Android.
   */
  onClose: () => void;

  /**
   * Optional heading rendered at the top of the dialog.
   */
  title?: string;

  /**
   * Color of the title text.
   *
   * @default "onSurface"
   */
  titleColor?: Colors & string;

  /**
   * Content rendered below the title (e.g. action buttons).
   */
  footer?: ReactNode;

  /**
   * When `true`, pressing the backdrop closes the dialog.
   *
   * @default true
   */
  dismissable?: boolean;

  /**
   * Backdrop overlay color.
   *
   * @default "rgba(0,0,0,0.5)"
   */
  backdropColor?: string;

  /**
   * Transition used when the dialog mounts/unmounts.
   *
   * @default "fade"
   */
  animationType?: ModalProps['animationType'];

  /**
   * Style applied to the centering container that wraps the panel.
   */
  containerStyle?: StyleProp<ViewStyle>;
}

export interface CheckboxProps extends ToggleComponentProps {
  checkColor?: Record<'true' | 'false', Colors & string>;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: ComponentSize;
}

export interface ProgressProps extends Omit<BoxProps, 'children'> {
  /**
   * Current progress, between `0` and `max`. Values outside the range are clamped.
   */
  value: number;

  /**
   * Value that counts as complete.
   *
   * @default 1
   */
  max?: number;

  /**
   * Height of the bar.
   *
   * @default "md"
   */
  size?: ComponentSize;

  /**
   * Color of the filled part.
   *
   * @default "primary"
   */
  fillColor?: BgColors & string;
}

export interface RadioProps extends ToggleComponentProps {
  innerColor?: Record<'true' | 'false', Colors & string>;
  selected: boolean;
  onChange: (selected: boolean) => void;
  disabled?: boolean;
  size?: ComponentSize;
}

export interface InputProps
  extends
    TextInputProps,
    BackgroundProps,
    BorderProps,
    FontProps,
    ShadowProps,
    SpacingProps {}

export interface PressableProps
  extends
    RNPressableProps,
    BackgroundProps,
    BorderProps,
    FontProps,
    ShadowProps,
    SpacingProps {
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

export interface SelectOption<T extends string | number = string> {
  label: string;
  value: T;
  disabled?: boolean;
}

export interface SelectProps<T extends string | number = string>
  extends BackgroundProps, BorderProps, FontProps, ShadowProps, SpacingProps {
  /**
   * Value of the selected option. Leave `undefined` to show the placeholder.
   */
  value?: T;

  /**
   * Called with the value of the option the user picked.
   */
  onChange: (value: T) => void;

  options: SelectOption<T>[];

  /**
   * Shown in the trigger while nothing is selected.
   *
   * @default "Select…"
   */
  placeholder?: string;

  /**
   * Optional heading at the top of the option list.
   */
  title?: string;

  disabled?: boolean;

  /**
   * How the option list opens: `"dialog"` is a panel in the center of the
   * screen, `"sheet"` is attached to the bottom edge and slides up.
   *
   * @default "dialog"
   */
  presentation?: 'dialog' | 'sheet';

  /**
   * Space below the last option of a sheet, to clear the home indicator or the
   * gesture bar. Only used when `presentation` is `"sheet"`.
   *
   * @default 34 on iOS, 24 on Android, 0 on web
   */
  bottomInset?: number;

  /**
   * Background of the selected option in the list.
   *
   * @default "primary"
   */
  activeBackgroundColor?: BgColors & string;

  /**
   * Backdrop overlay color behind the option list.
   *
   * @default "rgba(0,0,0,0.5)"
   */
  backdropColor?: string;

  /**
   * Style applied to the trigger.
   */
  style?: StyleProp<ViewStyle>;

  accessibilityLabel?: string;
  testID?: string;
}

export interface SkeletonProps
  extends BackgroundProps, BorderProps, ShadowProps, SpacingProps {
  /**
   * @default "100%"
   */
  width?: DimensionValue;

  /**
   * @default 16
   */
  height?: DimensionValue;

  /**
   * Whether the placeholder pulses. Follows `theme.animation` when not set.
   */
  animated?: boolean;

  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface SwitchProps extends ToggleComponentProps {
  thumbColor?: Record<'true' | 'false', Colors & string>;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  style?: ViewStyle;
  size?: ComponentSize;
}

export interface TabsProps extends BoxProps {
  /**
   * Value of the active tab. Pass it together with `onChange` to control the tabs.
   */
  value?: string;

  /**
   * Tab that starts active when `value` is not passed.
   */
  defaultValue?: string;

  /**
   * Called with the value of the tab the user pressed.
   */
  onChange?: (value: string) => void;
}

export interface TabsListProps extends BoxProps {}

export interface TabsTriggerProps
  extends
    Omit<RNPressableProps, 'children' | 'style'>,
    FontProps,
    Pick<BorderProps, 'radius'> {
  /**
   * Identifies the tab. Matches the `value` of a `TabsContent`.
   */
  value: string;

  /**
   * A string or number is wrapped in `Text`; anything else renders as-is.
   */
  children?: ReactNode;

  /**
   * Background of the trigger while its tab is active.
   *
   * @default "primary"
   */
  activeBackgroundColor?: BgColors & string;

  style?: StyleProp<ViewStyle>;
}

export interface TabsContentProps extends BoxProps {
  /**
   * The content renders only while the tab with this value is active.
   */
  value: string;
}

export interface TextProps
  extends RNTextProps, Omit<FontProps, 'textColor'>, ShadowProps, SpacingProps {
  color?: Colors & string;
  align?: TextStyle['textAlign'];
}

export interface ToastOptions {
  /**
   * Pass the id of a toast that is still showing to update it in place.
   */
  id?: string;

  title?: string;
  description?: string;

  /**
   * Element rendered to the left of the text, e.g. an icon.
   */
  icon?: ReactNode;

  /**
   * @default "surface"
   */
  backgroundColor?: BgColors & string;

  /**
   * Milliseconds before the toast dismisses itself. `0` keeps it until it is
   * pressed or dismissed with `toast.dismiss`.
   *
   * Defaults to the `duration` of `Toaster`, or `3000` when none has mounted.
   */
  duration?: number;

  /**
   * Called when the toast is pressed, before it is dismissed.
   */
  onPress?: () => void;
}

export interface ToasterProps {
  /**
   * Edge of the screen the toasts stack from.
   *
   * @default "top"
   */
  position?: 'top' | 'bottom';

  /**
   * Distance from that edge. Pass the safe area inset plus a gap when the
   * default doesn't clear the notch or home indicator.
   */
  offset?: number;

  /**
   * Most toasts shown at once. The oldest is dismissed when a new one exceeds it.
   *
   * @default 3
   */
  max?: number;

  /**
   * Milliseconds before a toast dismisses itself, unless it sets its own.
   *
   * @default 3000
   */
  duration?: number;

  style?: StyleProp<ViewStyle>;
}
