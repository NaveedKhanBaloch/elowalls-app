import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { Button } from './button';
import { ToastProvider, useToast } from './toast';

const undo = jest.fn();
function Demo() {
  const toast = useToast();
  return (
    <>
      <Button
        label="First"
        onPress={() => toast({ message: 'Removed', action: { label: 'Undo', onPress: undo } })}
      />
      <Button label="Second" onPress={() => toast({ message: 'Saved' })} />
    </>
  );
}

beforeEach(async () => {
  jest.useFakeTimers();
  undo.mockClear();
  jest.spyOn(AccessibilityInfo, 'getRecommendedTimeoutMillis').mockImplementation(async (ms) => ms);
  await render(
    <ToastProvider>
      <Demo />
    </ToastProvider>,
  );
});
afterEach(() => jest.useRealTimers());

const pass = (ms: number) => act(async () => jest.advanceTimersByTimeAsync(ms));
const tap = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

it('disappears after four seconds', async () => {
  await tap('Second');
  await pass(3900);
  expect(screen.getByText('Saved')).toBeOnTheScreen();
  await pass(200);
  expect(screen.queryByText('Saved')).toBeNull();
});

it('a new message replaces the old one and gets its full time', async () => {
  await tap('First');
  await pass(3000);
  await tap('Second');
  expect(screen.queryByText('Removed')).toBeNull();
  await pass(3000);
  expect(screen.getByText('Saved')).toBeOnTheScreen();
});

it('runs the action once and closes', async () => {
  await tap('First');
  await tap('Undo');
  expect(undo).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Removed')).toBeNull();
});
