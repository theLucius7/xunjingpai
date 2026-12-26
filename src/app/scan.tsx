import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/AppButton';
import { StateView } from '@/components/StateView';
import { Colors } from '@/constants/theme';
import { SITES } from '@/constants/wells';

// 扫码巡检：扫现场的二维码，说明人到了井口，再进入逐项检查。
// 不给相机权限也能巡检，只是要自己从列表里选，记录会写明是“手动选择”
export default function ScanScreen() {
  const insets = useSafeAreaInsets();
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const [message, setMessage] = useState('对准井口或站点的二维码');
  const handled = useRef(false); // 是不是已经认出来了

  // 从来没问过，才自动弹出权限申请。拒绝过就不再自动弹，由人自己点按钮
  useEffect(() => {
    if (permission?.status === 'undetermined') requestPermission();
  }, [permission?.status]);

  // 去系统设置里打开权限再回来时，重新查一次
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') getPermission();
    });
    return () => subscription.remove();
  }, []);

  async function askAgain() {
    const canAsk = permission?.canAskAgain; // 申请之前先记下：在弹窗里再拒绝一次，它就会变成 false
    const result = await requestPermission();
    if (!result.granted && !canAsk) Linking.openSettings(); // 系统没有再弹窗，只能去设置里开
  }

  function handleScan(data: string) {
    if (handled.current) return; // 二维码一直在画面里，每秒会回调很多次，只处理第一次
    const site = SITES.find((item) => item.code === data);
    if (!site) {
      setMessage('这不是巡检点的二维码');
      return;
    }
    handled.current = true;
    // 用 replace 换掉扫码页：相机随之关闭，从检查页返回时直接回到今日巡检
    router.replace(`/check/${site.code}?scanned=1`);
  }

  if (!permission || permission.status === 'undetermined') return null; // 正在查，或者正在弹窗

  if (!permission.granted) {
    return (
      <StateView title="没有相机权限" message="扫码要用相机。不想打开也能巡检，自己选井号就行。">
        <AppButton title="打开相机权限" onPress={askAgain} />
        <AppButton title="手动选择井号" outline onPress={() => router.back()} />
      </StateView>
    );
  }

  return (
    <View style={styles.page}>
      <CameraView
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={({ data }) => handleScan(data)}
      />
      <View style={styles.center}>
        <View style={styles.frame} />
        <Text style={styles.message}>{message}</Text>
      </View>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
        <AppButton title="扫不了，手动选择" outline onPress={() => router.back()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: Colors.text, // 相机打开之前先是深色，不会闪一下白屏
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  frame: {
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: Colors.card,
    borderRadius: 20,
  },
  message: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    overflow: 'hidden', // 背景超出圆角的部分裁掉
    fontSize: 15,
    color: Colors.card,
    backgroundColor: Colors.text,
  },
  footer: {
    paddingHorizontal: 16,
  },
});
