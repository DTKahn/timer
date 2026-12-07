import { renderHook } from '@testing-library/react-native';
import * as ReactNative from 'react-native';

import { resolveColorScheme, useColorScheme } from '@/hooks/use-color-scheme';
import { useSettings } from '@/store/settings';

afterEach(() => {
  jest.restoreAllMocks();
  useSettings.setState({ appearance: 'system' });
});

describe('resolveColorScheme', () => {
  it('follows the device for the system default', () => {
    expect(resolveColorScheme('system', 'dark')).toBe('dark');
    expect(resolveColorScheme('system', 'light')).toBe('light');
  });

  it('uses light when the device reports nothing', () => {
    expect(resolveColorScheme('system', null)).toBe('light');
    expect(resolveColorScheme('system', undefined)).toBe('light');
  });

  it('keeps the chosen mode whatever the device says', () => {
    expect(resolveColorScheme('light', 'dark')).toBe('light');
    expect(resolveColorScheme('dark', 'light')).toBe('dark');
  });

  it('treats an unknown saved value as the system default', () => {
    expect(resolveColorScheme('sepia' as never, 'dark')).toBe('dark');
  });
});

describe('useColorScheme', () => {
  it('reads the appearance setting', async () => {
    jest.spyOn(ReactNative, 'useColorScheme').mockReturnValue('light');
    const { result, rerender } = await renderHook(() => useColorScheme());
    expect(result.current).toBe('light');

    useSettings.setState({ appearance: 'dark' });
    await rerender({});
    expect(result.current).toBe('dark');
  });
});
