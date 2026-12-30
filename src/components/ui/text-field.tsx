import { useState } from 'react';
import { Pressable, TextInput, type TextInputProps, View } from 'react-native';

import { colors } from '@/theme/tokens';

import { MAX_FONT_SCALE, Text } from './text';

type TextFieldProps = Omit<TextInputProps, 'className' | 'style' | 'secureTextEntry'> & {
  label: string;
  error?: string;
  hint?: string;
  password?: boolean;
};

export function TextField({ label, error, hint, password = false, ...input }: TextFieldProps) {
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const help = error ?? hint;
  const edge = error ? 'border-danger' : focused ? 'border-primary' : 'border-border';
  return (
    <View className="gap-6">
      {/* The input reads the same words itself. */}
      <Text variant="label" accessible={false} importantForAccessibility="no">
        {label}
      </Text>
      <View className={`min-h-52 flex-row items-center rounded-card border bg-surface ${edge}`}>
        <TextInput
          {...input}
          accessibilityLabel={label}
          accessibilityHint={help}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          placeholderTextColor={colors['text-muted']}
          secureTextEntry={password && hidden}
          selectionColor={colors.primary}
          className="min-h-50 min-w-0 flex-1 px-18 py-0 font-sans text-body text-text"
        />
        {password && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            onPress={() => setHidden(!hidden)}
            className="min-h-48 min-w-48 items-center justify-center px-14 active:opacity-70"
          >
            <Text variant="label" tone="primary">
              {hidden ? 'Show' : 'Hide'}
            </Text>
          </Pressable>
        )}
      </View>
      {help && (
        <Text
          variant="body-sm"
          tone={error ? 'danger' : 'muted'}
          accessibilityLiveRegion={error ? 'polite' : 'none'}
        >
          {help}
        </Text>
      )}
    </View>
  );
}
