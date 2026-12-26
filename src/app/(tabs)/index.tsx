import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { AppIcon } from '@/components/AppIcon';
import { Bar } from '@/components/Bar';
import { TaskCard } from '@/components/TaskCard';
import { cardStyle, Colors } from '@/constants/theme';
import { getFollowUps, getTodayTasks, useRecords, type Check } from '@/store/records';
import { formatToday, formatWeekday } from '@/utils/format-time';
import { useToday } from '@/utils/use-today';

// 今日巡检：每天每一处都要查一遍。扫现场的二维码进入检查，扫不了就从列表里点
export default function TasksScreen() {
  const insets = useSafeAreaInsets(); // 顶部要让开状态栏和刘海
  const today = useToday();
  const { checks, records, queue } = useRecords();

  const tasks = getTodayTasks(checks, today);
  const doneCount = tasks.filter((task) => task.done).length;
  const left = tasks.length - doneCount;

  // 今天这次检查里，有几项异常既没有隐患记录，也不在待分析里
  function countUnreported(check: Check) {
    const followUps = getFollowUps(check, records, queue);
    return followUps.filter(({ record, queued }) => !record && !queued).length;
  }

  return (
    <View style={[styles.page, { paddingTop: insets.top + 16 }]}>
      <View style={styles.header}>
        <View>
          <Text style={styles.date}>
            {formatToday()} {formatWeekday()} · 要巡 {tasks.length} 处
          </Text>
          <Text style={styles.title}>今日巡检</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="设置"
          onPress={() => router.navigate('/settings')}
          style={({ pressed }) => [styles.settings, pressed && styles.pressed]}>
          <AppIcon name="settings" color={Colors.text} size={24} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        <View style={styles.progress}>
          <View style={styles.progressRow}>
            <Text style={styles.progressText}>
              {left > 0 ? `还有 ${left} 处没有巡检` : '今天的巡检做完了'}
            </Text>
            <Text style={styles.progressText}>
              {doneCount} / {tasks.length}
            </Text>
          </View>
          <Bar ratio={doneCount / tasks.length} />
        </View>

        {tasks.map(({ site, last, done }) => (
          <TaskCard
            key={site.code}
            name={site.name}
            last={last}
            done={done}
            unreported={last && done ? countUnreported(last) : 0}
            onPress={() => router.navigate(`/check/${site.code}`)}
          />
        ))}
      </ScrollView>

      <AppButton title="扫码巡检" icon="scan" onPress={() => router.navigate('/scan')} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settings: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.fill,
  },
  pressed: {
    opacity: 0.7,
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
  list: {
    gap: 8,
    paddingVertical: 14,
  },
  progress: {
    ...cardStyle,
    gap: 12,
    padding: 14,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
});
