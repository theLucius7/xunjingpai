import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { Colors } from '@/constants/theme';

// 根布局：两个 Tab 是一个整体，新建和详情在它上面打开，所以这两页看不到底部 Tab
export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.page },
          headerTintColor: Colors.text,
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal', // 返回键只显示箭头
          contentStyle: { backgroundColor: Colors.page },
        }}>
        <Stack.Screen name="(tabs)" options={{ title: '巡检记录', headerShown: false }} />
        <Stack.Screen name="new" options={{ title: '新建巡检' }} />
        <Stack.Screen name="record/[id]" options={{ title: '记录详情' }} />
      </Stack>
    </>
  );
}
