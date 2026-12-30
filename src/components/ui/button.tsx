import { ActivityIndicator, Pressable, View } from 'react-native';

import { colors, shadows } from '@/theme/tokens';

import { Text, type TextTone } from './text';

const VARIANT = {
  primary: { box: 'bg-primary', tone: 'on-primary', spinner: colors['on-primary'] },
  accent: { box: 'bg-accent', tone: 'on-accent', spinner: colors['on-accent'] },
  text: { box: '', tone: 'muted', spinner: colors['text-muted'] },
  danger: { box: 'border border-danger', tone: 'danger', spinner: colors.danger },
} as const satisfies Record<string, { box: string; tone: TextTone; spinner: string }>;

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: keyof typeof VARIANT;
  loading?: boolean;
  disabled?: boolean;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
}: ButtonProps) {
  const { box, tone, spinner } = VARIANT[variant];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: off, busy: loading }}
      disabled={off}
      onPress={onPress}
      style={variant === 'primary' && !disabled ? { boxShadow: shadows.glow } : undefined}
      className={`min-h-52 items-center justify-center rounded-pill px-24 py-12 ${box} ${
        disabled ? 'opacity-50' : 'active:opacity-80'
      }`}
    >
      {/* The label keeps its place while loading, so the button does not change size. */}
      <View className={loading ? 'opacity-0' : ''}>
        <Text variant="title-sm" tone={tone} className="text-center">
          {label}
        </Text>
      </View>
      {loading && (
        <View className="absolute inset-0 items-center justify-center">
          <ActivityIndicator color={spinner} />
        </View>
      )}
    </Pressable>
  );
}
