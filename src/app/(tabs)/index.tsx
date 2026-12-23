import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { formatToday, formatWeekday } from '@/components/format-time';
import { HazardCard } from '@/components/HazardCard';
import { StateView } from '@/components/StateView';
import { Colors } from '@/constants/theme';
import { getStats, useRecords } from '@/store/records';

const FILTERS = ['全部', '待整改', '已整改'] as const;

type Filter = (typeof FILTERS)[number];

export default function RecordsScreen() {
  const insets = useSafeAreaInsets(); // 顶部要让开状态栏和刘海
  const records = useRecords((state) => state.records);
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
      <Text style={styles.title}>巡检记录</Text>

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
          title="还没有巡检记录"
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
          <AppButton title="拍照巡检" icon="camera" onPress={openNew} />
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
  filters: {
    flexDirection: 'row',
    marginTop: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.card,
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
