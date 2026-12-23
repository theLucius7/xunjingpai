import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { AppIcon } from '@/components/AppIcon';
import { ChipGroup } from '@/components/ChipGroup';
import { PhotoCard } from '@/components/PhotoCard';
import { Colors } from '@/constants/theme';
import { WELLS } from '@/constants/wells';
import { compressPhoto, type Photo } from '@/services/image';

// 只要照片，不要视频。先拿原图，压缩统一放在 compressPhoto 里做
const PICKER_OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };

export default function NewScreen() {
  const insets = useSafeAreaInsets();
  const [wellId, setWellId] = useState(WELLS[0]);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [busy, setBusy] = useState(false); // 正在打开相机或处理照片，这时不响应点击

  // 拿到照片并压缩。拍照和选图只有打开方式不同，后面的处理都一样
  async function getPhoto(open: () => Promise<ImagePicker.ImagePickerResult>) {
    setBusy(true);
    try {
      const result = await open();
      if (!result.canceled) {
        setPhoto(await compressPhoto(result.assets[0]));
      }
    } catch {
      Alert.alert('照片没有处理成功', '请重新拍一张，或者换一张照片。');
    } finally {
      setBusy(false);
    }
  }

  async function takePhoto() {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.granted) {
      await getPhoto(() => ImagePicker.launchCameraAsync(PICKER_OPTIONS));
    } else {
      Alert.alert('没有相机权限', '请在系统设置里允许使用相机，或者从相册选一张照片。', [
        { text: '知道了', style: 'cancel' },
        { text: '去设置', onPress: () => Linking.openSettings() },
      ]);
    }
  }

  // 系统的相册选择器只会交出用户选中的那一张，不需要申请相册权限
  function pickFromAlbum() {
    return getPhoto(() => ImagePicker.launchImageLibraryAsync(PICKER_OPTIONS));
  }

  if (photo) {
    return (
      <View style={styles.page}>
        <PhotoCard uri={photo.uri} label={wellId} onRetake={() => setPhoto(null)} />
        <Text style={styles.note}>照片已压缩，AI 分析在阶段 4 接入</Text>
      </View>
    );
  }

  return (
    <View style={[styles.page, { paddingBottom: insets.bottom + 12 }]}>
      <StepTitle number={1} text="选井号或站点" />
      <ChipGroup options={WELLS} value={wellId} onChange={setWellId} />

      <StepTitle number={2} text="拍下可疑部位" />
      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={takePhoto}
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
        onPress={pickFromAlbum}
      />
      <Text style={styles.note}>照片会先压缩，再交给 AI 分析</Text>
    </View>
  );
}

// 步骤标题：深色圆圈里的数字加一句说明
function StepTitle({ number, text }: { number: number; text: string }) {
  return (
    <View style={styles.step}>
      <Text style={styles.stepNumber}>{number}</Text>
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
