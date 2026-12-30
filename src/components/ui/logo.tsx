import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme/tokens';

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28" accessibilityElementsHidden>
      <Path
        d="M19 0H9C4.02944 0 0 4.02944 0 9V19C0 23.9706 4.02944 28 9 28H19C23.9706 28 28 23.9706 28 19V9C28 4.02944 23.9706 0 19 0Z"
        fill={colors.primary}
      />
      <Path d="M9 19C11 13 17 10 19 9C18 13 15 18 9 19Z" fill={colors['on-primary']} />
    </Svg>
  );
}
