import { Pressable } from 'react-native';

import { Glass } from './glass';
import { Icon, type IconName } from './icon';

type IconButtonProps = {
  icon: IconName;
  /** Read by screen readers. Say what it does: "Save Blue Hour", not "Heart". */
  label: string;
  onPress: () => void;
  size?: 36 | 44 | 52;
  /** For on/off buttons such as the heart. Leave out for ordinary buttons. */
  active?: boolean;
  disabled?: boolean;
  blur?: boolean;
};

export function IconButton({
  icon,
  label,
  onPress,
  size = 44,
  active,
  disabled = false,
  blur,
}: IconButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected: active }}
      disabled={disabled}
      hitSlop={Math.max(0, (48 - size) / 2)}
      onPress={onPress}
      className={disabled ? 'opacity-50' : 'active:opacity-70'}
    >
      <Glass
        blur={blur}
        radius={size / 2}
        style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name={icon} filled={active} color={active ? 'primary' : 'text'} />
      </Glass>
    </Pressable>
  );
}
