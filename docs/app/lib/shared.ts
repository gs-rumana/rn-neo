export const appName = 'RN Neo';
export const siteUrl = 'https://rn-neo.dev';
export const siteTagline = 'Neubrutalist UI for React Native';
export const siteDescription =
  'RN Neo is an open-source UI library for React Native with a bold, consistent Neubrutalist design: raw borders, hard shadows, flat color. Token-driven, fully typed, Expo-ready.';
export const ogImage = `${siteUrl}/rn-neo-cover.png`;
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';

export const gitConfig = {
  user: 'gs-rumana',
  repo: 'rn-neo',
  branch: 'main',
};

export const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;
export const snackUrl = 'https://snack.expo.dev/@gs-rumana/rn-neo-example';
export const blocksUrl = 'https://blocks.rn-neo.dev';
export const npmUrl = 'https://www.npmjs.com/package/rn-neo';

/** Every component exported from `rn-neo`, in alphabetical order. Drives counts and links on the landing page. */
export const components = [
  { name: 'Accordion', slug: 'accordion' },
  { name: 'Alert', slug: 'alert' },
  { name: 'Avatar', slug: 'avatar' },
  { name: 'Badge', slug: 'badge' },
  { name: 'Box', slug: 'box' },
  { name: 'Button', slug: 'button' },
  { name: 'Calendar', slug: 'calendar' },
  { name: 'Card', slug: 'card' },
  { name: 'Carousel', slug: 'carousel' },
  { name: 'Checkbox', slug: 'checkbox' },
  { name: 'Dialog', slug: 'dialog' },
  { name: 'Divider', slug: 'divider' },
  { name: 'DropdownMenu', slug: 'dropdown-menu' },
  { name: 'Field', slug: 'field' },
  { name: 'Input', slug: 'input' },
  { name: 'InputOTP', slug: 'input-otp' },
  { name: 'Item', slug: 'item' },
  { name: 'Pressable', slug: 'pressable' },
  { name: 'Progress', slug: 'progress' },
  { name: 'Radio', slug: 'radio' },
  { name: 'RadioGroup', slug: 'radio-group' },
  { name: 'Select', slug: 'select' },
  { name: 'Separator', slug: 'separator' },
  { name: 'Sheet', slug: 'sheet' },
  { name: 'Skeleton', slug: 'skeleton' },
  { name: 'Slider', slug: 'slider' },
  { name: 'Spinner', slug: 'spinner' },
  { name: 'Stepper', slug: 'stepper' },
  { name: 'Switch', slug: 'switch' },
  { name: 'Tabs', slug: 'tabs' },
  { name: 'Text', slug: 'text' },
  { name: 'Textarea', slug: 'textarea' },
  { name: 'Toast', slug: 'toast' },
  { name: 'Toggle', slug: 'toggle' },
] as const;
