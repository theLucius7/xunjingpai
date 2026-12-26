import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

// 今天是哪一天。应用从后台回到前台时重新取一次：
// 手机里的应用常常放在后台过夜，不重新取的话，第二天看到的还是昨天的进度
export function useToday() {
  const [today, setToday] = useState(() => new Date().toDateString());

  useEffect(() => {
    const subscription = AppState.addEventListener('change', () => {
      setToday(new Date().toDateString());
    });
    return () => subscription.remove();
  }, []);

  return today;
}
