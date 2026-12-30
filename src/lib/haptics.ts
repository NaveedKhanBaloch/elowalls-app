import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const { AndroidHaptics, NotificationFeedbackType } = Haptics;

const EFFECTS = {
  select: [AndroidHaptics.Segment_Tick, () => Haptics.selectionAsync()],
  success: [
    AndroidHaptics.Confirm,
    () => Haptics.notificationAsync(NotificationFeedbackType.Success),
  ],
  error: [AndroidHaptics.Reject, () => Haptics.notificationAsync(NotificationFeedbackType.Error)],
} as const;

/** Fire and forget. A phone without vibration must never cause an error. */
export function haptic(kind: keyof typeof EFFECTS) {
  const [android, ios] = EFFECTS[kind];
  const run = Platform.OS === 'android' ? Haptics.performAndroidHapticsAsync(android) : ios();
  run.catch(() => undefined);
}
