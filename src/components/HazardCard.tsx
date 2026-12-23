import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { formatRelative } from '@/components/format-time';
import { LevelTag } from '@/components/LevelTag';
import { CATEGORY_ICONS } from '@/constants/hazards';
import { Colors } from '@/constants/theme';
import type { InspectionRecord } from '@/store/records';

type Props = {
  record: InspectionRecord;
  onPress: () => void;
};

// 列表里的一张记录卡片
export function HazardCard({ record, onPress }: Props) {
  const fixed = record.status === '已整改';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.iconBox}>
        <AppIcon name={CATEGORY_ICONS[record.category]} color={Colors.textSecondary} size={26} />
      </View>
      <View style={styles.body}>
        <Text style={styles.category}>{record.category}</Text>
        <Text style={styles.meta}>
          {record.wellId} · {formatRelative(record.createdAt)}
        </Text>
        <View style={styles.statusRow}>
          {fixed && <AppIcon name="check" color={Colors.textSecondary} size={14} />}
          <Text style={fixed ? styles.fixed : styles.pending}>{record.status}</Text>
        </View>
      </View>
      <LevelTag level={record.level} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.card,
  },
  pressed: {
    opacity: 0.7,
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.fill,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  category: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  meta: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pending: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },
  fixed: {
    fontSize: 12,
    color: Colors.textSecondary,
  },
});
