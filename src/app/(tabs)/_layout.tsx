import { Tabs } from 'expo-router';

import { AppIcon } from '@/components/AppIcon';
import { Colors } from '@/constants/theme';

// 底部两个 Tab：记录、统计
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Colors.page },
        tabBarStyle: { backgroundColor: Colors.card, borderTopColor: Colors.border },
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
