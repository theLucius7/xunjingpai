import { Link, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { Colors } from '@/constants/theme';

export default function RecordsScreen() {
  const insets = useSafeAreaInsets(); // 顶部要让开状态栏和刘海

  return (
    <View style={[styles.page, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.title}>巡检记录</Text>
      <View style={styles.center}>
        <Text style={styles.hint}>记录列表在阶段 2 实现</Text>
        <Link href="/record/demo" style={styles.link}>
          打开记录详情页
        </Link>
      </View>
      <AppButton title="拍照巡检" icon="camera" onPress={() => router.push('/new')} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  hint: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  link: {
    fontSize: 15,
    color: Colors.text,
    textDecorationLine: 'underline',
  },
});
