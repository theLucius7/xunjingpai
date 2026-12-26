import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

type Props = {
  title: string;
  message: string;
  children?: ReactNode; // 说明下面的按钮，可以不传
};

// 没有内容时显示的画面：抽油机插图、标题、说明
export function StateView({ title, message, children }: Props) {
  return (
    <View style={styles.box}>
      <View style={styles.circle}>
        <Image source={require('@/assets/images/empty.png')} style={styles.image} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {children && <View style={styles.actions}>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
  },
  circle: {
    width: 148,
    height: 148,
    borderRadius: 74,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    backgroundColor: Colors.fill,
  },
  image: {
    width: 120,
    height: 120,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  message: {
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  actions: {
    alignSelf: 'stretch', // 按钮撑满宽度
    gap: 10,
    marginTop: 12,
  },
});
