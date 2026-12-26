import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bar } from '@/components/Bar';
import { LevelTag } from '@/components/LevelTag';
import { StateView } from '@/components/StateView';
import { LEVEL_COLORS } from '@/constants/hazards';
import { cardStyle, Colors } from '@/constants/theme';
import { SITES } from '@/constants/wells';
import { getStats, getWeek, useRecords } from '@/store/records';
import { formatToday, formatWeekday } from '@/utils/format-time';

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const { records, checks } = useRecords();
  const stats = getStats(records);
  const week = getWeek(checks);

  // 横条的长度按同组里最多的那一项来算，最多的占满
  const maxLevel = Math.max(1, ...stats.byLevel.map((item) => item.count));
  const maxWell = Math.max(1, ...stats.byWell.map((item) => item.count));

  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 16 }]}>
      <View>
        <Text style={styles.date}>截至 {formatToday()}</Text>
        <Text style={styles.title}>统计</Text>
      </View>

      {stats.total === 0 && checks.length === 0 && (
        <StateView
          title="还没有可以统计的数据"
          message="做完一次巡检，或者上报一条隐患之后，这里会显示近 7 天的巡检情况、整改率和隐患分布。"
        />
      )}

      {checks.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>近 7 天巡检（每天 {SITES.length} 处）</Text>
          <View style={styles.week}>
            {week.map(({ date, count }) => (
              <Day
                key={date.toDateString()}
                label={formatWeekday(date)}
                count={count}
                ratio={count / SITES.length}
              />
            ))}
          </View>
        </View>
      )}

      {stats.total > 0 && (
        <>
          <View style={styles.numbers}>
            <NumberCard value={stats.total} label="隐患总数" />
            <NumberCard value={stats.pending} label="待整改" dark />
            <NumberCard value={stats.fixed} label="已整改" />
          </View>

          <View style={styles.card}>
            <View style={styles.rateRow}>
              <Text style={styles.cardTitle}>整改率</Text>
              <Text style={styles.rate}>
                <Text style={styles.rateNumber}>{stats.fixedRate}%</Text>（{stats.fixed} / {stats.total}
                ）
              </Text>
            </View>
            <Bar ratio={stats.fixedRate / 100} />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>按风险等级</Text>
            {stats.byLevel.map(({ level, count }) => (
              <Row key={level} label={<LevelTag level={level} />} count={count}>
                <Bar ratio={count / maxLevel} color={LEVEL_COLORS[level].bar} />
              </Row>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>按井号和站点</Text>
            {stats.byWell.map(({ wellId, count }) => (
              <Row key={wellId} label={<Text style={styles.well}>{wellId}</Text>} count={count}>
                <Bar ratio={count / maxWell} />
              </Row>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

// 顶部的三个数字
function NumberCard({ value, label, dark }: { value: number; label: string; dark?: boolean }) {
  return (
    <View style={[styles.number, dark && styles.numberDark]}>
      <Text style={[styles.numberValue, dark && styles.textOnDark]}>{value}</Text>
      <Text style={[styles.numberLabel, dark && styles.textOnDark]}>{label}</Text>
    </View>
  );
}

// 汇总里的一行：左边名称，中间横条，右边数量
function Row({ label, count, children }: { label: ReactNode; count: number; children: ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowLabel}>{label}</View>
      <View style={styles.rowBar}>{children}</View>
      <Text style={styles.rowCount}>{count}</Text>
    </View>
  );
}

// 近 7 天里的一天：上面是巡检了几处，中间是竖条，下面是星期。ratio 为 1 表示全部巡检完
function Day({ label, count, ratio }: { label: string; count: number; ratio: number }) {
  return (
    <View style={styles.day}>
      <Text style={styles.dayCount}>{count}</Text>
      <View style={styles.dayTrack}>
        <View style={[styles.dayBar, { height: `${ratio * 100}%` }]} />
      </View>
      <Text style={styles.dayLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flexGrow: 1, // 内容少时也撑满一屏，空态才能居中
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 24,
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
  numbers: {
    flexDirection: 'row',
    gap: 8,
  },
  number: {
    ...cardStyle,
    flex: 1,
    padding: 14,
  },
  numberDark: {
    borderColor: Colors.text,
    backgroundColor: Colors.text,
  },
  numberValue: {
    fontSize: 34,
    fontWeight: '700',
    color: Colors.text,
  },
  numberLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  textOnDark: {
    color: Colors.card,
  },
  card: {
    ...cardStyle,
    gap: 12,
    padding: 14,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  rateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  rate: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  rateNumber: {
    fontWeight: '700',
    color: Colors.text,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  rowLabel: {
    width: 84,
    alignItems: 'flex-start',
  },
  rowBar: {
    flex: 1,
  },
  rowCount: {
    width: 28,
    textAlign: 'right',
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  well: {
    fontSize: 14,
    color: Colors.text,
  },
  week: {
    flexDirection: 'row',
    gap: 6,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  dayCount: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  dayTrack: {
    width: 18,
    height: 72,
    justifyContent: 'flex-end', // 竖条从底部往上长
    borderRadius: 6,
    overflow: 'hidden',
    backgroundColor: Colors.page,
  },
  dayBar: {
    backgroundColor: Colors.text,
  },
  dayLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
