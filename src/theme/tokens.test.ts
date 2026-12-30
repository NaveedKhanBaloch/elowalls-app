import { app } from '../../app-handoff/design/tokens';

import { colors, fonts } from './tokens';
import { fontFiles } from './fonts';

const channel = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const rgba = (hex: string) =>
  [1, 3, 5, 7].map((i) => (hex.length > i ? parseInt(hex.slice(i, i + 2), 16) / 255 : 1));
/** Colour as seen when laid over an opaque background. */
const over = (hex: string, bg: string) => {
  const [f, b] = [rgba(hex), rgba(bg)];
  return [0, 1, 2].map((i) => f[i]! * f[3]! + b[i]! * (1 - f[3]!));
};
const luminance = (c: number[]) =>
  0.2126 * channel(c[0]!) + 0.7152 * channel(c[1]!) + 0.0722 * channel(c[2]!);
const contrast = (text: string, layer: string, bg: string = colors.bg) => {
  const [a, b] = [luminance(over(text, bg)), luminance(over(layer, bg))].sort((x, y) => y - x);
  return (a! + 0.05) / (b! + 0.05);
};

describe('tokens', () => {
  it.each([
    ['text', 'bg'],
    ['text', 'surface'],
    ['text', 'surface-2'],
    ['text', 'glass'],
    ['text-muted', 'bg'],
    ['text-muted', 'surface'],
    ['text-muted', 'nav-surface'],
    ['primary', 'bg'],
    ['primary', 'primary-soft'],
    ['accent', 'bg'],
    ['danger', 'bg'],
    ['danger', 'surface'],
    ['on-primary', 'primary'],
    ['on-primary', 'text'],
    ['on-accent', 'accent'],
  ] as const)('%s on %s is readable (4.5:1)', (text, layer) => {
    expect(contrast(colors[text], colors[layer])).toBeGreaterThanOrEqual(4.5);
  });

  it('follows the handoff: a value added there later must match ours', () => {
    for (const [name, value] of Object.entries(app.colors)) {
      if (value !== null) expect(colors).toHaveProperty(name, value);
    }
  });

  it('loads every font that is used', () => {
    expect(Object.keys(fontFiles).sort()).toEqual(Object.values(fonts).sort());
  });
});
