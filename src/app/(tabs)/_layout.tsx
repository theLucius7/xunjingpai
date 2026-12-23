import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/AppIcon';
import { Colors } from '@/constants/theme';

// 底部两个 Tab：记录、统计
export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Colors.page },
        // 默认高度放不下 12 号的中文，所以自己定高度，再加上底部横条占的空间
        tabBarStyle: {
          height: 56 + insets.bottom,
          backgroundColor: Colors.card,
          borderTopColor: Colors.border,
        },
        tabBarLabelStyle: { fontSize: 12 },
        tabBarActiveTintColor: Colors.text,
        tabBarInactiveTintColor: Colors.textSecondary,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: '记录',
          tabBarIcon: ({ color, size }) => <AppIcon name="list" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: '统计',
          tabBarIcon: ({ color, size }) => <AppIcon name="chart" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
