import { act, render, screen } from '@testing-library/react-native';
import type { PropsWithChildren, Ref } from 'react';
import { BackHandler, Text } from 'react-native';

import { Sheet } from './sheet';

type SheetProps = PropsWithChildren<{ ref?: Ref<unknown>; onDismiss: () => void }>;

// Stands in for the native sheet and lets a test decide when its closing animation ends.
const mockSheet = { present: jest.fn(), dismiss: jest.fn(), onDismiss: () => undefined as void };
jest.mock('@gorhom/bottom-sheet', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return {
    BottomSheetBackdrop: () => null,
    BottomSheetScrollView: View,
    BottomSheetModal: ({ ref, onDismiss, children }: SheetProps) => {
      React.useImperativeHandle(ref, () => mockSheet);
      React.useEffect(() => {
        mockSheet.onDismiss = onDismiss;
      });
      return children;
    },
  };
});

const onClose = jest.fn();
const sheet = (open: boolean) => (
  <Sheet open={open} title="Unlock" onClose={onClose}>
    <Text>Body</Text>
  </Sheet>
);
const finishClosing = () => act(async () => mockSheet.onDismiss());

beforeEach(() => jest.clearAllMocks());

it('opens and closes with the open prop, without calling onClose itself', async () => {
  await render(sheet(false));
  expect(mockSheet.present).not.toHaveBeenCalled();
  await screen.rerender(sheet(true));
  expect(mockSheet.present).toHaveBeenCalledTimes(1);
  await screen.rerender(sheet(false));
  expect(mockSheet.dismiss).toHaveBeenCalledTimes(1);
  await finishClosing();
  expect(onClose).not.toHaveBeenCalled();
});

it('tells the screen when the person drags it away', async () => {
  await render(sheet(true));
  await finishClosing();
  expect(onClose).toHaveBeenCalledTimes(1);
});

it('opens again if asked while still closing', async () => {
  await render(sheet(true));
  await screen.rerender(sheet(false));
  await screen.rerender(sheet(true));
  expect(mockSheet.present).toHaveBeenCalledTimes(1);
  await finishClosing();
  expect(mockSheet.present).toHaveBeenCalledTimes(2);
  expect(onClose).not.toHaveBeenCalled();
});

it('closes with the Android back button, only while open', async () => {
  const listen = jest.spyOn(BackHandler, 'addEventListener');
  await render(sheet(false));
  expect(listen).not.toHaveBeenCalled();
  await screen.rerender(sheet(true));
  const handler = listen.mock.calls[0]?.[1];
  expect(handler?.({} as never)).toBe(true);
  expect(onClose).toHaveBeenCalledTimes(1);
});
