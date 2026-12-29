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
  type ImageSourcePropType,
} from 'react-native';
import type { ReactElement, ReactNode } from 'react';

import type { BorderSize, NeoBgColor, NeoColor } from './theme';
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
  backgroundColor?: Record<'true' | 'false', NeoBgColor>;
}

interface AccordionSingleProps {
  /**
   * Lets several items be open at once. The value is then an array.
   *
   * @default false
   */
  multiple?: false;

  /**
   * Value of the open item, or `null` when all are closed. Pass it together
   * with `onChange` to control the accordion.
   */
  value?: string | null;

  /**
   * Item that starts open when `value` is not passed.
   */
  defaultValue?: string | null;

  /**
   * Called with the item that is now open, or `null` when it was closed.
   */
  onChange?: (value: string | null) => void;
}

interface AccordionMultipleProps {
  multiple: true;

  /**
   * Values of the open items.
   */
  value?: string[];

  /**
   * Items that start open when `value` is not passed.
   */
  defaultValue?: string[];

  /**
   * Called with the values of every open item.
   */
  onChange?: (value: string[]) => void;
}

export type AccordionProps = BoxProps &
  (AccordionSingleProps | AccordionMultipleProps);

export interface AccordionPanelProps extends BoxProps, FontProps {
  title: string;
  multiple?: never;
  value?: never;
  defaultValue?: never;
  onChange?: never;
  /** Pass with onExpandedChange to control the panel. */
  expanded?: boolean;
  /** Initial state when uncontrolled. Defaults to collapsed. */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  disabled?: boolean;
}

export interface AccordionItemProps extends BoxProps {
  /**
   * Identifies the item.
   */
  value: string;

  /**
   * Keeps the item from being opened or closed.
   */
  disabled?: boolean;
}

export interface AccordionTriggerProps
  extends Omit<RNPressableProps, 'children' | 'style' | 'disabled'>, FontProps {
  /**
   * A string or number is wrapped in `Text`; anything else renders as-is.
   */
  children?: ReactNode;

  /**
   * Background of the trigger while its item is open.
   *
   * @default "primary"
   */
  activeBackgroundColor?: NeoBgColor;

  /**
   * Replaces the chevron. Pass a function to draw it differently while open.
   */
  indicator?: ReactNode | ((open: boolean) => ReactNode);

  style?: StyleProp<ViewStyle>;
}

export interface AccordionContentProps extends BoxProps {}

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
  textColor?: NeoColor;
}

export interface AvatarProps extends Omit<BoxProps, 'children'> {
  /**
   * Image to show. The fallback shows until it has loaded, and if it can't be.
   */
  source?: ImageSourcePropType;

  /**
   * Name of the person or thing. Read by screen readers, and its initials are
   * the default fallback.
   */
  name?: string;

  /**
   * Shown instead of the initials, e.g. an icon.
   */
  fallback?: ReactNode;

  /**
   * A size token, or the width and height in pixels.
   *
   * @default "md"
   */
  size?: ComponentSize | number;

  /**
   * Color of the initials.
   *
   * Picked from `backgroundColor` when not set.
   */
  textColor?: NeoColor;
}

export interface AvatarGroupProps extends BoxProps {
  /**
   * Most avatars shown. The rest are counted in a last tile, such as `+3`.
   */
  max?: number;

  /**
   * Size of every avatar in the group, unless it sets its own.
   *
   * @default "md"
   */
  size?: ComponentSize | number;
}

export interface BadgeProps extends BoxProps, FontProps {
  textStyle?: TextStyle;
  size?: ComponentSize;
}

export interface BoxProps
  extends ViewProps, BackgroundProps, BorderProps, ShadowProps, SpacingProps {}

/** A day as `YYYY-MM-DD`. It has no time, so it can't shift between time zones. */
export type CalendarDate = string;

export interface CalendarRange {
  start: CalendarDate;

  /**
   * `null` after the first day was picked, until the last one is.
   */
  end: CalendarDate | null;
}

interface CalendarSingleProps {
  /**
   * Picks a first and a last day instead of one day.
   *
   * @default false
   */
  range?: false;

  value?: CalendarDate | null;

  /**
   * Called with the day the user pressed.
   */
  onChange: (value: CalendarDate) => void;
}

interface CalendarRangeProps {
  range: true;

  value?: CalendarRange | null;

  /**
   * Called on both presses: first with `end: null`, then with the full range.
   */
  onChange: (value: CalendarRange) => void;
}

interface CalendarBaseProps extends Omit<BoxProps, 'children'> {
  /**
   * Month shown first, as any day in it. Follows `value`, then today, when not
   * set.
   */
  defaultMonth?: CalendarDate;

  /**
   * Called with the first day of the month the user moved to.
   */
  onMonthChange?: (month: CalendarDate) => void;

  /**
   * First day that can be picked.
   */
  min?: CalendarDate;

  /**
   * Last day that can be picked.
   */
  max?: CalendarDate;

  /**
   * Return `true` for days that can't be picked, such as weekends.
   */
  isDateDisabled?: (date: CalendarDate) => boolean;

  /**
   * First day of the week, from `0` (Sunday) to `6` (Saturday).
   *
   * @default 0
   */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;

  /**
   * Language of the month, weekday and screen reader names, such as `"de"`.
   * Follows the device when not set.
   */
  locale?: string;

  /**
   * Background of the picked days.
   *
   * @default "primary"
   */
  activeBackgroundColor?: NeoBgColor;
}

export type CalendarProps = CalendarBaseProps &
  (CalendarSingleProps | CalendarRangeProps);

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  /** Label rendered inside Text. */
  children: ReactNode;
  /** Leading element, replaced by a spinner while loading. */
  icon?: ReactNode;
  size?: ComponentSize;
}

export interface CardProps extends BoxProps {}

export interface CarouselRef {
  scrollTo: (index: number, animated?: boolean) => void;
  next: () => void;
  previous: () => void;
}

export interface CarouselProps extends SpacingProps {
  /**
   * One child per slide.
   */
  children?: ReactNode;

  /**
   * Slide shown first.
   *
   * @default 0
   */
  defaultIndex?: number;

  /**
   * Called with the index of the slide the carousel came to rest on.
   */
  onIndexChange?: (index: number) => void;

  /**
   * How much of the next slide shows at the edge, in pixels.
   *
   * @default 0
   */
  peek?: number;

  /**
   * Space between slides, in pixels.
   *
   * @default 12
   */
  gap?: number;

  /**
   * Shows a marker for every slide below them.
   *
   * @default true
   */
  dots?: boolean;

  /**
   * Shows previous and next buttons beside the dots.
   *
   * @default false
   */
  arrows?: boolean;

  /**
   * Color of the current slide's marker.
   *
   * @default "primary"
   */
  activeColor?: NeoBgColor;

  /**
   * Names the carousel for screen readers.
   */
  accessibilityLabel?: string;

  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface DividerProps
  extends
    Omit<ViewProps, 'children'>,
    Pick<BorderProps, 'borderSize' | 'borderColor'>,
    Pick<SpacingProps, Extract<keyof SpacingProps, `margin${string}`>> {
  orientation?: 'horizontal' | 'vertical';
}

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
  titleColor?: NeoColor;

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

export interface DropdownMenuItem {
  label: string;

  /**
   * Called after the menu has closed, so it can open a dialog or a sheet.
   */
  onPress?: () => void;

  /**
   * Element rendered before the label, e.g. an icon.
   */
  icon?: ReactNode;

  /**
   * Draws the item in the error color, for actions such as deleting.
   */
  destructive?: boolean;

  /**
   * Marks the item with a tick. Pass `true` or `false` on every item of a
   * group of choices, so the labels stay lined up.
   */
  checked?: boolean;

  disabled?: boolean;
}

export interface DropdownMenuProps
  extends BackgroundProps, BorderProps, FontProps, ShadowProps {
  /**
   * The button that opens the menu. It gets `onPress` and the accessibility
   * props of a menu button.
   */
  trigger: ReactElement;

  /**
   * Items from top to bottom. `"separator"` draws a line between groups.
   */
  items: (DropdownMenuItem | 'separator')[];

  /**
   * Heading at the top of the menu.
   */
  title?: string;

  /**
   * Edge of the trigger that the menu lines up with.
   *
   * @default "start"
   */
  align?: 'start' | 'end';

  /**
   * Space between the trigger and the menu, in pixels.
   *
   * @default 8
   */
  offset?: number;

  /**
   * Called when the menu opens or closes.
   */
  onOpenChange?: (open: boolean) => void;

  /**
   * Style applied to the menu.
   */
  style?: StyleProp<ViewStyle>;

  testID?: string;
}

export interface FieldProps extends BoxProps {
  /**
   * Names the control. It is shown above it and read by screen readers.
   */
  label?: string;

  /**
   * Help shown below the control, until there is an `error`.
   */
  hint?: string;

  /**
   * What is wrong. It takes the place of the hint and is announced by screen
   * readers.
   */
  error?: string;

  /**
   * Change this to announce the same `error` again, for example by counting
   * submits.
   */
  errorKey?: string | number;

  /**
   * Marks the label with an asterisk.
   *
   * @default false
   */
  required?: boolean;

  /**
   * The control, such as an `Input`. A single element gets the label as its
   * `accessibilityLabel`, unless it has its own.
   */
  children?: ReactNode;
}

export interface CheckboxProps extends ToggleComponentProps {
  checkColor?: Record<'true' | 'false', NeoColor>;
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
  fillColor?: NeoBgColor;
}

export interface RadioProps extends ToggleComponentProps {
  innerColor?: Record<'true' | 'false', NeoColor>;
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

export interface InputOTPRef {
  focus: () => void;
  blur: () => void;
}

export interface InputOTPProps
  extends BackgroundProps, BorderProps, FontProps, ShadowProps, SpacingProps {
  /**
   * The code typed so far.
   */
  value: string;

  /**
   * Called with the new code. Characters that don't belong in it, such as the
   * space in a pasted `123 456`, are already removed.
   */
  onChange: (value: string) => void;

  /**
   * Called when the last character was entered.
   */
  onComplete?: (value: string) => void;

  /**
   * How many characters the code has.
   *
   * @default 6
   */
  length?: number;

  /**
   * Which characters the code can have.
   *
   * @default "numeric"
   */
  type?: 'numeric' | 'alphanumeric';

  /**
   * Draws the boxes in the error color, for a code that was wrong.
   *
   * @default false
   */
  error?: boolean;

  disabled?: boolean;
  autoFocus?: boolean;

  /**
   * @default "md"
   */
  size?: ComponentSize;

  /**
   * Background of the box that the next character goes in.
   *
   * @default "primary"
   */
  activeBackgroundColor?: NeoBgColor;

  onFocus?: () => void;
  onBlur?: () => void;

  /**
   * Style applied to the row of boxes.
   */
  style?: StyleProp<ViewStyle>;

  /**
   * @default "One-time code"
   */
  accessibilityLabel?: string;
  testID?: string;
}

interface ItemBaseProps
  extends
    Omit<RNPressableProps, 'children' | 'style'>,
    BackgroundProps,
    BorderProps,
    ShadowProps,
    SpacingProps {
  title?: string;

  /**
   * Smaller text below the title.
   */
  description?: string;

  /**
   * Element before the text, e.g. an icon or an `Avatar`.
   */
  start?: ReactNode;

  /**
   * Element after the text, e.g. a `Badge`. An item that can be pressed shows a
   * chevron here by default; pass `null` to leave it out.
   */
  end?: ReactNode;

  /**
   * Content below the description.
   */
  children?: ReactNode;

  /**
   * Color of the title and the chevron.
   *
   * Picked from `backgroundColor` when not set.
   */
  textColor?: NeoColor;

  style?: StyleProp<ViewStyle>;
}

interface ItemRowProps {
  switchValue?: undefined;
  onSwitchChange?: undefined;
}

interface ItemSwitchProps {
  /**
   * Turns the whole row into a switch with this value.
   */
  switchValue: boolean;

  onSwitchChange: (value: boolean) => void;

  /** A switch row has `onSwitchChange` instead. */
  onPress?: undefined;
}

export type ItemProps = ItemBaseProps & (ItemRowProps | ItemSwitchProps);

export interface ItemGroupProps extends BoxProps {}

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

export interface RadioGroupProps<
  T extends string | number = string,
> extends BoxProps {
  /**
   * Value of the selected item. Leave `undefined` or `null` for no selection.
   */
  value?: T | null;

  /**
   * Called with the value of the item the user picked.
   */
  onChange: (value: T) => void;

  /**
   * Disables every item.
   */
  disabled?: boolean;
}

export interface RadioGroupItemState {
  selected: boolean;
  disabled: boolean;
}

export interface RadioGroupItemProps<
  T extends string | number = string,
> extends Omit<RNPressableProps, 'children' | 'style'> {
  value: T;

  label?: string;

  /**
   * Smaller text below the label.
   */
  description?: string;

  /**
   * Draws the item yourself, in place of the circle, label and description.
   * Pass a function to draw it differently while selected.
   */
  children?: ReactNode | ((state: RadioGroupItemState) => ReactNode);

  /**
   * @default "md"
   */
  size?: ComponentSize;

  /**
   * Color of the circle while selected.
   *
   * @default "primary"
   */
  activeBackgroundColor?: NeoBgColor;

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
  activeBackgroundColor?: NeoBgColor;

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

export interface SeparatorProps extends SpacingProps {
  /**
   * @default "horizontal"
   */
  orientation?: 'horizontal' | 'vertical';

  /**
   * Text in the middle of a horizontal line, such as `or`.
   */
  label?: string;

  /**
   * Thickness of the line. Follows `theme.borderSize` when not set.
   */
  size?: BorderSize | number;

  /**
   * Color of the line.
   *
   * @default "border"
   */
  color?: NeoColor;

  /**
   * Color of the label.
   *
   * @default "onBackground"
   */
  textColor?: NeoColor;

  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface SheetProps extends BoxProps {
  /**
   * Controls visibility of the sheet.
   */
  visible: boolean;

  /**
   * Called when the sheet requests to close: backdrop press or a swipe down
   * (when `dismissable`), or the hardware back button on Android.
   */
  onClose: () => void;

  /**
   * Optional heading at the top of the sheet.
   */
  title?: string;

  /**
   * Color of the title.
   *
   * Picked from `backgroundColor` when not set.
   */
  titleColor?: NeoColor;

  /**
   * Text below the title.
   */
  description?: string;

  /**
   * Content that stays below the scrolling part, e.g. action buttons.
   */
  footer?: ReactNode;

  /**
   * When `true`, pressing the backdrop or swiping the sheet down closes it.
   *
   * @default true
   */
  dismissable?: boolean;

  /**
   * Scrolls content that is taller than the sheet can be. Turn it off when the
   * content scrolls by itself, such as a `FlatList`.
   *
   * @default true
   */
  scrollable?: boolean;

  /**
   * Space below the content, to clear the home indicator or the gesture bar.
   *
   * @default 34 on iOS, 24 on Android, 0 on web
   */
  bottomInset?: number;

  /**
   * Backdrop overlay color.
   *
   * @default "rgba(0,0,0,0.5)"
   */
  backdropColor?: string;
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

export interface SliderProps
  extends BackgroundProps, BorderProps, ShadowProps, SpacingProps {
  value: number;

  /**
   * Called while the thumb moves, whenever the value changes.
   */
  onChange: (value: number) => void;

  /**
   * Called with the final value when the user lets go.
   */
  onChangeEnd?: (value: number) => void;

  /**
   * @default 0
   */
  min?: number;

  /**
   * @default 1
   */
  max?: number;

  /**
   * Distance between two values. `0` allows every value.
   *
   * @default 0
   */
  step?: number;

  disabled?: boolean;

  /**
   * @default "md"
   */
  size?: ComponentSize;

  /**
   * Color of the track up to the thumb.
   *
   * @default "primary"
   */
  fillColor?: NeoBgColor;

  /**
   * @default "secondary"
   */
  thumbColor?: NeoBgColor;

  /**
   * Turns the value into the text a screen reader says, such as `20 dollars`.
   */
  formatValue?: (value: number) => string;

  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export interface SpinnerProps extends SpacingProps {
  /**
   * A size token, or the width and height in pixels.
   *
   * @default "md"
   */
  size?: ComponentSize | number;

  /**
   * @default "primary"
   */
  color?: NeoBgColor;

  /**
   * Whether the spinner moves. Follows `theme.animation` when not set.
   */
  animated?: boolean;

  /**
   * @default "Loading"
   */
  accessibilityLabel?: string;

  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface StepperProps
  extends BackgroundProps, BorderProps, FontProps, ShadowProps, SpacingProps {
  value: number;
  onChange: (value: number) => void;

  /**
   * @default 0
   */
  min?: number;

  /**
   * No limit when not set.
   */
  max?: number;

  /**
   * How much one press changes the value.
   *
   * @default 1
   */
  step?: number;

  /**
   * Called when minus is pressed at `min`, to take the thing out of a list.
   * Minus is disabled at `min` when not set.
   */
  onRemove?: () => void;

  /**
   * Takes the place of the minus at `min` when `onRemove` is set, e.g. a bin
   * icon.
   */
  removeIcon?: ReactNode;

  disabled?: boolean;

  /**
   * @default "md"
   */
  size?: ComponentSize;

  /**
   * Background of the two buttons.
   *
   * @default "primary"
   */
  buttonColor?: NeoBgColor;

  /**
   * Turns the value into the text between the buttons, such as `2 kg`.
   */
  formatValue?: (value: number) => string;

  /**
   * What is being counted, such as `Desk lamp`. Screen readers say it with the
   * value and the buttons.
   */
  accessibilityLabel?: string;

  /**
   * Screen reader names of the buttons.
   *
   * @default "Decrease", "Increase" and "Remove", followed by `accessibilityLabel`
   */
  decrementLabel?: string;
  incrementLabel?: string;
  removeLabel?: string;

  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export interface SwitchProps extends ToggleComponentProps {
  thumbColor?: Record<'true' | 'false', NeoColor>;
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
  activeBackgroundColor?: NeoBgColor;

  style?: StyleProp<ViewStyle>;
}

export interface TabsContentProps extends BoxProps {
  /**
   * The content renders only while the tab with this value is active.
   */
  value: string;
}

export interface TextareaProps extends Omit<
  InputProps,
  'multiline' | 'numberOfLines' | 'rows'
> {
  /**
   * Lines shown while there is little or no text.
   *
   * @default 4
   */
  rows?: number;

  /**
   * Grows with the text up to this many lines, then scrolls. It stays at `rows`
   * when not set.
   */
  maxRows?: number;
}

export interface TextProps
  extends RNTextProps, Omit<FontProps, 'textColor'>, ShadowProps, SpacingProps {
  color?: NeoColor;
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
  backgroundColor?: NeoBgColor;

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

export interface ToggleProps
  extends
    Omit<RNPressableProps, 'children' | 'style' | 'onPress'>,
    BackgroundProps,
    BorderProps,
    FontProps,
    ShadowProps,
    SpacingProps {
  /**
   * Whether the toggle is on.
   */
  pressed: boolean;

  /**
   * Called with the opposite of `pressed` when the user presses it.
   */
  onChange: (pressed: boolean) => void;

  /**
   * A string or number is wrapped in `Text`; anything else renders as-is.
   */
  children?: ReactNode;

  /**
   * @default "md"
   */
  size?: ComponentSize;

  /**
   * Background while the toggle is on.
   *
   * @default "primary"
   */
  activeBackgroundColor?: NeoBgColor;

  style?: StyleProp<ViewStyle>;
}

interface ToggleGroupSingleProps {
  /**
   * Lets several items be on at once. The value is then an array.
   *
   * @default false
   */
  multiple?: false;

  /**
   * Value of the item that is on, or `null` for none.
   */
  value: string | null;

  onChange: (value: string | null) => void;
}

interface ToggleGroupMultipleProps {
  multiple: true;

  /**
   * Values of the items that are on.
   */
  value: string[];

  onChange: (value: string[]) => void;
}

interface ToggleGroupBaseProps extends BoxProps {
  /**
   * Keeps at least one item on, by ignoring a press on the last one.
   *
   * @default false
   */
  required?: boolean;

  /**
   * Disables every item.
   */
  disabled?: boolean;

  /**
   * Size of every item, unless it sets its own.
   *
   * @default "md"
   */
  size?: ComponentSize;
}

export type ToggleGroupProps = ToggleGroupBaseProps &
  (ToggleGroupSingleProps | ToggleGroupMultipleProps);

export interface ToggleGroupItemProps extends Omit<
  ToggleProps,
  'pressed' | 'onChange'
> {
  /**
   * Identifies the item.
   */
  value: string;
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
