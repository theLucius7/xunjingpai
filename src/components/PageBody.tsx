import { useHeaderHeight } from 'expo-router/react-navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  children: ReactNode; // 上面可以滚动的内容
  footer?: ReactNode; // 固定在底部的按钮
};

// 有标题栏的页面共用的主体：内容可以滚动，按钮固定在底部，键盘弹出时整体往上让
export function PageBody({ children, footer }: Props) {
  const insets = useSafeAreaInsets(); // 底部要让开 iPhone 的横条和安卓的导航键
  const headerHeight = useHeaderHeight();
  const scrollRef = useRef<ScrollViewInstance>(null);

  // 输入框都在内容最下面。等键盘弹出、页面让开之后滚到底，免得输入框被挡住
  useEffect(() => {
    const subscription = Keyboard.addListener('keyboardDidShow', () => {
      setTimeout(() => scrollRef.current?.scrollToEnd(), 100);
    });
    return () => subscription.remove();
  }, []);

  return (
    <KeyboardAvoidingView
      behavior="padding"
      // 标题栏不在这个区域里，计算时要加上；底部的留空在键盘弹出时用不着，要减掉
      keyboardVerticalOffset={headerHeight - insets.bottom}
      style={styles.page}>
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled" // 键盘开着时，点按钮和选项一次就生效
        contentContainerStyle={[styles.content, !footer && { paddingBottom: insets.bottom + 16 }]}>
        {children}
      </ScrollView>
      {footer && (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>{footer}</View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  content: {
    gap: 12,
    padding: 16,
  },
  footer: {
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});
