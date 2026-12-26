import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/AppIcon';
import { cardStyle, Colors } from '@/constants/theme';
import type { QueuedPhoto } from '@/store/records';
import { formatRelative } from '@/utils/format-time';

type Props = {
  item: QueuedPhoto;
  uri: string; // 照片的完整路径
  onContinue: () => void;
  onDelete: () => void;
};

// 待分析里的一张照片。点卡片继续分析，点右边删除
export function QueueCard({ item, uri, onContinue, onDelete }: Props) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={onContinue}
        style={({ pressed }) => [styles.main, pressed && styles.pressed]}>
        <Image source={{ uri }} style={styles.image} />
        <View style={styles.body}>
          <Text style={styles.name}>{item.wellId}</Text>
          <Text style={styles.meta}>{formatRelative(item.createdAt)} 拍下</Text>
          <View style={styles.action}>
            <Text style={styles.actionText}>继续分析</Text>
            <AppIcon name="forward" color={Colors.text} size={18} />
          </View>
        </View>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onDelete} style={styles.deleteButton}>
        <Text style={styles.delete}>删除</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardStyle,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  main: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pressed: {
    opacity: 0.7,
  },
  image: {
    width: 84,
    height: 84,
    borderRadius: 10,
    backgroundColor: Colors.fill,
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
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  deleteButton: {
    minHeight: 44, // 文字很小，把能点到的范围撑大
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  delete: {
    fontSize: 15,
    color: Colors.danger,
  },
});
