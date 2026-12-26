import { StyleSheet, View } from 'react-native';

import { Colors } from '@/constants/theme';

type Props = {
  ratio: number; // 0 到 1 之间的比例
  color?: string;
};

// 一根横条，巡检进度和统计都用它
export function Bar({ ratio, color = Colors.text }: Props) {
  return (
    <View style={styles.track}>
      <View style={[styles.bar, { width: `${ratio * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: Colors.page,
  },
  bar: {
    height: 12,
    borderRadius: 6,
  },
});
