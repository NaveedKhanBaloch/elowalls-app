import { fireEvent, render, screen } from '@testing-library/react-native';

import { Text } from '@/components/ui/text';

import { CollectionCard } from './collection-card';
import { FeaturedCard } from './featured-card';
import { WallpaperGrid } from './wallpaper-grid';
import { WallpaperTile } from './wallpaper-tile';

const source = { uri: 'https://cdn.test/a.webp' };
const open = jest.fn();
const save = jest.fn();
beforeEach(() => jest.clearAllMocks());

describe('WallpaperTile', () => {
  const tile = { source, title: 'Blue Hour', onPress: open, onToggleSave: save };

  it('opens and saves through separate buttons', async () => {
    await render(<WallpaperTile {...tile} meta="Painterly" tier="exclusive" saved={false} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Blue Hour, Painterly, Plus' }));
    expect(open).toHaveBeenCalledTimes(1);
    expect(save).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('button', { name: 'Save Blue Hour' }));
    expect(save).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('says when it is saved, and copes with an unknown tier and no category', async () => {
    await render(<WallpaperTile {...tile} tier="something-new" saved />);
    expect(screen.getByRole('button', { name: 'Blue Hour' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Remove Blue Hour from saved' })).toBeSelected();
  });
});

it.each([
  ['drop', "Today's drop, Blue Hour, 6 new", 'View drop'],
  ['collection', 'Collection, Blue Hour, 6 new', 'View collection'],
  ['pack', 'Pack, Blue Hour, 6 new', 'View pack'],
] as const)('FeaturedCard %s is one button', async (kind, name, action) => {
  await render(
    <FeaturedCard kind={kind} title="Blue Hour" detail="6 new" source={source} onPress={open} />,
  );
  await fireEvent.press(screen.getByRole('button', { name }));
  expect(open).toHaveBeenCalled();
  expect(screen.getByText(action)).toBeOnTheScreen();
});

it('CollectionCard reads name and count', async () => {
  await render(
    <CollectionCard name="Space" detail="24 wallpapers" source={source} onPress={open} />,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Space, 24 wallpapers' }));
  expect(open).toHaveBeenCalled();
});

describe('WallpaperGrid', () => {
  const retry = jest.fn();
  const grid = (status: 'loading' | 'error' | 'ready') => (
    <WallpaperGrid
      items={[]}
      status={status}
      onOpen={open}
      onToggleSave={save}
      onRetry={retry}
      empty={<Text>Nothing here</Text>}
      errorMessage="No connection"
    />
  );
  it('shows loading, then error with retry, then empty', async () => {
    await render(grid('loading'));
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeOnTheScreen();
    await screen.rerender(grid('error'));
    expect(screen.getByText('No connection')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(retry).toHaveBeenCalled();
    await screen.rerender(grid('ready'));
    expect(screen.getByText('Nothing here')).toBeOnTheScreen();
  });

  it('lists wallpapers and passes on which one was pressed', async () => {
    const item = { source, tier: 'free', saved: false };
    await render(
      <WallpaperGrid
        items={[
          { ...item, id: 'a', title: 'One' },
          { ...item, id: 'b', title: 'Two' },
        ]}
        status="ready"
        onOpen={open}
        onToggleSave={save}
        onRetry={retry}
        empty={<Text>Nothing here</Text>}
      />,
    );
    await fireEvent.press(await screen.findByRole('button', { name: 'Two, Free' }));
    expect(open).toHaveBeenCalledWith('b');
    await fireEvent.press(screen.getByRole('button', { name: 'Save One' }));
    expect(save).toHaveBeenCalledWith('a');
    expect(screen.queryByText('Nothing here')).toBeNull();
  });
});
