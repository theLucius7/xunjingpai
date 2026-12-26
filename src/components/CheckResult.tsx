import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { AppIcon } from '@/components/AppIcon';
import { PageBody } from '@/components/PageBody';
import { CHECK_ITEMS } from '@/constants/check-items';
import { CATEGORY_ICONS, type Category } from '@/constants/hazards';
import { cardStyle, Colors } from '@/constants/theme';
import type { Check, getFollowUps } from '@/store/records';
import { formatRelative } from '@/utils/format-time';

type Props = {
  check: Check;
  followUps: ReturnType<typeof getFollowUps>; // 每一项异常，以及它后来怎么样了
  onReport: (item: Category) => void;
  onOpenRecord: (id: string) => void;
  onOpenQueue: () => void;
  onCheckAgain: () => void;
};

// 逐项检查的结果。异常的几项各有一个按钮，没上报的去拍照，上报过的可以点进去看
export function CheckResult(props: Props) {
  const { check, followUps } = props;
  const allNormal = followUps.length === 0;

  return (
    <PageBody footer={<AppButton title="重新检查" outline onPress={props.onCheckAgain} />}>
      <View style={styles.summary}>
        <View style={styles.iconCircle}>
          <AppIcon name={allNormal ? 'check' : 'warning'} color={Colors.card} size={26} />
        </View>
        <View style={styles.summaryText}>
          <Text style={styles.title}>
            {allNormal ? '全部正常' : `${followUps.length} 项异常`}
          </Text>
          <Text style={styles.meta}>
            {formatRelative(check.createdAt)} · {check.scanned ? '扫码到位' : '手动选择'} · 共{' '}
            {CHECK_ITEMS.length} 项
          </Text>
        </View>
      </View>

      {followUps.map(({ item, record, reportedBefore, queued }) => (
        <View key={item} style={styles.card}>
          <View style={styles.row}>
            <AppIcon name={CATEGORY_ICONS[item]} color={Colors.textSecondary} />
            <Text style={styles.item}>
              {CHECK_ITEMS.find(({ category }) => category === item)?.title}
            </Text>
            <Text style={styles.meta}>
              {reportedBefore && '之前报过，'}
              {record ? record.status : queued ? '照片待分析' : '还没有上报'}
            </Text>
          </View>
          {record ? (
            <AppButton title="查看隐患记录" outline onPress={() => props.onOpenRecord(record.id)} />
          ) : queued ? (
            <AppButton title="去待分析" outline onPress={props.onOpenQueue} />
          ) : (
            <AppButton title="拍照上报" icon="camera" onPress={() => props.onReport(item)} />
          )}
        </View>
      ))}
    </PageBody>
  );
}

const styles = StyleSheet.create({
  summary: {
    ...cardStyle,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.text,
  },
  summaryText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  meta: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  card: {
    ...cardStyle,
    gap: 12,
    padding: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  item: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
});
