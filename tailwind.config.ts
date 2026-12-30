import type { Config } from 'tailwindcss';

import { colors, fonts, radius, type } from './src/theme/tokens.ts';

const px = (n: number) => `${n}px`;

export default {
  content: ['./src/**/*.{ts,tsx}'],
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  presets: [require('nativewind/preset')],
  theme: {
    // Replaces Tailwind's palette, so only design tokens can be used.
    colors: { transparent: 'transparent', ...colors },
    fontFamily: Object.fromEntries(Object.entries(fonts).map(([k, v]) => [k, [v]])),
    fontSize: Object.fromEntries(
      Object.entries(type).map(([k, [size, line, tracking]]) => [
        k,
        [px(size), { lineHeight: px(line), letterSpacing: px(tracking) }],
      ]),
    ),
    borderRadius: Object.fromEntries(Object.entries(radius).map(([k, v]) => [k, px(v)])),
    // 1 step = 1 dp, matching Figma: p-20 is 20 dp.
    spacing: Object.fromEntries(Array.from({ length: 401 }, (_, i) => [i, px(i)])),
  },
} satisfies Config;
