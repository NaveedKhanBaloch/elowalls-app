import { fireEvent, render, screen } from '@testing-library/react-native';

import { Badge } from './badge';
import { BottomNav, navFit } from './bottom-nav';
import { Button } from './button';
import { Chip } from './chip';
import { ColorDot, Palette } from './color-dot';
import { Icon, iconNames } from './icon';
import { IconButton } from './icon-button';
import { ListGroup, ListRow } from './list-row';
import { PlanCard } from './plan-card';
import { SearchField, SearchLink } from './search-field';
import { SectionHeader } from './section-header';
import { SegmentedControl } from './segmented-control';
import { Loading } from './skeleton';
import { EmptyState, ErrorState, OfflineBanner } from './states';
import { MAX_FONT_SCALE, Text } from './text';
import { TextField } from './text-field';

const press = jest.fn();
beforeEach(() => press.mockClear());

describe('Text', () => {
  it('grows with the phone setting up to 130%', async () => {
    await render(<Text>Hi</Text>);
    expect(screen.getByText('Hi').props.maxFontSizeMultiplier).toBe(MAX_FONT_SCALE);
  });
});

describe('Icon', () => {
  it.each(iconNames)('%s draws and stays hidden from screen readers', async (name) => {
    await render(<Icon name={name} />);
    expect(screen.toJSON()).not.toBeNull();
    expect(screen.queryByRole('image')).toBeNull();
  });
});

describe('Button', () => {
  it.each(['primary', 'accent', 'text', 'danger'] as const)(
    '%s can be pressed',
    async (variant) => {
      await render(<Button label="Go" variant={variant} onPress={press} />);
      await fireEvent.press(screen.getByRole('button', { name: 'Go' }));
      expect(press).toHaveBeenCalledTimes(1);
    },
  );

  it('ignores presses while loading, says it is busy, and keeps its name', async () => {
    await render(<Button label="Go" loading onPress={press} />);
    const button = screen.getByRole('button', { name: 'Go' });
    await fireEvent.press(button);
    expect(press).not.toHaveBeenCalled();
    expect(button).toBeBusy();
    expect(button).toBeDisabled();
  });

  it('ignores presses while disabled', async () => {
    await render(<Button label="Go" disabled onPress={press} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Go' }));
    expect(press).not.toHaveBeenCalled();
  });
});

describe('IconButton', () => {
  it.each([36, 44, 52] as const)('size %i has a touch area of at least 48', async (size) => {
    await render(<IconButton icon="heart" label="Save" size={size} onPress={press} />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(size + 2 * button.props.hitSlop).toBeGreaterThanOrEqual(48);
    await fireEvent.press(button);
    expect(press).toHaveBeenCalled();
  });

  it('says whether it is on', async () => {
    await render(<IconButton icon="heart" label="Save" active onPress={press} />);
    expect(screen.getByRole('button', { name: 'Save' })).toBeSelected();
  });
});

describe('Chip', () => {
  it('says whether it is selected', async () => {
    await render(<Chip label="New" selected onPress={press} />);
    expect(screen.getByRole('button', { name: 'New' })).toBeSelected();
  });
  it('says that pressing removes an active filter', async () => {
    await render(<Chip label="Teal" removable onPress={press} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Remove filter Teal' }));
    expect(press).toHaveBeenCalled();
  });
});

describe('Badge', () => {
  it.each([
    ['free', 'Free'],
    ['unlock', 'Unlock'],
    ['exclusive', 'Plus'],
  ])('shows tier %s as %s', async (tier, label) => {
    await render(<Badge tier={tier} />);
    expect(screen.getByText(label)).toBeOnTheScreen();
  });
  it.each(['new-tier', 'toString', ''])('shows nothing for the unknown tier "%s"', async (tier) => {
    await render(<Badge tier={tier} />);
    expect(screen.toJSON()).toBeNull();
  });
});

describe('SegmentedControl', () => {
  it('marks the choice and reports only changes', async () => {
    const options = [
      { value: 'lock', label: 'Lock screen' },
      { value: 'home', label: 'Home screen' },
    ] as const;
    await render(
      <SegmentedControl label="Preview" value="lock" options={options} onChange={press} />,
    );
    expect(screen.getByRole('radio', { name: 'Lock screen' })).toBeChecked();
    await fireEvent.press(screen.getByRole('radio', { name: 'Lock screen' }));
    expect(press).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole('radio', { name: 'Home screen' }));
    expect(press).toHaveBeenCalledWith('home');
  });
});

describe('colours', () => {
  it('names the colour', async () => {
    await render(<ColorDot name="Teal" hex="#008080" selected onPress={press} />);
    expect(screen.getByRole('button', { name: 'Teal' })).toBeSelected();
  });
  it('hides an empty palette', async () => {
    await render(<Palette hexes={[]} />);
    expect(screen.toJSON()).toBeNull();
  });
});

it('PlanCard reads name, tag, price and detail together', async () => {
  await render(
    <PlanCard
      name="Yearly"
      tag="Best value"
      price="$19.99"
      detail="3 days free"
      selected
      onSelect={press}
    />,
  );
  const card = screen.getByRole('radio', { name: 'Yearly, Best value, $19.99, 3 days free' });
  expect(card).toBeChecked();
  await fireEvent.press(card);
  expect(press).toHaveBeenCalled();
});

describe('search', () => {
  it('opens Search or the filters from the link', async () => {
    const filter = jest.fn();
    await render(<SearchLink onPress={press} onFilter={filter} />);
    await fireEvent.press(screen.getByRole('search'));
    expect(press).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Filters' }));
    expect(filter).toHaveBeenCalledTimes(1);
  });

  it('types, limits the length and clears', async () => {
    await render(<SearchField value="lily" onChange={press} />);
    const input = screen.getByLabelText('Search');
    expect(input.props.maxLength).toBe(100);
    await fireEvent.changeText(input, 'pond');
    expect(press).toHaveBeenLastCalledWith('pond');
    await fireEvent.press(screen.getByRole('button', { name: 'Clear search' }));
    expect(press).toHaveBeenLastCalledWith('');
  });

  it('has no clear button when empty', async () => {
    await render(<SearchField value="" onChange={press} />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });
});

describe('TextField', () => {
  it('hides a password until asked', async () => {
    await render(<TextField label="Password" password />);
    const input = () => screen.getByLabelText('Password');
    expect(input().props.secureTextEntry).toBe(true);
    await fireEvent.press(screen.getByRole('button', { name: 'Show password' }));
    expect(input().props.secureTextEntry).toBe(false);
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeOnTheScreen();
  });
  it('shows the error instead of the hint', async () => {
    await render(<TextField label="Name" hint="Any name" error="Please enter your name" />);
    expect(screen.getByText('Please enter your name')).toBeOnTheScreen();
    expect(screen.queryByText('Any name')).toBeNull();
    expect(screen.getByLabelText('Name').props.accessibilityHint).toBe('Please enter your name');
  });
});

it('ListRow reads its value', async () => {
  await render(
    <ListGroup>
      <ListRow label="Downloads" value="3" onPress={press} />
      <ListRow label="Delete account" tone="danger" onPress={press} />
    </ListGroup>,
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Downloads, 3' }));
  expect(press).toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Delete account' })).toBeOnTheScreen();
});

it('SectionHeader says which section the link belongs to', async () => {
  await render(<SectionHeader title="Categories" action={{ label: 'See all', onPress: press }} />);
  expect(screen.getByRole('header', { name: 'Categories' })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'See all, Categories' }));
  expect(press).toHaveBeenCalled();
});

describe('states', () => {
  it('empty: title and way forward', async () => {
    await render(
      <EmptyState
        icon="heart"
        title="Nothing saved yet"
        action={{ label: 'Explore', onPress: press }}
      />,
    );
    expect(screen.getByRole('header', { name: 'Nothing saved yet' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Explore' }));
    expect(press).toHaveBeenCalled();
  });
  it('error: retry, and no second retry while trying', async () => {
    await render(<ErrorState message="No connection" onRetry={press} />);
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(press).toHaveBeenCalledTimes(1);
    await screen.rerender(<ErrorState message="No connection" onRetry={press} retrying />);
    await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
    expect(press).toHaveBeenCalledTimes(1);
  });
  it('offline is announced', async () => {
    await render(<OfflineBanner />);
    expect(screen.getByRole('alert')).toBeOnTheScreen();
  });
  it('loading is one element, not one per skeleton', async () => {
    await render(
      <Loading>
        <Text>x</Text>
      </Loading>,
    );
    expect(screen.getByRole('progressbar', { name: 'Loading' })).toBeBusy();
  });
});

describe('BottomNav', () => {
  const items = [
    { key: 'index', label: 'Home', icon: 'home' },
    { key: 'saved', label: 'Saved', icon: 'heart' },
  ] as const;
  it('marks the open tab and reports presses', async () => {
    await render(<BottomNav items={items} activeKey="index" onPress={press} />);
    expect(screen.getByRole('tab', { name: 'Home' })).toBeSelected();
    expect(screen.getByRole('tab', { name: 'Saved' })).not.toBeSelected();
    await fireEvent.press(screen.getByRole('tab', { name: 'Saved' }));
    expect(press).toHaveBeenCalledWith('saved');
  });

  it.each([
    [412, 1, 10],
    [360, 1, 10],
    [360, 1.3, 4],
    [320, 1.3, 4],
  ])('five labels fit at width %i and text scale %d', (width, fontScale, padding) => {
    const fit = navFit(width, fontScale, 5);
    expect(fit.padding).toBe(padding);
    const used = 190 * Math.min(fontScale, fit.maxScale) + 5 * 2 * fit.padding;
    expect(used).toBeLessThan(width - 70 + 0.01);
  });
});
