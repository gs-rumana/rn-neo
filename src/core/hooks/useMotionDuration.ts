import { useReducedMotion } from 'react-native-reanimated';
import { useNeo } from './useNeo';

export function useMotionDuration() {
  const { theme } = useNeo();
  const reduced = useReducedMotion();
  return theme.animation && !reduced
    ? Math.max(0, theme.animationDuration ?? 0)
    : 0;
}
