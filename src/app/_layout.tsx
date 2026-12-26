import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Alert } from 'react-native';

import { Colors } from '@/constants/theme';
import { useRecords } from '@/store/records';

// 先留住启动画面，等本地记录读完再收起，免得列表先空一下再出现数据
SplashScreen.preventAutoHideAsync();

// 读出手机里存的记录，然后收起启动画面
async function loadRecords() {
  await useRecords.persist.rehydrate();
  SplashScreen.hideAsync();

  if (!useRecords.persist.hasHydrated()) {
    Alert.alert('记录没有读出来', '请关掉应用重新打开。先不要新建记录，否则会覆盖原来的记录。', [
      { text: '知道了' },
    ]);
  }
}

// 根布局：三个 Tab 是一个整体，其余五页在它上面打开，所以在这五页看不到底部 Tab
export default function RootLayout() {
  useEffect(() => {
    loadRecords();
  }, []);

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.page },
          headerTintColor: Colors.text,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal', // 返回键只显示箭头
          contentStyle: { backgroundColor: Colors.page },
        }}>
        <Stack.Screen name="(tabs)" options={{ title: '巡井拍', headerShown: false }} />
        <Stack.Screen name="scan" options={{ title: '扫码巡检' }} />
        <Stack.Screen name="check/[code]" options={{ title: '逐项检查' }} />
        <Stack.Screen name="new" options={{ title: '上报隐患' }} />
        <Stack.Screen name="queue" options={{ title: '待分析' }} />
        <Stack.Screen name="record/[id]" options={{ title: '隐患详情' }} />
      </Stack>
    </>
  );
}
