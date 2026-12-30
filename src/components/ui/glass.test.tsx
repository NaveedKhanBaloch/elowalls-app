import { render, screen, waitFor } from '@testing-library/react-native';
import { AccessibilityInfo, Platform, Text } from 'react-native';

import { BlurScope, Glass } from './glass';

const original = { OS: Platform.OS, Version: Platform.Version };
function device(OS: string, Version: number) {
  Object.defineProperty(Platform, 'OS', { value: OS, configurable: true });
  Object.defineProperty(Platform, 'Version', { value: Version, configurable: true });
}
afterEach(() => {
  device(original.OS, Number(original.Version));
  jest.restoreAllMocks();
});

const glass = (
  <Glass blur radius={10}>
    <Text>on glass</Text>
  </Glass>
);
const scoped = <BlurScope content={<Text>behind</Text>}>{glass}</BlurScope>;

it('blurs on iOS and on Android 12 or later', async () => {
  device('ios', 17);
  await render(glass);
  expect(screen.getByTestId('blur')).toBeOnTheScreen();
  device('android', 33);
  await screen.rerender(scoped);
  expect(await screen.findByTestId('blur')).toBeOnTheScreen();
});

it('uses a plain colour on Android 11, and outside a BlurScope', async () => {
  device('android', 30);
  await render(scoped);
  expect(screen.queryByTestId('blur')).toBeNull();
  device('android', 33);
  await screen.rerender(glass);
  expect(screen.queryByTestId('blur')).toBeNull();
  expect(screen.getByText('on glass')).toBeOnTheScreen();
});

it('does not blur unless asked', async () => {
  device('ios', 17);
  await render(<Glass radius={10} />);
  expect(screen.queryByTestId('blur')).toBeNull();
});

it('respects "reduce transparency"', async () => {
  device('ios', 17);
  jest.spyOn(AccessibilityInfo, 'isReduceTransparencyEnabled').mockResolvedValue(true);
  await render(glass);
  await waitFor(() => expect(screen.queryByTestId('blur')).toBeNull());
});
