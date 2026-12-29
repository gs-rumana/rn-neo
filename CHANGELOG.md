# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Added

- `Button` supports text labels, icons, and transitions into and out of a loading state.
- `Divider` draws a horizontal or vertical line using border tokens.
- `Accordion` accepts a `title` for a single panel with optional controlled expansion.

### Changed

- Avatar photos fade in over the fallback. Accordion content fades as it slides.
- Pressable transitions background and opacity even without a shadow. Pressable, Button, Avatar, and Accordion respect reduced motion at startup.

---

## [0.6.0] - 2026-12-22

### Added

- **Accordion Components:** `Accordion`, `AccordionItem`, `AccordionTrigger` and `AccordionContent`. One item open at a time, or several with `multiple`.
- **Avatar Components:** `Avatar` shows an image, or initials until it has loaded. `AvatarGroup` overlaps several and counts the rest with `max`.
- **Calendar Component:** Month grid that picks one day or a `range`, with `min`, `max`, `isDateDisabled` and a `locale`. Dates are `YYYY-MM-DD` strings, so time zones can't shift them.
- **Carousel Component:** Slides that snap into place, with dots, optional arrows and a `peek` at the next one.
- **DropdownMenu Component:** Menu of actions next to its trigger, with icons, ticks, separators and destructive items.
- **Field Component:** `label`, `hint` and `error` around a control. It names the control for screen readers and announces errors.
- **InputOTP Component:** Boxes for a one-time code, with paste, SMS autofill and `onComplete`.
- **Item Components:** `Item` is a list row with `start` and `end` slots that can be a button or a switch. `ItemGroup` joins rows in one box.
- **RadioGroup Components:** `RadioGroup` and `RadioGroupItem`, with a label and description or your own content, such as a plan card.
- **Separator Component:** Horizontal or vertical line, with an optional `label`.
- **Sheet Component:** Panel that slides up from the bottom edge and can be swiped away, with a `title`, scrolling content and a `footer`.
- **Slider Component:** Picks a number by dragging, with `min`, `max` and `step`.
- **Spinner Component:** Animated mark for work in progress.
- **Stepper Component:** Minus and plus buttons around a number, with `onRemove` for the last step down.
- **Textarea Component:** `Input` for several lines that can grow up to `maxRows`.
- **Toggle Components:** `Toggle`, `ToggleGroup` and `ToggleGroupItem`, for filter chips and format buttons.
- **Blocks command:** `npx rn-neo@latest add <block>` copies a finished screen or section from [blocks.rn-neo.dev](https://blocks.rn-neo.dev) into your app. It finds the packages your app is missing and asks before installing them, in versions that fit the app. `npx rn-neo@latest list` shows every block.

### Changed

- **Peer dependencies are optional for npm:** npm no longer installs React Native and Reanimated by itself when it fetches `rn-neo`, so `npx rn-neo` downloads one package instead of about 290. Install commands that name Reanimated and Worklets, like the ones in the docs, work as before, and npm still reports versions that don't fit.

---

## [0.5.1] - 2026-12-22

### Changed

- **Raw colors in TypeScript:** every color prop now accepts any color string, such as `#fff`, as well as theme tokens. They already worked at runtime.
- **Text in a Pressable:** `Text` inside a `Pressable` is black or white, whichever is easier to read on its background, unless it has a `color`. `textColor` on the `Pressable` now reaches it too. The text was hard to read in the dark theme.

### Fixed

- **Text on raw backgrounds:** `Alert`, `Badge`, `Select`, `Tabs` and `Toast` pick black or white text when the background isn't a theme token. The text used to get the same color as the background.
- **React Native 0.85 and newer:** `Dialog` and `Select` have their dimmed backdrop back, and pressing outside closes them again. They used a style that React Native removed.
- **Input padding on Android:** an `Input` with a shadow no longer loses its padding once it has been focused. Its shadow now changes without an animation there.
- **Checkbox, Radio and Switch props:** they pass `accessibilityLabel`, `testID`, `hitSlop`, `onLongPress` and other `Pressable` props on, instead of dropping them. Thanks to [@harry0x](https://github.com/harry0x).
- **Checkbox, Radio and Switch state:** screen readers hear whether they are checked on web, and `Radio` is announced as checked instead of selected.
- **Tabs and Select state:** screen readers hear which tab is selected and whether a `Select` is open on web. The options of a `Select` are a `listbox` there.
- **Select with a label:** screen readers hear the picked option as well as the `accessibilityLabel`.
- **Space key on web:** it now presses `Checkbox`, `Radio`, `Switch`, `TabsTrigger`, `Select` and its options, as Enter does.
- **Font weight with system fonts:** `fontWeight="medium"` and `"bold"` make text heavier when no custom fonts are set.
- **Right-to-left layouts:** the tick of `Checkbox` and the arrow of `Select` no longer turn sideways, and the thumb of `Switch` stays inside it.
- **Rotation on iOS:** the screen can be rotated while a `Dialog` or `Select` is open.

---

## [0.5.0] - 2026-12-19

### Added

- **Alert Component:** Inline callout built on `Box`, with `title`, `description`, an `icon` slot and a text color picked from `backgroundColor`.
- **Progress Component:** Determinate progress bar with `value` / `max`, three sizes, a `fillColor` and an animated fill.
- **Skeleton Component:** Pulsing loading placeholder with `width`, `height` and the usual border, radius and background props.
- **Tabs Components:** `Tabs`, `TabsList`, `TabsTrigger` and `TabsContent`, controlled through `value` / `onChange` or uncontrolled through `defaultValue`.
- **Select Component:** Controlled picker with a `Pressable` trigger and an option list in a centered modal panel. Supports a `title`, a `placeholder`, disabled options and `string` or `number` values. Set `presentation="sheet"` to open the options in a bottom sheet instead.
- **Toast:** `toast()`, `toast.success()`, `toast.warning()`, `toast.error()` and `toast.dismiss()`, rendered by a `Toaster` you mount once. Toasts stack from the top or bottom, dismiss themselves or on press, and can be updated in place by id.

### Changed

- **One-step setup:** `Checkbox` draws its tick with views instead of the `NeoIcons` font, so installing the package is the whole setup. There's no font to link or `expo prebuild` to run, and the tick also works in Expo Go and Snack.

### Fixed

- **Checkbox tick on npm installs:** the published 0.4.0 package didn't include `NeoIcons.ttf`, so the font-linking step had nothing to link.

### Removed

- `NeoIcons.ttf`, `react-native.config.js` and the Expo config plugin's font linking. `app.plugin.js` stays as a no-op, so `"plugins": ["rn-neo"]` in `app.json` keeps working and can be removed.

---

## [0.4.0] - 2026-06-26

### Added

- **Dialog Component:** Controlled modal built on React Native's `Modal`. Centers a `Box` surface over a dimmed backdrop, inheriting the neobrutalist treatment (border, hard shadow, `surface` background, padding). Supports `title`, `footer`, `dismissable` backdrop, custom `backdropColor`, and `animationType`, and forwards all `Box` props to style the surface.

---

## [0.3.0] - 2026-05-16

### Added

- **Documentation Site:** Launched a comprehensive documentation site built with Astro, featuring interactive guides and full component API references.
- **Expo Support:** Added an Expo config plugin (`app.plugin.js`) for seamless integration with Expo development builds.
- **Style Resolvers:** Introduced specialized resolvers for borders, colors, shadows, and spacing to ensure consistent style application across the library.
- **New Component Patterns:** All components now follow a standardized pattern using `forwardRef` and `memo` for better performance and developer experience.
- **Typography Assets:** Added `NeoIcons.ttf` to support custom icons within the design system.

### Changed

- **Architecture Refactor:** Major restructuring of the codebase. Components moved to standalone directories with a unified `index.tsx` entry point.
- **Simplified Hooks:** Combined `useTheme` and `useConfig` into a single, more powerful `useNeo()` hook.
- **Unified Typings:** Consistently organized TypeScript definitions in `src/typings/` for better maintainability and discovery.
- **NeoProvider Improvements:** Enhanced `NeoProvider` with better theme/config merging and performance optimizations.
- **Internal Hooks:** Refactored style logic into reusable internal hooks (`useNeoStyles`, `useBackgroundStyles`, etc.).

### Removed

- Removed legacy primitives (`src/primitives/`) in favor of the new folder-based component structure.
- Deprecated standalone `useTheme` and `useConfig` hooks.
- Removed several unused utility files and legacy configurations.
