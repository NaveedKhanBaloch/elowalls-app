import { fireEvent, render, screen } from '@testing-library/react-native';

import { ToastProvider } from '@/components/ui/toast';

import Gallery from './gallery';

// Closed, as in the app. The library's own mock always shows the sheet, which rightly hides
// everything behind it from screen readers.
jest.mock('@gorhom/bottom-sheet', () => ({
  ...jest.requireActual('@gorhom/bottom-sheet/mock'),
  BottomSheetModal: () => null,
}));

it('shows every component, and every pressable thing has a name', async () => {
  await render(
    <ToastProvider>
      <Gallery />
    </ToastProvider>,
  );
  expect(await screen.findByRole('header', { name: 'Components' })).toBeOnTheScreen();
  for (const role of ['button', 'radio', 'tab', 'search'] as const) {
    const all = screen.getAllByRole(role);
    expect(all.length).toBeGreaterThan(0);
    for (const element of all) expect(element).toHaveAccessibleName();
  }

  await fireEvent.press(screen.getByRole('button', { name: 'Show toast with Undo' }));
  expect(screen.getByText('Removed from saved')).toBeOnTheScreen();
});
