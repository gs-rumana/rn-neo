import { createContext } from 'react';

import type { NeoColor } from '../../typings';

/**
 * Color that `Text` uses when it has no `color` of its own. A `Pressable` sets
 * it to one that can be read on its background. `undefined` outside of one.
 */
export const TextColorContext = createContext<NeoColor | undefined>(undefined);
