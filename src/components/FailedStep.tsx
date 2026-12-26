import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppIcon } from '@/components/AppIcon';
import { PageBody } from '@/components/PageBody';
import { PhotoCard } from '@/components/PhotoCard';
import { cardStyle, Colors } from '@/constants/theme';

type Props = {
  photoUri: string;
  wellId: string;
  error: string; // 失败原因
  busy: boolean;
  onOpenSettings?: () => void; // 是 API Key 的问题才传，传了就显示去设置的按钮
  onRetry: () => void;
  onSaveForLater: () => void;
  onFillByHand: () => void;
};

// 分析失败：照片还在。可以重试；没有网络就先存着，联网后再分析；也可以改成手动填写
export function FailedStep(props: Props) {
  return (
    <PageBody
      footer={
        <>
          <AppButton title="重试" icon="retry" disabled={props.busy} onPress={props.onRetry} />
          <AppButton
            title="先存着，联网后再分析"
            icon="clock"
            outline
            disabled={props.busy}
            onPress={props.onSaveForLater}
          />
          <AppButton title="手动填写" outline disabled={props.busy} onPress={props.onFillByHand} />
        </>
      }>
      <PhotoCard uri={props.photoUri} label={props.wellId} />
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <AppIcon name="warning" color={Colors.text} size={26} />
        </View>
        <Text style={styles.title}>分析失败</Text>
        <Text style={styles.message}>
          {props.onOpenSettings
            ? '照片还在。填好 API Key 再回到这里点“重试”，也可以先存着，或者现在手动填写。'
            : '照片还在。没有网络就先存着，联网后到“待分析”里继续，也可以现在手动填写。'}
        </Text>
        <Text style={styles.detail}>错误信息：{props.error}</Text>
        {props.onOpenSettings && (
          <AppButton title="去填写 API Key" icon="settings" outline onPress={props.onOpenSettings} />
        )}
      </View>
    </PageBody>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardStyle,
    gap: 8,
    padding: 16,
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
