import { fireEvent, render, screen } from '@testing-library/react-native';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { AboutLink } from '../about-link';

jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn() }));

const open = WebBrowser.openBrowserAsync as jest.Mock;

beforeEach(() => open.mockClear());
afterEach(() => jest.restoreAllMocks());

describe('the About row in Settings', () => {
  it('shows "About Color Chime" as a link', async () => {
    await render(<AboutLink />);
    expect(screen.getByRole('link', { name: 'About Color Chime' })).toBeTruthy();
  });

  it('opens the about page in the browser on iOS and Android', async () => {
    jest.replaceProperty(Platform, 'OS', 'ios');
    await render(<AboutLink />);
    await fireEvent.press(screen.getByRole('link', { name: 'About Color Chime' }));
    expect(open).toHaveBeenCalledWith('https://colorchime.com/about');
  });

  it('is a plain link to /about on the web', async () => {
    jest.replaceProperty(Platform, 'OS', 'web');
    await render(<AboutLink />);
    const link = screen.getByRole('link', { name: 'About Color Chime' });
    expect(link.props.href).toBe('/about');
    await fireEvent.press(link);
    expect(open).not.toHaveBeenCalled();
  });
});
