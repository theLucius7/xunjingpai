import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon, type IconName } from '@/components/AppIcon';
import { cardStyle, Colors } from '@/constants/theme';
import type { Check } from '@/store/records';
import { formatRelative } from '@/utils/format-time';

type Props = {
  name: string; // 井号或站点
  last?: Check; // 最近一次检查，从来没查过就没有
  done: boolean; // 最近一次是不是今天查的
  unreported: number; // 有几项异常还没上报
  onPress: () => void;
};

// 今日巡检里的一处
export function TaskCard({ name, last, done, unreported, onPress }: Props) {
  let icon: IconName = 'clock';
  let result = '未巡检';
  let meta = last ? `上次 ${formatRelative(last.createdAt)}` : '还没有巡检过';

  if (last && done) {
    const count = last.abnormal.length;
    icon = count > 0 ? 'warning' : 'check';
    result = count > 0 ? `${count} 项异常` : '全部正常';
    meta = `${formatRelative(last.createdAt)} · ${last.scanned ? '扫码到位' : '手动选择'}`;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={[styles.iconBox, done && styles.iconBoxDone]}>
        <AppIcon name={icon} color={done ? Colors.card : Colors.textSecondary} />
      </View>
      <View style={styles.body}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.meta}>{meta}</Text>
        {unreported > 0 && <Text style={styles.warning}>还有 {unreported} 项异常没有上报</Text>}
      </View>
      <Text style={done ? styles.done : styles.todo}>{result}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardStyle,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.fill,
  },
  iconBoxDone: {
    backgroundColor: Colors.text,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  meta: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  warning: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  todo: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  done: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
});
