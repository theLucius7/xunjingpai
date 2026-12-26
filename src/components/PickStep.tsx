import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { AppIcon } from '@/components/AppIcon';
import { ChipGroup } from '@/components/ChipGroup';
import { Colors } from '@/constants/theme';
import { WELLS } from '@/constants/wells';

type Props = {
  wellId: string;
  abnormalItem?: string; // 从逐项检查进来时，是哪一项异常。这时井号已经定了，不能再改
  busy: boolean;
  onChangeWell: (wellId: string) => void;
  onTakePhoto: () => void;
  onPickFromAlbum: () => void;
};

// 上报隐患第一步：选井号，拍照或选图
export function PickStep(props: Props) {
  const { wellId, abnormalItem, busy } = props;
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.page, { paddingBottom: insets.bottom + 12 }]}>
      <StepTitle number={1} text={abnormalItem ? '逐项检查发现的异常' : '选井号或站点'} />
      {abnormalItem ? (
        <Text style={styles.abnormal}>
          {wellId} · {abnormalItem}
        </Text>
      ) : (
        <ChipGroup options={WELLS} value={wellId} onChange={props.onChangeWell} />
      )}

      <StepTitle number={2} text="拍下可疑部位" />
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={props.onTakePhoto}
        style={({ pressed }) => [styles.cameraBox, pressed && styles.pressed]}>
        <View style={styles.cameraCircle}>
          {busy ? (
            <ActivityIndicator size="large" color={Colors.card} />
          ) : (
            <AppIcon name="camera" color={Colors.card} size={36} />
          )}
        </View>
        <Text style={styles.cameraTitle}>{busy ? '正在处理照片' : '拍照'}</Text>
        <Text style={styles.note}>对准可疑部位，尽量拍清楚</Text>
      </Pressable>

      <AppButton
        title="从相册选择"
        icon="photo"
        outline
        disabled={busy}
        onPress={props.onPickFromAlbum}
      />
      <Text style={styles.note}>照片会先压缩，再交给 AI 分析</Text>
    </View>
  );
}

// 步骤标题：深色圆圈里的数字加一句说明
function StepTitle({ number, text }: { number: number; text: string }) {
  return (
    <View style={styles.step}>
      {/* 圆圈大小固定，所以数字不跟随系统字号放大 */}
      <Text allowFontScaling={false} style={styles.stepNumber}>
        {number}
      </Text>
      <Text style={styles.stepText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    gap: 12,
    padding: 16,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  stepNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    overflow: 'hidden',
    textAlign: 'center',
    lineHeight: 22,
    fontSize: 13,
    fontWeight: '700',
    color: Colors.card,
    backgroundColor: Colors.text,
  },
  stepText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  abnormal: {
    fontSize: 16,
    color: Colors.text,
  },
  cameraBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: Colors.outline,
    borderRadius: 18,
    backgroundColor: Colors.card,
  },
  pressed: {
    opacity: 0.7,
  },
  cameraCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.text,
  },
  cameraTitle: {
    marginTop: 6,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
  },
  note: {
    textAlign: 'center',
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
