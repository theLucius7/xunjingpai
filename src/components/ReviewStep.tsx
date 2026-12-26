import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppIcon } from '@/components/AppIcon';
import { HazardForm, type HazardDraft } from '@/components/HazardForm';
import { PageBody } from '@/components/PageBody';
import { PhotoCard } from '@/components/PhotoCard';
import { Colors } from '@/constants/theme';

type Props = {
  photoUri: string;
  wellId: string;
  notice: string; // 照片下面的提示，说明内容是 AI 填的还是要自己填
  draft: HazardDraft;
  busy: boolean;
  onChangeDraft: (draft: HazardDraft) => void;
  onRetake: () => void;
  onAnalyze: () => void;
  onSave: () => void;
};

// 上报隐患第三步：人工核对。AI 给的只是初稿，每一项都能改，点了“确认保存”才会存下来
export function ReviewStep(props: Props) {
  return (
    <PageBody
      footer={
        <View style={styles.buttons}>
          <View style={styles.analyze}>
            <AppButton title="重新分析" outline disabled={props.busy} onPress={props.onAnalyze} />
          </View>
          <View style={styles.save}>
            <AppButton title="确认保存" disabled={props.busy} onPress={props.onSave} />
          </View>
        </View>
      }>
      <PhotoCard
        uri={props.photoUri}
        label={props.wellId}
        height={200}
        onRetake={props.onRetake}
      />
      <View style={styles.notice}>
        <AppIcon name="info" color={Colors.textSecondary} size={18} />
        <Text style={styles.noticeText}>{props.notice}</Text>
      </View>
      <HazardForm value={props.draft} onChange={props.onChangeDraft} />
    </PageBody>
  );
}

const styles = StyleSheet.create({
  buttons: {
    flexDirection: 'row',
    gap: 10,
  },
  analyze: {
    flex: 2,
  },
  save: {
    flex: 3,
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 10,
    backgroundColor: Colors.fill,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
});
