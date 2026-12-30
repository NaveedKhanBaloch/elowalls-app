import { router } from 'expo-router';
import { type PropsWithChildren, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge } from '@/components/ui/badge';
import { BottomNav, type NavItem, useNavSpace } from '@/components/ui/bottom-nav';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { ColorDot, Palette } from '@/components/ui/color-dot';
import { BlurScope } from '@/components/ui/glass';
import { Icon, iconNames } from '@/components/ui/icon';
import { IconButton } from '@/components/ui/icon-button';
import { ListGroup, ListRow } from '@/components/ui/list-row';
import { Logo } from '@/components/ui/logo';
import { PageGlow } from '@/components/ui/page-glow';
import { PlanCard } from '@/components/ui/plan-card';
import { SearchField, SearchLink } from '@/components/ui/search-field';
import { SectionHeader } from '@/components/ui/section-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Sheet } from '@/components/ui/sheet';
import { Loading, Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState, OfflineBanner } from '@/components/ui/states';
import { Text, type TextVariant } from '@/components/ui/text';
import { TextField } from '@/components/ui/text-field';
import { useToast } from '@/components/ui/toast';
import { CollectionCard } from '@/components/wallpaper/collection-card';
import { FeaturedCard } from '@/components/wallpaper/featured-card';
import { type GridItem, WallpaperGrid } from '@/components/wallpaper/wallpaper-grid';
import { haptic } from '@/lib/haptics';
import { colors } from '@/theme/tokens';

import curtain from './samples/curtain.jpg';
import lily from './samples/lily.jpg';
import prism from './samples/prism.jpg';
import ribbon from './samples/ribbon.jpg';

/** Every component with every variant. Development and preview builds only. */

const NAV: readonly NavItem[] = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'explore', label: 'Explore', icon: 'explore' },
  { key: 'drops', label: 'Drops', icon: 'drops' },
  { key: 'saved', label: 'Saved', icon: 'heart' },
  { key: 'profile', label: 'Profile', icon: 'profile' },
];

const TYPE: TextVariant[] = [
  'display-lg',
  'display-lg-italic',
  'display-md',
  'title-lg',
  'title-sm',
  'body',
  'body-sm',
  'label',
  'label-sm',
  'overline',
];

const TILES: GridItem[] = [
  { id: '1', title: 'Prism Fall', meta: 'Space', tier: 'unlock', source: prism, saved: false },
  { id: '2', title: 'Soft Morning', meta: 'Minimal', tier: 'free', source: curtain, saved: true },
  {
    id: '3',
    title: 'Midnight Lily Pond',
    meta: 'Painterly',
    tier: 'exclusive',
    source: lily,
    saved: false,
  },
  {
    id: '4',
    title: 'A very long wallpaper name that needs two lines',
    tier: 'new-tier',
    source: ribbon,
    saved: false,
  },
];

const noop = () => undefined;

function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <View className="gap-14">
      <SectionHeader title={title} size="sm" />
      {children}
    </View>
  );
}

const Row = ({ children }: PropsWithChildren) => (
  <View className="flex-row flex-wrap items-center gap-10">{children}</View>
);

function Foundations() {
  return (
    <>
      <Section title="Text">
        {TYPE.map((v) => (
          <Text key={v} variant={v}>
            {v} Wallpapers
          </Text>
        ))}
      </Section>
      <Section title="Colours">
        <Row>
          {Object.entries(colors).map(([name, hex]) => (
            <View key={name} className="w-80 gap-4">
              <View
                className="h-36 rounded-icon border border-border"
                style={{ backgroundColor: hex }}
              />
              <Text variant="label-sm" tone="muted">
                {name}
              </Text>
            </View>
          ))}
        </Row>
      </Section>
      <Section title="Icons">
        <Row>
          <Logo />
          {iconNames.map((name) => (
            <Icon key={name} name={name} size={22} />
          ))}
        </Row>
      </Section>
    </>
  );
}

function Controls() {
  const [chip, setChip] = useState('All');
  const [saved, setSaved] = useState(false);
  const [mode, setMode] = useState<'wallpaper' | 'lock' | 'home'>('lock');
  const [color, setColor] = useState('Teal');
  const [plan, setPlan] = useState('Yearly');
  const [query, setQuery] = useState('lily');
  return (
    <>
      <Section title="Buttons">
        <Button label="Get started" onPress={noop} />
        <Button label="Go Plus · no ads, everything unlocked" variant="accent" onPress={noop} />
        <Button label="Not now" variant="text" onPress={noop} />
        <Button label="Delete account" variant="danger" onPress={noop} />
        <Button label="Loading" loading onPress={noop} />
        <Button label="Not available for phones" disabled onPress={noop} />
      </Section>
      <Section title="Icon buttons">
        <Row>
          <IconButton icon="search" label="Search" onPress={noop} />
          <IconButton icon="bell" label="Notifications" onPress={noop} />
          <IconButton icon="share" label="Share" onPress={noop} />
          <IconButton
            icon="heart"
            label="Save"
            active={saved}
            onPress={() => {
              haptic('select');
              setSaved(!saved);
            }}
          />
          <IconButton icon="heart" label="Save, small" size={36} active={false} onPress={noop} />
          <IconButton icon="download" label="Download" size={52} onPress={noop} />
          <IconButton icon="download" label="Download, off" disabled onPress={noop} />
        </Row>
      </Section>
      <Section title="Chips">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-8"
        >
          {['All', 'Trending', 'New', 'Popular', 'Dark'].map((c) => (
            <Chip key={c} label={c} selected={c === chip} onPress={() => setChip(c)} />
          ))}
          <Chip label="Teal" removable onPress={noop} />
        </ScrollView>
      </Section>
      <Section title="Badges">
        <Row>
          <Badge tier="free" />
          <Badge tier="unlock" />
          <Badge tier="exclusive" />
        </Row>
      </Section>
      <Section title="Preview switch">
        <SegmentedControl
          label="Preview"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'wallpaper', label: 'Wallpaper' },
            { value: 'lock', label: 'Lock screen' },
            { value: 'home', label: 'Home screen' },
          ]}
        />
      </Section>
      <Section title="Colour dots">
        <Row>
          {[
            ['Teal', colors.primary],
            ['Gold', colors.accent],
            ['Midnight', colors.bg],
            ['White', colors.text],
          ].map(([name = '', hex = '']) => (
            <ColorDot
              key={name}
              name={name}
              hex={hex}
              selected={name === color}
              onPress={() => setColor(name)}
            />
          ))}
        </Row>
        <Palette
          hexes={[colors.bg, colors.border, colors['text-muted'], colors.text, colors.accent]}
        />
      </Section>
      <Section title="Plan cards">
        <View accessibilityRole="radiogroup" accessibilityLabel="Plan" className="gap-10">
          {[
            {
              name: 'Yearly',
              tag: 'Best value',
              detail: '3-day free trial · $1.67 a month',
              price: '$19.99',
            },
            { name: 'Monthly', detail: 'Billed every month', price: '$2.99' },
            { name: 'Lifetime', detail: 'Pay once, keep Plus forever', price: '$39.99' },
          ].map((p) => (
            <PlanCard
              key={p.name}
              {...p}
              selected={p.name === plan}
              onSelect={() => setPlan(p.name)}
            />
          ))}
        </View>
      </Section>
      <Section title="Fields">
        <SearchLink onPress={noop} onFilter={noop} />
        <SearchField value={query} onChange={setQuery} />
        <TextField label="Email" placeholder="you@example.com" keyboardType="email-address" />
        <TextField label="Password" password hint="At least 12 characters" />
        <TextField label="Name" error="Please enter your name" />
      </Section>
      <Section title="Rows">
        <ListGroup>
          <ListRow icon="download" label="Downloads" value="3" onPress={noop} />
          <ListRow icon="bell" label="Notifications" onPress={noop} />
          <ListRow label="Delete account" tone="danger" onPress={noop} />
        </ListGroup>
      </Section>
    </>
  );
}

function Feedback() {
  const toast = useToast();
  const [sheet, setSheet] = useState<'short' | 'long' | null>(null);
  return (
    <>
      <Section title="Sheet, toast, haptics">
        <Button label="Open sheet" onPress={() => setSheet('short')} />
        <Button label="Open long sheet" variant="text" onPress={() => setSheet('long')} />
        <Button
          label="Show toast with Undo"
          variant="accent"
          onPress={() => {
            haptic('success');
            toast({
              message: 'Removed from saved',
              action: { label: 'Undo', onPress: () => toast({ message: 'Saved again' }) },
            });
          }}
        />
        <Button label="Error vibration" variant="text" onPress={() => haptic('error')} />
      </Section>
      <Sheet open={sheet !== null} title="Unlock this wallpaper" onClose={() => setSheet(null)}>
        <Text tone="muted" className="text-center">
          {sheet === 'long'
            ? 'A long sheet scrolls inside itself and stops at 90% of the screen. '.repeat(30)
            : 'Sample text. The real sheet comes in Phase 3.'}
        </Text>
        <Button label="Go Plus" variant="accent" onPress={() => setSheet(null)} />
        <Button label="Not now" variant="text" onPress={() => setSheet(null)} />
      </Sheet>
      <Section title="Loading">
        <Loading>
          <View className="flex-row gap-12">
            <Skeleton style={{ width: 120, height: 90 }} />
            <View className="flex-1 gap-10">
              <Skeleton rounded="pill" style={{ height: 18 }} />
              <Skeleton rounded="pill" style={{ height: 14, width: '60%' }} />
            </View>
          </View>
        </Loading>
      </Section>
      <Section title="Empty, error, offline">
        <OfflineBanner />
        <EmptyState
          icon="heart"
          title="Nothing saved yet"
          message="Tap the heart on a wallpaper to keep it here."
          action={{ label: 'Explore wallpapers', onPress: noop }}
        />
        <ErrorState message="We could not load this. Check your connection." onRetry={noop} />
      </Section>
    </>
  );
}

function Cards() {
  return (
    <Section title="Cards">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-12"
      >
        <FeaturedCard
          kind="drop"
          title="Blue Hour"
          detail="6 new wallpapers"
          source={lily}
          onPress={noop}
        />
        <FeaturedCard
          kind="collection"
          title="Prism"
          detail="Space colours"
          source={prism}
          onPress={noop}
        />
        <FeaturedCard kind="pack" title="Ribbons" source={ribbon} onPress={noop} />
      </ScrollView>
      <View className="flex-row gap-12">
        <View className="flex-1">
          <CollectionCard name="Painterly" detail="24 wallpapers" source={lily} onPress={noop} />
        </View>
        <View className="flex-1">
          <CollectionCard name="Minimal" source={curtain} onPress={noop} />
        </View>
      </View>
    </Section>
  );
}

export default function Gallery() {
  const insets = useSafeAreaInsets();
  const navSpace = useNavSpace();
  const [tab, setTab] = useState('home');
  const [status, setStatus] = useState<'ready' | 'loading' | 'error' | 'empty'>('ready');
  const [saved, setSaved] = useState<string[]>(['2']);

  const items = status === 'ready' ? TILES.map((t) => ({ ...t, saved: saved.includes(t.id) })) : [];
  const toggle = (id: string) => {
    haptic('select');
    setSaved(saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id]);
  };

  return (
    <View testID="component-gallery" className="flex-1 bg-bg">
      <BlurScope
        content={
          <>
            <PageGlow />
            <WallpaperGrid
              items={items}
              status={status === 'empty' ? 'ready' : status}
              onOpen={noop}
              onToggleSave={toggle}
              onRetry={() => setStatus('ready')}
              empty={<EmptyState icon="search" title="Nothing for “xyz”" />}
              topSpace={insets.top + 64}
              bottomSpace={navSpace}
              header={
                <View className="gap-30 pb-14">
                  <Text accessibilityRole="header" variant="display-md">
                    Components
                  </Text>
                  <Cards />
                  <Controls />
                  <Feedback />
                  <Foundations />
                  <Section title="Grid">
                    <SegmentedControl
                      label="Grid state"
                      value={status}
                      onChange={setStatus}
                      options={[
                        { value: 'ready', label: 'Ready' },
                        { value: 'loading', label: 'Loading' },
                        { value: 'error', label: 'Error' },
                        { value: 'empty', label: 'Empty' },
                      ]}
                    />
                  </Section>
                </View>
              }
            />
          </>
        }
      >
        <View className="absolute left-20" style={{ top: insets.top + 8 }}>
          <IconButton blur icon="back" label="Back" onPress={() => router.back()} />
        </View>
        <BottomNav items={NAV} activeKey={tab} onPress={setTab} />
      </BlurScope>
    </View>
  );
}
