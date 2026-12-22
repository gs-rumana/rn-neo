import type { ModalProps } from 'react-native';

// iOS turns the screen upright for a Modal that doesn't list the orientation it is opened in.
export const ORIENTATIONS: ModalProps['supportedOrientations'] = [
  'portrait',
  'portrait-upside-down',
  'landscape',
];
