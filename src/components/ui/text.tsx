import type { ComponentRef, Ref } from 'react';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import type { type } from '@/theme/tokens';

/** Layouts are designed for text up to this size (docs/TEST-PLAN.md, section 9). */
export const MAX_FONT_SCALE = 1.3;

// Whole class names, because Tailwind only finds classes that are written out.
const VARIANT: Record<keyof typeof type | 'display-lg-italic', string> = {
  'display-lg': 'font-display text-display-lg',
  'display-lg-italic': 'font-display-italic text-display-lg',
  'display-md': 'font-display text-display-md',
  'title-lg': 'font-semibold text-title-lg',
  'title-sm': 'font-semibold text-title-sm',
  body: 'font-sans text-body',
  'body-sm': 'font-sans text-body-sm',
  label: 'font-medium text-label',
  'label-sm': 'font-medium text-label-sm',
  overline: 'font-medium text-overline uppercase',
};

const TONE = {
  text: 'text-text',
  muted: 'text-text-muted',
  primary: 'text-primary',
  'on-primary': 'text-on-primary',
  accent: 'text-accent',
  'on-accent': 'text-on-accent',
  danger: 'text-danger',
  bg: 'text-bg',
};

export type TextVariant = keyof typeof VARIANT;
export type TextTone = keyof typeof TONE;
export type TextRef = ComponentRef<typeof RNText>;
export type TextProps = RNTextProps & {
  variant?: TextVariant;
  tone?: TextTone;
  ref?: Ref<TextRef>;
};

/** `className` is for layout only: use `variant` and `tone` for the look. */
export function Text({ variant = 'body', tone = 'text', className = '', ...props }: TextProps) {
  return (
    <RNText
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      className={`${VARIANT[variant]} ${TONE[tone]} ${className}`}
      {...props}
    />
  );
}
