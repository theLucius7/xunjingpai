import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { AppIcon } from '@/components/AppIcon';
import { HazardCard } from '@/components/HazardCard';
import { StateView } from '@/components/StateView';
import { cardStyle, Colors } from '@/constants/theme';
import { getStats, useRecords } from '@/store/records';
import { formatToday, formatWeekday } from '@/utils/format-time';

const FILTERS = ['全部', '待整改', '已整改'] as const;

type Filter = (typeof FILTERS)[number];

// 隐患记录：所有上报过的隐患，新的在最前面
export default function HazardsScreen() {
  const insets = useSafeAreaInsets(); // 顶部要让开状态栏和刘海
  const records = useRecords((state) => state.records);
  const waiting = useRecords((state) => state.queue.length); // 有几张照片等着分析
  const [filter, setFilter] = useState<Filter>('全部');

  const stats = getStats(records);
  const counts = { 全部: stats.total, 待整改: stats.pending, 已整改: stats.fixed };
  const shown = filter === '全部' ? records : records.filter((record) => record.status === filter);

  // 用 navigate 而不是 push：连点两下时，push 会打开两页，navigate 只打开一页
  function openNew() {
    router.navigate('/new');
  }

  return (
    <View style={[styles.page, { paddingTop: insets.top + 16 }]}>
      <Text style={styles.date}>
        {formatToday()} {formatWeekday()} · 共 {stats.total} 条
      </Text>
      <Text style={styles.title}>隐患记录</Text>

      {waiting > 0 && (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate('/queue')}
          style={({ pressed }) => [styles.waiting, pressed && styles.pressed]}>
          <AppIcon name="clock" color={Colors.text} size={20} />
          <Text style={styles.waitingText}>有 {waiting} 张照片待分析</Text>
          <AppIcon name="forward" color={Colors.text} size={20} />
        </Pressable>
      )}

      <View style={styles.filters}>
        {FILTERS.map((item) => {
          const selected = item === filter;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setFilter(item)}
              style={[styles.filter, selected && styles.filterSelected]}>
              <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                {item} {counts[item]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {stats.total === 0 ? (
        <StateView
          title="还没有隐患记录"
          message="发现可疑情况就拍一张，AI 帮你判断隐患类别和风险等级。">
          <AppButton title="拍第一张" icon="camera" onPress={openNew} />
        </StateView>
      ) : (
        <>
          <FlatList
            data={shown}
            keyExtractor={(record) => record.id}
            renderItem={({ item }) => (
              <HazardCard record={item} onPress={() => router.navigate(`/record/${item.id}`)} />
            )}
            contentContainerStyle={styles.list}
            ListEmptyComponent={<Text style={styles.empty}>没有{filter}的记录</Text>}
          />
          <AppButton title="拍照上报" icon="camera" onPress={openNew} />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  date: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  title: {
    marginTop: 4,
    fontSize: 28,
    fontWeight: '700',
    color: Colors.text,
  },
  waiting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    marginTop: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: Colors.fill,
  },
  pressed: {
    opacity: 0.7,
  },
  waitingText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  filters: {
    ...cardStyle,
    flexDirection: 'row',
    marginTop: 14,
    padding: 4,
  },
  filter: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 11,
    borderRadius: 10,
  },
  filterSelected: {
    backgroundColor: Colors.text,
  },
  filterText: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  filterTextSelected: {
    fontWeight: '700',
    color: Colors.card,
  },
  list: {
    gap: 8,
    paddingVertical: 12,
  },
  empty: {
    marginTop: 80,
    textAlign: 'center',
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
