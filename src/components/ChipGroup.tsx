import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

type Props<T extends string> = {
  options: readonly T[];
  value: T | null; // 当前选中的一项，null 表示还没选
  onChange: (value: T) => void;
};

// 一组圆角选项，只能选一个。选井号和选隐患类别都用它
export function ChipGroup<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.group}>
      {options.map((option) => {
        const selected = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option)}
            style={[styles.chip, selected && styles.chipSelected]}>
            <Text style={[styles.text, selected && styles.textSelected]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 22,
    backgroundColor: Colors.card,
  },
  chipSelected: {
    borderColor: Colors.text,
    backgroundColor: Colors.text,
  },
  text: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  textSelected: {
    fontWeight: '700',
    color: Colors.card,
  },
});
