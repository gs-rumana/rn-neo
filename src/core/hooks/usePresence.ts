import { useLayoutEffect, useState } from 'react';
import { useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useMotionDuration } from './useMotionDuration';

// Keep exiting content mounted until the transition finishes. Reversing
// direction resumes from the current progress instead of restarting.
export function usePresence(visible: boolean) {
  const duration = useMotionDuration();
  const progress = useSharedValue(visible ? 1 : 0);
  const [retained, setRetained] = useState(visible);

  useLayoutEffect(() => {
    if (!duration || (!visible && !retained)) {
      progress.value = visible ? 1 : 0;
      setRetained(visible);
      return;
    }

    if (visible) {
      if (!retained) {
        setRetained(true);
        return;
      }
      progress.value = withTiming(1, { duration });
      return;
    }

    // A reopen may arrive while the completion is queued on the RN thread.
    let active = true;
    function release() {
      if (active) setRetained(false);
    }

    progress.value = withTiming(0, { duration }, (finished) => {
      if (finished) scheduleOnRN(release);
    });

    return () => {
      active = false;
    };
  }, [duration, progress, retained, visible]);

  return { mounted: visible || (duration > 0 && retained), progress };
}
