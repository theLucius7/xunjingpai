import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { QueueCard } from '@/components/QueueCard';
import { StateView } from '@/components/StateView';
import { Colors } from '@/constants/theme';
import { deletePhoto, getPhotoUri } from '@/services/image';
import { useRecords, type QueuedPhoto } from '@/store/records';

// 待分析：断网时先存下来的照片。联网后一张一张继续分析，核对保存后才变成隐患记录
export default function QueueScreen() {
  const insets = useSafeAreaInsets();
  const queue = useRecords((state) => state.queue);
  const dequeue = useRecords((state) => state.dequeue);
  const [deleting, setDeleting] = useState<QueuedPhoto | null>(null); // 正在问要不要删的那一张

  function confirmDelete() {
    if (!deleting) return;
    deletePhoto(deleting.photoUri);
    dequeue(deleting.id);
    setDeleting(null);
  }

  if (queue.length === 0) {
    return (
      <StateView
        title="没有待分析的照片"
        message="拍照时没有网络，可以先把照片存到这里，联网后再交给 AI 分析。"
      />
    );
  }

  return (
    <>
      <FlatList
        data={queue}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <QueueCard
            item={item}
            uri={getPhotoUri(item.photoUri)}
            onContinue={() => router.navigate(`/new?queuedId=${item.id}`)}
            onDelete={() => setDeleting(item)}
          />
        )}
        ListHeaderComponent={
          <Text style={styles.note}>联网后点“继续分析”。核对并保存之后，才会变成隐患记录。</Text>
        }
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 16 }]}
      />
      <ConfirmSheet
        visible={deleting !== null}
        title="删除这张照片？"
        message="照片还没有分析，也没有生成隐患记录。删除后不能恢复。"
        confirmText="确认删除"
        danger
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 8,
    padding: 16,
  },
  note: {
    marginBottom: 4,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
});
