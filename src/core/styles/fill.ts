/**
 * Covers the whole parent. Spread this in a style: React Native 0.85 removed
 * `StyleSheet.absoluteFillObject`, and spreading that adds nothing there.
 */
export const fill = {
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
} as const;
