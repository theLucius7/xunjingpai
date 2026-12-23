import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { ConfirmSheet } from '@/components/ConfirmSheet';
import { formatDateTime } from '@/components/format-time';
import { LevelTag } from '@/components/LevelTag';
import { PageBody } from '@/components/PageBody';
import { PhotoCard } from '@/components/PhotoCard';
import { StateView } from '@/components/StateView';
import { Colors } from '@/constants/theme';
import { deletePhoto, getPhotoUri } from '@/services/image';
import { useRecords } from '@/store/records';

export default function RecordScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); // 文件名里的 [id] 就是这个参数
  const record = useRecords((state) => state.records.find((item) => item.id === id));
  const markFixed = useRecords((state) => state.markFixed);
  const removeRecord = useRecords((state) => state.removeRecord);

  const [asking, setAsking] = useState<'none' | 'fix' | 'delete'>('none'); // 正在弹出哪个确认框
  const [deleted, setDeleted] = useState(false);

  if (!record) {
    // 刚删除时页面正在退回列表，留空即可；否则说明这条记录早就不在了
    return deleted ? null : (
      <StateView title="没有找到这条记录" message="它可能已经被删除了。" />
    );
  }

  const photoName = record.photoUri; // 照片在应用目录里的文件名

  function closeSheet() {
    setAsking('none');
  }

  function confirmFixed() {
    markFixed(id);
    closeSheet();
  }

  function confirmDelete() {
    setDeleted(true);
    deletePhoto(photoName);
    removeRecord(id);
    router.dismissTo('/'); // 回到记录列表。用 back 的话，直接从链接打开这一页时会无处可退
  }

  return (
    <PageBody
      footer={
        record.status === '待整改' && (
          <AppButton title="标记已整改" icon="check" onPress={() => setAsking('fix')} />
        )
      }>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              onPress={() => setAsking('delete')}
              style={styles.deleteButton}>
              <Text style={styles.delete}>删除</Text>
            </Pressable>
          ),
        }}
      />

      <PhotoCard uri={getPhotoUri(photoName)} label={record.wellId} />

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

      <Text style={styles.source}>
        {record.aiAssisted ? 'AI 辅助判断 · 已人工核对' : '人工填写'}
      </Text>

      <ConfirmSheet
        visible={asking === 'fix'}
        title="标记为已整改？"
        message="确认后，这条记录会移入“已整改”，并记下整改时间。"
        confirmText="确认已整改"
        record={record}
        onConfirm={confirmFixed}
        onCancel={closeSheet}
      />
      <ConfirmSheet
        visible={asking === 'delete'}
        title="删除这条记录？"
        message="记录和照片会一起删除，不能恢复。"
        confirmText="确认删除"
        danger
        record={record}
        onConfirm={confirmDelete}
        onCancel={closeSheet}
      />
    </PageBody>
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
  deleteButton: {
    paddingVertical: 10, // 文字很小，用内边距把能点到的范围撑大
    paddingHorizontal: 8,
  },
  delete: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.danger,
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
    columnGap: 0, // 每项占一半宽度，中间再留空就会换行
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
  source: {
    textAlign: 'center',
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
