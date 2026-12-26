import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Alert, Keyboard, Linking, StyleSheet, Text, TextInput, View } from 'react-native';

import { AppButton } from '@/components/AppButton';
import { PageBody } from '@/components/PageBody';
import { cardStyle, Colors } from '@/constants/theme';
import { deleteApiKey, getApiKey, saveApiKey } from '@/services/api-key';

const KEY_PAGE = 'https://bigmodel.cn/usercenter/proj-mgmt/apikeys'; // 智谱网站上新建 Key 的页面

// 设置：说明照片会发给谁，填写识图接口要用的 API Key
export default function SettingsScreen() {
  const [hasKey, setHasKey] = useState(false); // 手机里有没有存着 Key。Key 本身不显示出来
  const [input, setInput] = useState('');

  const newKey = input.trim(); // 复制时常常带上空格或换行
  // Key 里只有英文字母、数字和符号。混进别的字，请求会发不出去，看起来却像断网，所以不让存
  const isBroken = /[^\x21-\x7e]/.test(newKey);

  useEffect(() => {
    getApiKey().then((key) => setHasKey(key !== null));
  }, []);

  async function save() {
    try {
      await saveApiKey(newKey);
      setHasKey(true);
      setInput('');
      Keyboard.dismiss();
    } catch {
      Alert.alert('没有存下来', '请再试一次。', [{ text: '知道了' }]);
    }
  }

  async function clear() {
    try {
      await deleteApiKey();
      setHasKey(false);
    } catch {
      Alert.alert('没有清除掉', '请再试一次。', [{ text: '知道了' }]);
    }
  }

  return (
    <PageBody
      footer={
        <>
          <AppButton title="保存" disabled={newKey === '' || isBroken} onPress={save} />
          {hasKey && <AppButton title="清除已保存的 Key" outline onPress={clear} />}
          <Text style={styles.version}>巡井拍 {Constants.expoConfig?.version}</Text>
        </>
      }>
      <View style={styles.card}>
        <Text style={styles.title}>照片和数据</Text>
        <Text style={styles.body}>
          拍照上报时，照片会发给智谱的识图接口，由 AI 判断有没有隐患。井号、检查结果和隐患记录都不会发出去，存在这台手机里，卸载应用就会一起删掉。
        </Text>
        <Text style={styles.body}>
          相机只用来扫码和拍照。从相册选择时，应用只拿到你选的那一张。
        </Text>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.title}>API Key</Text>
          <Text style={styles.status}>{hasKey ? '已经填好了' : '还没有填写'}</Text>
        </View>
        <Text style={styles.body}>
          识图接口要用你自己的 Key。在智谱网站登录后新建一个，复制回来，粘贴到下面。Key 加密存在手机里，存好之后不会再显示。
        </Text>
        <AppButton title="打开智谱网站" outline onPress={() => Linking.openURL(KEY_PAGE)} />
        <TextInput
          accessibilityLabel="API Key"
          placeholder={hasKey ? '粘贴新的，会换掉原来的' : '粘贴 API Key'}
          placeholderTextColor={Colors.outline}
          value={input}
          onChangeText={setInput}
          secureTextEntry // 显示成圆点，截图里不会露出来
          autoComplete="off" // 不让系统当成密码，提示保存到账号里
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.input}
        />
        {isBroken && (
          <Text style={styles.problem}>里面有空格、中文或看不见的字符，请重新复制一次。</Text>
        )}
      </View>
    </PageBody>
  );
}

const styles = StyleSheet.create({
  card: {
    ...cardStyle,
    gap: 12,
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  status: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  input: {
    minHeight: 52,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.outline,
    borderRadius: 12,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.card,
  },
  problem: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
  },
  version: {
    textAlign: 'center',
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
