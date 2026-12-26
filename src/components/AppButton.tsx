import { Pressable, StyleSheet, Text } from 'react-native';

import { AppIcon, type IconName } from '@/components/AppIcon';
import { Colors } from '@/constants/theme';

type Props = {
  title: string;
  icon?: IconName;
  outline?: boolean; // 次要操作用白底描边，主要操作用深色底
  danger?: boolean; // 不能恢复的操作用红底
  disabled?: boolean;
  onPress: () => void;
};

// 各页面底部的大按钮
export function AppButton({ title, icon, outline, danger, disabled, onPress }: Props) {
  const color = outline ? Colors.text : Colors.card;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        outline && styles.outline,
        danger && styles.danger,
        (pressed || disabled) && styles.dimmed,
      ]}>
      {icon && <AppIcon name={icon} color={color} />}
      <Text style={[styles.title, { color }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: Colors.text,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: Colors.text,
  },
  outline: {
    backgroundColor: Colors.card,
  },
  danger: {
    borderColor: Colors.danger,
    backgroundColor: Colors.danger,
  },
  dimmed: {
    opacity: 0.6,
  },
  title: {
    flexShrink: 1, // 系统字号调大后一行放不下，就换行，不会超出按钮
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
  },
});
