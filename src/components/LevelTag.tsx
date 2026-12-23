import { StyleSheet, Text, View } from 'react-native';

import { LEVEL_COLORS, type Level } from '@/constants/hazards';

// 风险等级标签。除了颜色，还写明“高 / 中 / 低”，看不清颜色也能分辨
export function LevelTag({ level }: { level: Level }) {
  const { background, text } = LEVEL_COLORS[level];

  return (
    <View style={[styles.tag, { backgroundColor: background }]}>
      <Text style={[styles.text, { color: text }]}>{level}风险</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});
