import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { CheckForm } from '@/components/CheckForm';
import { CheckResult } from '@/components/CheckResult';
import { StateView } from '@/components/StateView';
import type { Category } from '@/constants/hazards';
import { SITES } from '@/constants/wells';
import { getFollowUps, getTodayTasks, useRecords } from '@/store/records';
import { useToday } from '@/utils/use-today';

// 逐项检查：每一项选“正常”或“异常” → 提交 → 看结果，异常的几项接着拍照上报。
// 今天已经查过的，打开直接看到结果
export default function CheckScreen() {
  // code 来自文件名里的 [code]；scanned 只有从扫码页进来时才有
  const { code, scanned } = useLocalSearchParams<{ code: string; scanned?: string }>();
  const today = useToday();
  const { checks, records, queue, addCheck } = useRecords();
  const [again, setAgain] = useState(false); // 今天查过了，又要重新查一遍

  const site = SITES.find((item) => item.code === code);
  if (!site) {
    return <StateView title="没有找到这个井号" message="请返回今日巡检，重新选一个。" />;
  }

  const wellId = site.name;
  const task = getTodayTasks(checks, today).find((item) => item.site.code === code);
  const check = task?.done ? task.last : undefined; // 今天的检查结果，还没查就没有

  function submit(abnormal: Category[]) {
    addCheck({ wellId, scanned: scanned === '1', abnormal });
    setAgain(false);
  }

  return (
    <>
      <Stack.Screen options={{ title: wellId }} />
      {check && !again ? (
        <CheckResult
          check={check}
          followUps={getFollowUps(check, records, queue)}
          onReport={(item) =>
            router.navigate({ pathname: '/new', params: { wellId, checkId: check.id, item } })
          }
          onOpenRecord={(id) => router.navigate(`/record/${id}`)}
          onOpenQueue={() => router.navigate('/queue')}
          onCheckAgain={() => setAgain(true)}
        />
      ) : (
        <CheckForm onSubmit={submit} />
      )}
    </>
  );
}
