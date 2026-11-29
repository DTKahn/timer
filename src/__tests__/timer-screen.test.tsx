import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { Dimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import TimerScreen from '@/app/index';
import { useHistory } from '@/store/history';
import { useTimer } from '@/store/timer';

let mockParams: { t?: string | string[] } = {};
const mockSetParams = jest.fn();
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), setParams: (params: object) => mockSetParams(params) },
  useLocalSearchParams: () => mockParams,
}));
// The icons ship as ES modules, which Jest doesn't transform; every icon draws nothing here.
jest.mock('lucide-react-native', () => new Proxy({}, { get: () => () => null }));
jest.mock('@/platform/alerts', () => ({ requestAlertPermission: jest.fn(() => Promise.resolve()) }));
jest.mock('@/platform/sounds', () => ({
  playSound: jest.fn(),
  preloadSounds: jest.fn(),
  prepareSound: jest.fn(),
  stopSounds: jest.fn(),
}));

const UPRIGHT = { width: 393, height: 852, scale: 3, fontScale: 1 };
const SIDEWAYS = { width: 852, height: 393, scale: 3, fontScale: 1 };

const rotate = (window: typeof UPRIGHT) => act(() => Dimensions.set({ window, screen: window }));

const METRICS = { frame: { x: 0, y: 0, ...UPRIGHT }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

beforeEach(async () => {
  mockParams = {};
  mockSetParams.mockClear();
  await rotate(UPRIGHT);
});

const renderScreen = () =>
  render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <TimerScreen />
    </SafeAreaProvider>,
  );

describe('timer screen pickers', () => {
  it.each([
    ['Change completion sound', 'Close sound picker'],
    ['Change timer color', 'Close color picker'],
  ])('stay open when the phone turns (%s)', async (button, backdrop) => {
    await renderScreen();
    await fireEvent.press(screen.getByLabelText(button));
    expect(screen.getByLabelText(backdrop)).toBeVisible();

    await rotate(SIDEWAYS);
    expect(screen.getByLabelText(backdrop)).toBeVisible();

    await rotate(UPRIGHT);
    expect(screen.getByLabelText(backdrop)).toBeVisible();
  });
});

describe('timer links', () => {
  const FIVE_MINUTES = 5 * 60_000;

  beforeEach(() => {
    useTimer.getState().setDuration(FIVE_MINUTES);
    useHistory.getState().clear();
  });

  it('sets the time from ?t= without starting, then clears it from the address', async () => {
    mockParams = { t: '2m' };
    await renderScreen();
    expect(useTimer.getState().timer).toEqual({ status: 'idle', durationMs: 120_000 });
    await waitFor(() => expect(mockSetParams).toHaveBeenCalledWith({ t: undefined }));
  });

  it('replaces a running timer and records it as cancelled', async () => {
    useTimer.getState().start();
    mockParams = { t: '1m30s' };
    await renderScreen();
    expect(useTimer.getState().timer).toEqual({ status: 'idle', durationMs: 90_000 });
    expect(useHistory.getState().entries[0]).toMatchObject({ durationMs: FIVE_MINUTES, outcome: 'cancelled' });
  });

  it.each<[string, { t?: string }]>([
    ['a time it can’t read', { t: 'abc' }],
    ['no time', {}],
  ])('leaves the timer alone for %s', async (_, params) => {
    mockParams = params;
    await renderScreen();
    await act(() => new Promise((resolve) => setTimeout(resolve, 10)));
    expect(useTimer.getState().timer).toEqual({ status: 'idle', durationMs: FIVE_MINUTES });
    expect(mockSetParams).not.toHaveBeenCalled();
  });

  it('uses the first time when ?t= appears twice', async () => {
    mockParams = { t: ['2m', '5m'] };
    await renderScreen();
    expect(useTimer.getState().timer.durationMs).toBe(120_000);
  });
});
