import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { formatDateTime } from '@/components/format-time';
import { LevelTag } from '@/components/LevelTag';
import { PhotoCard } from '@/components/PhotoCard';
import { Colors } from '@/constants/theme';
import { getPhotoUri } from '@/services/image';
import { useRecords } from '@/store/records';

export default function RecordScreen() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>(); // 文件名里的 [id] 就是这个参数
  const record = useRecords((state) => state.records.find((item) => item.id === id));
  const markFixed = useRecords((state) => state.markFixed);

  if (!record) {
    return <Text style={styles.missing}>这条记录不存在，可能已经被删除</Text>;
  }

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        {record.photoUri === '' ? (
          <View style={styles.photo}>
            <Text style={styles.label}>开发用示例，没有照片</Text>
          </View>
        ) : (
          <PhotoCard uri={getPhotoUri(record.photoUri)} label={record.wellId} />
        )}

        <Text style={styles.category}>{record.category}</Text>
        <View style={styles.tags}>
          <LevelTag level={record.level} />
          <Text style={styles.status}>{record.status}</Text>
        </View>

        <View style={[styles.card, styles.facts]}>
          <Fact label="井号" value={record.wellId} />
          <Fact label="上报时间" value={formatDateTime(record.createdAt)} />
          {record.fixedAt !== null && (
            <Fact label="整改时间" value={formatDateTime(record.fixedAt)} />
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>判断依据</Text>
          <Text style={styles.body}>{record.evidence}</Text>
          <View style={styles.divider} />
          <Text style={styles.label}>整改建议</Text>
          <Text style={styles.body}>{record.suggestion}</Text>
        </View>
      </ScrollView>

      {record.status === '待整改' && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          <AppButton title="标记已整改" icon="check" onPress={() => markFixed(record.id)} />
        </View>
      )}
    </View>
  );
}

// 一项基本信息：上面是名称，下面是内容
function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  missing: {
    marginTop: 80,
    textAlign: 'center',
    fontSize: 15,
    color: Colors.textSecondary,
  },
  content: {
    gap: 12,
    padding: 16,
  },
  photo: {
    height: 200,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.fill,
  },
  category: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.text,
  },
  tags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  status: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: Colors.text,
    borderRadius: 6,
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
  },
  card: {
    gap: 6,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    backgroundColor: Colors.card,
  },
  facts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 12,
  },
  fact: {
    width: '50%',
    gap: 2,
  },
  factValue: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  label: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.text,
  },
  divider: {
    height: 1,
    marginVertical: 8,
    backgroundColor: Colors.border,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});
