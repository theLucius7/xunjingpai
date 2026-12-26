import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppIcon } from '@/components/AppIcon';
import { Colors } from '@/constants/theme';
import { useRecords } from '@/store/records';

// 底部三个 Tab：任务、隐患、统计
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const waiting = useRecords((state) => state.queue.length); // 有几张照片等着分析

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
        tabBarAllowFontScaling: false, // 高度是固定的，文字跟着系统字号变大就会被切掉
        tabBarActiveTintColor: Colors.text,
        tabBarInactiveTintColor: Colors.textSecondary,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: '任务',
          tabBarIcon: ({ color, size }) => <AppIcon name="task" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="hazards"
        options={{
          title: '隐患',
          tabBarBadge: waiting > 0 ? waiting : undefined, // 联网后别忘了还有照片没分析
          tabBarBadgeStyle: { color: Colors.card, backgroundColor: Colors.text },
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
