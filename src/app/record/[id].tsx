import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

export default function RecordScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); // 文件名里的 [id] 就是这个参数

  return (
    <View style={styles.center}>
      <Text style={styles.hint}>记录编号：{id}</Text>
      <Text style={styles.hint}>详情内容在阶段 2 实现</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  hint: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
