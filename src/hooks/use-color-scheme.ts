import { useColorScheme as useDeviceColorScheme } from 'react-native';

import { useSettings, type Appearance } from '@/store/settings';

export type Scheme = 'light' | 'dark';

/** The look to draw: the one picked in Settings, or the device's for the system default. */
export function resolveColorScheme(appearance: Appearance, device: string | null | undefined): Scheme {
  if (appearance === 'light' || appearance === 'dark') return appearance;
  // Anything but dark (light, unset or unknown) uses the light colors.
  return device === 'dark' ? 'dark' : 'light';
}

export function useColorScheme(): Scheme {
  const appearance = useSettings((s) => s.appearance);
  return resolveColorScheme(appearance, useDeviceColorScheme());
}
