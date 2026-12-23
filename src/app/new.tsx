import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';

export default function NewScreen() {
  return (
    <View style={styles.center}>
      <Text style={styles.hint}>选井号和拍照在阶段 3 实现</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
