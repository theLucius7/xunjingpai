import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';

import { Colors } from '@/constants/theme';
import { loadRecords } from '@/store/records';

// 先留住启动画面，等有数据的页面画出来再收起
SplashScreen.preventAutoHideAsync();

// 本地记录读不出来时，告诉使用者发生了什么。backedUp 是内容坏了，failed 是连原文都没拿到
const LOAD_PROBLEMS = {
  backedUp: '手机里存的内容坏了，已经另外留了一份，不会被覆盖。现在从空的开始，可以正常使用。',
  failed: '请关掉应用重新打开。先不要新建记录，否则会覆盖原来的记录。',
};

// 根布局：三个 Tab 是一个整体，其余六页在它上面打开，所以在这六页看不到底部 Tab
export default function RootLayout() {
  const [loaded, setLoaded] = useState(false); // 本地记录读完了没有

  useEffect(() => {
    loadRecords().then((result) => {
      if (result !== 'ok') Alert.alert('记录没有读出来', LOAD_PROBLEMS[result], [{ text: '知道了' }]);
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) SplashScreen.hide();
  }, [loaded]);

  if (!loaded) return null; // 没读完先不画页面，否则会先闪一下“0 / 5”，再变成真实的进度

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
        <Stack.Screen name="settings" options={{ title: '设置' }} />
      </Stack>
    </>
  );
}
