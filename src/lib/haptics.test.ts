import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { haptic } from './haptics';

jest.mock('expo-haptics', () => ({
  ...jest.requireActual('expo-haptics'),
  performAndroidHapticsAsync: jest.fn(async () => undefined),
  notificationAsync: jest.fn(async () => undefined),
  selectionAsync: jest.fn(async () => undefined),
}));

const original = Platform.OS;
const os = (value: string) => Object.defineProperty(Platform, 'OS', { value, configurable: true });
beforeEach(() => jest.clearAllMocks());
afterEach(() => os(original));

it('uses the system effects on Android, which follow the phone settings', () => {
  os('android');
  haptic('success');
  expect(Haptics.performAndroidHapticsAsync).toHaveBeenCalledWith('confirm');
  expect(Haptics.notificationAsync).not.toHaveBeenCalled();
});

it('uses notification and selection feedback on iOS', () => {
  os('ios');
  haptic('error');
  haptic('select');
  expect(Haptics.notificationAsync).toHaveBeenCalledWith('error');
  expect(Haptics.selectionAsync).toHaveBeenCalled();
});

it('never throws on a phone without vibration', async () => {
  os('ios');
  jest.mocked(Haptics.selectionAsync).mockRejectedValueOnce(new Error('no motor'));
  expect(() => haptic('select')).not.toThrow();
  await Promise.resolve();
});
