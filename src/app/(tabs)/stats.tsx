import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatToday } from '@/components/format-time';
import { LevelTag } from '@/components/LevelTag';
import { StateView } from '@/components/StateView';
import { LEVEL_COLORS } from '@/constants/hazards';
import { Colors } from '@/constants/theme';
import { getStats, useRecords } from '@/store/records';

export default function StatsScreen() {
  const insets = useSafeAreaInsets();
  const stats = getStats(useRecords((state) => state.records));

  // 横条的长度按同组里最多的那一项来算，最多的占满
  const maxLevel = Math.max(1, ...stats.byLevel.map((item) => item.count));
  const maxWell = Math.max(1, ...stats.byWell.map((item) => item.count));

  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 16 }]}>
      <View>
        <Text style={styles.date}>截至 {formatToday()}</Text>
        <Text style={styles.title}>统计</Text>
      </View>

      {stats.total === 0 ? (
        <StateView
          title="还没有可以统计的数据"
          message="保存第一条巡检记录后，这里会显示整改率，以及按风险等级和井号的分布。"
        />
      ) : (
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
            <Bar ratio={stats.fixedRate / 100} color={Colors.text} />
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
                <Bar ratio={count / maxWell} color={Colors.text} />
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

// 一根横条，ratio 是 0 到 1 之间的比例
function Bar({ ratio, color }: { ratio: number; color: string }) {
  return (
    <View style={styles.track}>
      <View style={[styles.bar, { width: `${ratio * 100}%`, backgroundColor: color }]} />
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
    flex: 1,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.card,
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
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.card,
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
