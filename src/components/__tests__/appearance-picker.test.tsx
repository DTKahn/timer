import { fireEvent, render, screen } from '@testing-library/react-native';

import { AppearancePicker } from '@/components/appearance-picker';
import { useSettings } from '@/store/settings';

// The icons ship as ES modules, which Jest doesn't transform; every icon draws nothing here.
jest.mock('lucide-react-native', () => new Proxy({}, { get: () => () => null }));

afterEach(() => useSettings.setState({ appearance: 'system' }));

describe('the Appearance choice in Settings', () => {
  it('offers system default, light mode and dark mode, with system default first and selected', async () => {
    await render(<AppearancePicker />);
    const options = screen.getAllByRole('radio');
    expect(options.map((o) => o.props.accessibilityLabel)).toEqual(['System default', 'Light mode', 'Dark mode']);
    expect(screen.getByRole('radio', { name: 'System default' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Dark mode' })).not.toBeChecked();
  });

  it('saves the mode that is picked', async () => {
    await render(<AppearancePicker />);
    await fireEvent.press(screen.getByRole('radio', { name: 'Dark mode' }));
    expect(useSettings.getState().appearance).toBe('dark');
    expect(screen.getByRole('radio', { name: 'Dark mode' })).toBeChecked();

    await fireEvent.press(screen.getByRole('radio', { name: 'Light mode' }));
    expect(useSettings.getState().appearance).toBe('light');
  });
});
