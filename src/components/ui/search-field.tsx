import type { ComponentRef, Ref } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { colors } from '@/theme/tokens';

import { Glass } from './glass';
import { Icon } from './icon';
import { MAX_FONT_SCALE, Text } from './text';

const PLACEHOLDER = 'Search moods, colours, styles';

function Trailing({
  icon,
  label,
  onPress,
}: {
  icon: 'filter' | 'close';
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="size-48 items-center justify-center active:opacity-70"
    >
      <Icon name={icon} color={icon === 'filter' ? 'text' : 'text-muted'} />
    </Pressable>
  );
}

/** Looks like the search field but opens the Search screen. Used on Explore. */
export function SearchLink({ onPress, onFilter }: { onPress: () => void; onFilter: () => void }) {
  return (
    <Glass radius={999} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center' }}>
      <Pressable
        accessibilityRole="search"
        accessibilityLabel={PLACEHOLDER}
        onPress={onPress}
        className="min-h-50 flex-1 flex-row items-center gap-10 pl-18 active:opacity-70"
      >
        <Icon name="search" />
        <Text tone="muted" numberOfLines={1} className="shrink">
          {PLACEHOLDER}
        </Text>
      </Pressable>
      <Trailing icon="filter" label="Filters" onPress={onFilter} />
    </Glass>
  );
}

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  onFilter?: () => void;
  autoFocus?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function SearchField({
  value,
  onChange,
  onSubmit,
  onFilter,
  autoFocus,
  ref,
}: SearchFieldProps) {
  return (
    <Glass radius={999} style={{ minHeight: 52, flexDirection: 'row', alignItems: 'center' }}>
      <View className="pl-18">
        <Icon name="search" />
      </View>
      <TextInput
        ref={ref}
        accessibilityLabel="Search"
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
        maxLength={100}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        placeholder={PLACEHOLDER}
        placeholderTextColor={colors['text-muted']}
        returnKeyType="search"
        selectionColor={colors.primary}
        value={value}
        className="min-h-50 min-w-0 flex-1 px-10 py-0 font-sans text-body text-text"
      />
      {value !== '' && <Trailing icon="close" label="Clear search" onPress={() => onChange('')} />}
      {onFilter && <Trailing icon="filter" label="Filters" onPress={onFilter} />}
    </Glass>
  );
}
