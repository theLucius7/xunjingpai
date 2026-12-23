import { Pressable, StyleSheet, Text } from 'react-native';

import { AppIcon, type IconName } from '@/components/AppIcon';
import { Colors } from '@/constants/theme';

type Props = {
  title: string;
  icon?: IconName;
  onPress: () => void;
};

// 各页面底部的大按钮
export function AppButton({ title, icon, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      {icon && <AppIcon name={icon} color={Colors.card} />}
      <Text style={styles.title}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.text,
  },
  pressed: {
    opacity: 0.7,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.card,
  },
});
