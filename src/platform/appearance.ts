import { Appearance } from 'react-native';

import type { Appearance as AppearanceSetting } from '@/store/settings';

/**
 * Tells iOS and Android which look the app uses, so the status bar, keyboard, alerts and native
 * switches match it. 'auto' removes the override and follows the device again.
 */
export function applyAppearance(appearance: AppearanceSetting) {
  Appearance.setColorScheme(appearance === 'system' ? 'auto' : appearance);
}
