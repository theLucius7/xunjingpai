import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

type Props = {
  uri: string;
  label: string; // 左下角的文字，显示井号
  height?: number;
  onRetake?: () => void; // 传了才显示“重拍”按钮
};

// 带井号标签的现场照片
export function PhotoCard({ uri, label, height = 240, onRetake }: Props) {
  return (
    <View style={[styles.box, { height }]}>
      {/* contain 会完整显示照片。用 cover 会裁掉竖拍照片的上下两截，隐患可能正好在那里 */}
      <Image source={{ uri }} contentFit="contain" style={styles.image} />
      <Text style={styles.label}>{label}</Text>
      {onRetake && (
        <Pressable accessibilityRole="button" onPress={onRetake} style={styles.retake}>
          <Text style={styles.retakeText}>重拍</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: Colors.fill,
  },
  image: {
    flex: 1,
  },
  label: {
    position: 'absolute',
    left: 10,
    bottom: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden', // iOS 上 Text 要加这一句，圆角才会生效
    fontSize: 12,
    color: Colors.card,
    backgroundColor: Colors.text,
  },
  retake: {
    position: 'absolute',
    top: 8,
    right: 8,
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 12,
    backgroundColor: Colors.card,
  },
  retakeText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
});
