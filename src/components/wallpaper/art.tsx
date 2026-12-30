import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { colors } from '@/theme/tokens';

/** `source.uri` exactly as the API returns it. `placeholder` is the API's small data URI. */
export type ArtProps = { source: ImageSource | number; placeholder?: string | null };

const alpha = (hexAlpha: string) => `${colors.bg}${hexAlpha}`;

const SCRIM = {
  // From Figma: clear until 55% of the height, then 90% dark at the bottom.
  tile: {
    colors: [alpha('00'), alpha('26'), alpha('E6')],
    locations: [0, 0.55, 1],
    start: { x: 0, y: 0 },
    end: { x: 0, y: 1 },
  },
  featured: {
    colors: [alpha('EB'), alpha('33'), alpha('00')],
    locations: [0, 0.7, 1],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 0 },
  },
} as const;

/** A picture that fills its parent, with the dark fade that keeps text on it readable. */
export function Art({ source, placeholder, scrim }: ArtProps & { scrim: keyof typeof SCRIM }) {
  const still = useReducedMotion();
  return (
    <>
      <Image
        accessible={false}
        contentFit="cover"
        placeholder={placeholder ? { uri: placeholder } : null}
        placeholderContentFit="cover"
        recyclingKey={typeof source === 'number' ? String(source) : source.uri}
        source={source}
        style={StyleSheet.absoluteFill}
        transition={still ? 0 : 200}
      />
      <LinearGradient {...SCRIM[scrim]} pointerEvents="none" style={StyleSheet.absoluteFill} />
    </>
  );
}
