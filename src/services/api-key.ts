import * as SecureStore from 'expo-secure-store';

// 智谱的 API Key，由使用者在“设置”里自己粘贴。
// 加密存在系统里（iOS 的钥匙串，安卓的 Keystore），不和巡检记录放在一起，也不会写进安装包
const NAME = 'zhipu-api-key';

// 没有填过，或者读不出来，都返回 null
export async function getApiKey() {
  try {
    return await SecureStore.getItemAsync(NAME);
  } catch {
    return null;
  }
}

export function saveApiKey(key: string) {
  return SecureStore.setItemAsync(NAME, key);
}

export function deleteApiKey() {
  return SecureStore.deleteItemAsync(NAME);
}
