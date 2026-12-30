import { Image } from 'expo-image';

/** The soft teal light at the top of a screen. Drawn once as a picture: a live blur is slow. */
export function PageGlow() {
  return (
    <Image
      accessible={false}
      pointerEvents="none"
      source={require('../../../assets/images/page-glow.png')}
      style={{ position: 'absolute', left: -200, top: -360, width: 880, height: 680 }}
    />
  );
}
