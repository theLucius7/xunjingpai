import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { PageBody } from '@/components/PageBody';
import { PhotoCard } from '@/components/PhotoCard';
import { Colors } from '@/constants/theme';
import { TIMEOUT_SECONDS } from '@/services/ai';

type Props = {
  photoUri: string;
  wellId: string;
  onCancel: () => void;
};

// 新建巡检第二步：等 AI 分析。灰色条先占住位置，让人知道结果会有哪几项
export function AnalyzingStep({ photoUri, wellId, onCancel }: Props) {
  return (
    <PageBody footer={<AppButton title="取消" outline onPress={onCancel} />}>
      <PhotoCard uri={photoUri} label={wellId} />
      <View style={styles.card}>
        <View style={styles.header}>
          <ActivityIndicator size="large" color={Colors.text} />
          <View>
            <Text style={styles.title}>AI 正在分析照片</Text>
            <Text style={styles.label}>最长等 {TIMEOUT_SECONDS} 秒</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <Placeholder label="隐患类别" widths={['37%']} />
        <Placeholder label="风险等级" widths={['22%']} />
        <Placeholder label="判断依据" widths={['100%', '70%']} />
        <Placeholder label="整改建议" widths={['100%', '55%']} />
      </View>
    </PageBody>
  );
}

// 一项占位内容：名称下面有几根灰色条，widths 是每根的宽度
function Placeholder({ label, widths }: { label: string; widths: `${number}%`[] }) {
  return (
    <View style={styles.placeholder}>
      <Text style={styles.label}>{label}</Text>
      {widths.map((width) => (
        <View key={width} style={[styles.bar, { width }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  placeholder: {
    gap: 8,
  },
  bar: {
    height: 14,
    borderRadius: 7,
    backgroundColor: Colors.fill,
  },
});
