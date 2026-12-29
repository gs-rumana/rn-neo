# rn-neo

<!-- Absolute URLs so the image also shows on npm, which doesn't ship docs/. -->
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/gs-rumana/rn-neo/main/docs/public/hero/rn-neo-dark@2x.webp">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/gs-rumana/rn-neo/main/docs/public/hero/rn-neo-light@2x.webp">
  <img align="right" alt="rn-neo cards, badges, buttons, inputs, checkboxes, radios and switches on an iPhone" src="https://raw.githubusercontent.com/gs-rumana/rn-neo/main/docs/public/hero/rn-neo-light@2x.webp" width="40%">
</picture>

A React Native UI library built around Neobrutalism — hard shadows, bold borders, and vibrant colors.

Built on top of **React Native Reanimated 4** for smooth, performant animations that work across all platforms Reanimated supports.

## Features

- **Neobrutalism design** — hard offset shadows, thick borders, and a strong visual identity out of the box.
- **Fully themable** — centralized token system via `NeoProvider`. Override colors, spacing, radius, typography, and more.
- **Component-level overrides** — every style prop can be overridden per component without touching the theme.
- **Dark mode ready** — ships with `DefaultLightTheme` and `DefaultDarkTheme`. You control when to switch.
- **TypeScript** — fully typed props, theme tokens, and config.
- **Tree-shakable** — only include what you use.

<br clear="right">

## Blocks

Finished screens and sections, copied into your app as one file each. The command finds the packages your app is missing and asks before installing them. See them all at [blocks.rn-neo.dev](https://blocks.rn-neo.dev).

```sh
npx rn-neo@latest add sign-in
```

## Installation

```sh
yarn add rn-neo react-native-reanimated react-native-worklets
```

On Expo (SDK 55 or later), use `npx expo install` instead of `yarn add`. That's the whole setup: there's no provider to add or font to link. If you use a development build, rebuild it, because Reanimated has native code.

On the React Native CLI (0.80 or later), Reanimated also needs its Babel plugin, a pod install and a rebuild; follow the [Reanimated installation guide](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/getting-started). The latest Reanimated only supports recent React Native versions, so check its [compatibility table](https://docs.swmansion.com/react-native-reanimated/docs/guides/compatibility) first.

### Set up with an AI agent

Paste this prompt into Claude Code, Cursor, Codex or any other coding agent, from your project's root:

```text
Set up rn-neo in this project. It's a Neobrutalism UI library for React Native.
Docs index: https://rn-neo.dev/llms.txt
Add .md to the end of a docs page URL to read it as Markdown.

1. Check the project first: Expo or React Native CLI, the package manager (from
   the lockfile), and the version. rn-neo needs react-native-reanimated 4.2 or
   later, which only runs on the New Architecture. That means:
   - Expo: SDK 55 or later. SDK 54 pins an older Reanimated, so it doesn't work
     even though its React Native version is new enough.
   - React Native CLI: React Native 0.80 or later.
   If the project is older, stop and tell me. Don't upgrade it or force the
   install.

2. Install rn-neo, react-native-reanimated and react-native-worklets.
   - Expo: npx expo install rn-neo react-native-reanimated react-native-worklets
     This may add "rn-neo" to the plugins in app.json. That's harmless.
   - React Native CLI: use the project's package manager. The latest Reanimated
     only supports recent React Native versions, so pick the Reanimated and
     Worklets versions that match this project:
   https://docs.swmansion.com/react-native-reanimated/docs/guides/compatibility

3. React Native CLI only (Expo handles this, so leave its Babel config alone):
   - Add 'react-native-worklets/plugin' to babel.config.js as the last plugin.
     If 'react-native-reanimated/plugin' is there, replace it.
   - Install the iOS pods.

4. Don't add NeoProvider, fonts or anything else, and don't restyle my screens.
   Components work without them.

5. Check it works: temporarily render this on a screen, run the type check and
   bundle the app for one platform, then remove it.

   import { Pressable, Text } from 'rn-neo';

   <Pressable backgroundColor="primary">
     <Text>Sign Up</Text>
   </Pressable>

6. Tell me what you changed, what you couldn't check, and the commands to clear
   the Metro cache and rebuild the app. Reanimated has native code, so a reload
   isn't enough unless I'm using Expo Go.
```

## Usage

Import a component and use it:

```tsx
import { Pressable, Text } from 'rn-neo';

<Pressable backgroundColor="primary">
  <Text>Sign Up</Text>
</Pressable>
```

Components use `DefaultLightTheme` until you wrap your app in `NeoProvider`. For dark mode, switch themes based on the system preference or your own logic:

```tsx
import { useColorScheme } from 'react-native';
import { NeoProvider, DefaultLightTheme, DefaultDarkTheme } from 'rn-neo';

export default function App() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? DefaultDarkTheme : DefaultLightTheme;

  return (
    <NeoProvider theme={theme}>
      <YourApp />
    </NeoProvider>
  );
}
```

## Components

| Component | Description |
| :--- | :--- |
| `Box` | Base layout container with border, shadow, and spacing props. |
| `Card` | `Box` with opinionated defaults — border, shadow, and surface background enabled. |
| `Text` | Theme-aware typography with font size, weight, and color tokens. |
| `Divider` | Horizontal or vertical rule with border tokens and margin props. |
| `Separator` | Line between content, with an optional label. |
| `Item` | List row with start and end slots that can be a button or a switch. `ItemGroup` joins rows. |
| `Avatar` | Image or initials of a person. `AvatarGroup` overlaps several. |
| `Badge` | Small label for status indicators, tags, and counts. |
| `Alert` | Inline callout with a title, description, and automatic text color. |
| `Dialog` | Modal dialog with a title, a footer, and a backdrop that can dismiss it. |
| `Sheet` | Panel that slides up from the bottom edge. |
| `Button` | Labeled action with an optional icon and loading spinner. |
| `Pressable` | Touchable container with a physical press animation. |
| `Toggle` | Button that stays on. `ToggleGroup` makes filter chips and single choices. |
| `DropdownMenu` | Menu of actions that opens next to its button. |
| `Field` | Label, hint and error around a form control. |
| `Input` | Styled text input with animated shadow on focus. |
| `Textarea` | Input for several lines that can grow with its text. |
| `InputOTP` | Boxes for a one-time code, with paste and autofill. |
| `Select` | Picker with a pressable trigger and a list of options, in a dialog or a bottom sheet. |
| `Checkbox` | Toggleable checkbox with press animation and icon. |
| `Radio` | Radio button with an inner dot. |
| `RadioGroup` | Single choice from labelled rows or your own cards. |
| `Switch` | Toggle switch with sliding thumb animation. |
| `Slider` | Draggable thumb on a track to pick a number. |
| `Stepper` | Minus and plus buttons around a number. |
| `Calendar` | Month grid to pick a day or a range. |
| `Tabs` | Tab list with panels, controlled or uncontrolled. |
| `Accordion` | Sections that open and close. |
| `Carousel` | Slides that snap into place, with dots and arrows. |
| `Progress` | Bordered progress bar with an animated fill. |
| `Spinner` | Animated mark for work in progress. |
| `Skeleton` | Pulsing placeholder for content that is loading. |
| `Toaster` / `toast()` | Transient notifications you can fire from anywhere. |

## Customization

Pass a partial `theme` or `config` to `NeoProvider` to override defaults:

```tsx
import { NeoProvider, DefaultLightTheme, type NeoTheme } from 'rn-neo';

const theme: NeoTheme = {
  ...DefaultLightTheme,
  colors: {
    ...DefaultLightTheme.colors,
    primary: '#6600FF',
    onPrimary: '#FFFFFF',
  },
  radius: 'md',
};

const config = {
  fonts: {
    normal: 'Inter-Regular',
    medium: 'Inter-Medium',
    bold: 'Inter-Bold',
  },
};

<NeoProvider theme={theme} config={config}>
  <YourApp />
</NeoProvider>
```

Both `theme` and `config` support partial overrides, so you can leave out any top-level field. Groups like `colors` and `fonts` are replaced whole, so spread the defaults first, as `colors` does above, or pass every token.

For the full customization reference see the [docs](https://rn-neo.dev/docs/customization).

## Documentation

Full documentation is available at [rn-neo.dev/docs](https://rn-neo.dev/docs).

## Contributing

See the [contributing guide](CONTRIBUTING.md) to learn how to contribute and get the development workflow running.

## License

MIT