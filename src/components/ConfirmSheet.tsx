import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { LevelTag } from '@/components/LevelTag';
import { Colors } from '@/constants/theme';
import type { InspectionRecord } from '@/store/records';
import { formatRelative } from '@/utils/format-time';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmText: string;
  danger?: boolean; // 删除这类不能恢复的操作，确认按钮用红色
  record?: InspectionRecord; // 要处理的隐患记录，传了就显示它的类别和等级
  onConfirm: () => void;
  onCancel: () => void;
};

// 贴着屏幕底部的确认框。标记已整改、删除记录和删除照片都用它，避免误触
export function ConfirmSheet(props: Props) {
  const insets = useSafeAreaInsets();
  const { record } = props;

  return (
    <Modal
      transparent
      animationType="fade"
      visible={props.visible}
      onRequestClose={props.onCancel} // 安卓按返回键时走这里
    >
      {/* 半透明的背景，点一下等于取消 */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="关闭"
        onPress={props.onCancel}
        style={styles.backdrop}
      />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.grabber} />
        <Text style={styles.title}>{props.title}</Text>
        <Text style={styles.message}>{props.message}</Text>

        {record && (
          <View style={styles.record}>
            <View style={styles.recordText}>
              <Text style={styles.category}>{record.category}</Text>
              <Text style={styles.meta}>
                {record.wellId} · {formatRelative(record.createdAt)}
              </Text>
            </View>
            <LevelTag level={record.level} />
          </View>
        )}

        <AppButton title={props.confirmText} danger={props.danger} onPress={props.onConfirm} />
        <AppButton title="取消" outline onPress={props.onCancel} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(16, 24, 40, 0.5)',
  },
  sheet: {
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 10,
    // 往上盖住背景的下沿，这样圆角外面露出来的也是半透明背景
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: Colors.card,
  },
  grabber: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: 8,
    backgroundColor: Colors.fill,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  record: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    marginBottom: 4,
    borderRadius: 12,
    backgroundColor: Colors.page,
  },
  recordText: {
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
});
