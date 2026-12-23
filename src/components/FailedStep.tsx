import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppIcon } from '@/components/AppIcon';
import { PageBody } from '@/components/PageBody';
import { PhotoCard } from '@/components/PhotoCard';
import { Colors } from '@/constants/theme';

type Props = {
  photoUri: string;
  wellId: string;
  error: string; // 失败原因
  onRetry: () => void;
  onFillByHand: () => void;
};

// 分析失败：照片还在，可以重试，也可以改成手动填写
export function FailedStep({ photoUri, wellId, error, onRetry, onFillByHand }: Props) {
  return (
    <PageBody
      footer={
        <>
          <AppButton title="重试" icon="retry" onPress={onRetry} />
          <AppButton title="手动填写" outline onPress={onFillByHand} />
        </>
      }>
      <PhotoCard uri={photoUri} label={wellId} />
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <AppIcon name="warning" color={Colors.text} size={26} />
        </View>
        <Text style={styles.title}>分析失败</Text>
        <Text style={styles.message}>照片已保留，可以重试，也可以先手动填写。</Text>
        <Text style={styles.detail}>错误信息：{error}</Text>
      </View>
    </PageBody>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.card,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    backgroundColor: Colors.fill,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.text,
  },
  detail: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
