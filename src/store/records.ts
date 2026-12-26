import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { LEVELS, type Category, type Level } from '@/constants/hazards';
import { SITES, WELLS } from '@/constants/wells';

// 隐患是在哪一次逐项检查的哪一项上发现的
export type CheckRef = {
  checkId: string;
  item: Category;
};

// 一条隐患记录
export type InspectionRecord = {
  id: string;
  wellId: string; // 井号或站点
  photoUri: string; // 照片在应用目录里的文件名
  category: Category;
  level: Level;
  evidence: string; // 判断依据
  suggestion: string; // 整改建议
  aiAssisted: boolean; // 初稿是不是 AI 给的，手动填写的为 false
  from?: CheckRef; // 逐项检查时发现的才有，随手拍的没有
  status: '待整改' | '已整改';
  createdAt: number; // 创建时间，毫秒时间戳
  fixedAt: number | null; // 整改时间，未整改时为空
};

// 新建时由页面填写的部分。编号、状态和时间由 store 统一生成
export type NewRecord = Omit<InspectionRecord, 'id' | 'status' | 'createdAt' | 'fixedAt'>;

// 对一口井或一个站点做完的一次逐项检查
export type Check = {
  id: string;
  wellId: string;
  scanned: boolean; // 扫了现场的二维码为 true，手动选的为 false
  abnormal: Category[]; // 异常的几项，空数组就是全部正常
  createdAt: number;
};

// 当时分析不了、先存下来的照片，等联网后继续分析
export type QueuedPhoto = {
  id: string;
  wellId: string;
  photoUri: string; // 照片在应用目录里的文件名
  from?: CheckRef;
  createdAt: number;
};

const STORAGE_NAME = 'records'; // 存在手机上的名字

type RecordsState = {
  records: InspectionRecord[]; // 隐患记录
  checks: Check[]; // 逐项检查
  queue: QueuedPhoto[]; // 待分析的照片
  addRecord: (input: NewRecord, queuedId?: string) => void;
  markFixed: (id: string) => void;
  removeRecord: (id: string) => void;
  addCheck: (input: Omit<Check, 'id' | 'createdAt'>) => void;
  enqueue: (input: Omit<QueuedPhoto, 'id' | 'createdAt'>) => void;
  dequeue: (id: string) => void;
};

// 唯一数据源：所有页面都从这里取，改一处，用到它的页面一起变
export const useRecords = create<RecordsState>()(
  persist(
    (set) => ({
      records: [],
      checks: [],
      queue: [],

      // 新记录放在最前面，列表就是按时间倒序。
      // 由待分析的照片转来的，传入 queuedId，同时移出队列。
      // 两件事放在同一次修改里，中途退出也不会存成两份，或者两边都没有
      addRecord: (input, queuedId) =>
        set((state) => {
          const now = Date.now();
          const record: InspectionRecord = {
            ...input,
            id: String(now),
            status: '待整改',
            createdAt: now,
            fixedAt: null,
          };
          return {
            records: [record, ...state.records],
            queue: state.queue.filter((item) => item.id !== queuedId),
          };
        }),

      markFixed: (id) =>
        set((state) => ({
          records: state.records.map((record) =>
            record.id === id ? { ...record, status: '已整改', fixedAt: Date.now() } : record
          ),
        })),

      removeRecord: (id) =>
        set((state) => ({ records: state.records.filter((record) => record.id !== id) })),

      addCheck: (input) =>
        set((state) => {
          const now = Date.now();
          return { checks: [{ ...input, id: String(now), createdAt: now }, ...state.checks] };
        }),

      enqueue: (input) =>
        set((state) => {
          const now = Date.now();
          return { queue: [{ ...input, id: String(now), createdAt: now }, ...state.queue] };
        }),

      dequeue: (id) => set((state) => ({ queue: state.queue.filter((item) => item.id !== id) })),
    }),
    {
      // persist 会在每次修改后自动存盘
      name: STORAGE_NAME,
      storage: createJSONStorage(() => AsyncStorage),
      skipHydration: true, // 不自动读取，由根布局来读，读完才画页面
    }
  )
);

// 启动时读出手机里存的记录，返回读得怎么样。
// 内容坏了读不出来时，把原文换个名字留着，这样之后新建的记录不会盖掉它
export async function loadRecords(): Promise<'ok' | 'backedUp' | 'failed'> {
  await useRecords.persist.rehydrate();
  if (useRecords.persist.hasHydrated()) return 'ok';

  try {
    const broken = await AsyncStorage.getItem(STORAGE_NAME);
    if (broken === null) return 'failed';
    // 先存好备份再删原来的，中途退出最多是两份都在，不会都没有
    await AsyncStorage.setItem(`${STORAGE_NAME}-backup-${Date.now()}`, broken);
    await AsyncStorage.removeItem(STORAGE_NAME);
    return 'backedUp';
  } catch {
    return 'failed'; // 连原文都拿不到，什么都不动
  }
}

// 统计数字由记录现算，不单独保存，这样不会出现两边对不上
export function getStats(records: InspectionRecord[]) {
  const total = records.length;
  const fixed = records.filter((record) => record.status === '已整改').length;

  return {
    total,
    fixed,
    pending: total - fixed,
    fixedRate: total === 0 ? 0 : Math.round((fixed / total) * 100),
    // 高风险排在最上面
    byLevel: [...LEVELS].reverse().map((level) => ({
      level,
      count: records.filter((record) => record.level === level).length,
    })),
    // 没有记录的井号不显示
    byWell: WELLS.map((wellId) => ({
      wellId,
      count: records.filter((record) => record.wellId === wellId).length,
    })).filter((item) => item.count > 0),
  };
}

// 今天要巡检的每一处：最近一次是什么时候查的，今天查过没有。
// 由检查记录现算，不另外存“今天做没做”，所以到了第二天自动变回未巡检
export function getTodayTasks(checks: Check[], today: string) {
  return SITES.map((site) => {
    const last = checks.find((check) => check.wellId === site.name); // 新的排在前面，找到的就是最近一次
    return { site, last, done: last !== undefined && dayOf(last.createdAt) === today };
  });
}

// 一次检查里，每一项异常后来怎么样了：已经有隐患记录，照片在待分析里，或者两个都没有（还没上报）。
// 同一处的同一项，以前报过、做这次检查时还没整改的，也算报过了，不用再报一遍
export function getFollowUps(check: Check, records: InspectionRecord[], queue: QueuedPhoto[]) {
  return check.abnormal.map((item) => {
    const isSame = ({ wellId, from }: { wellId: string; from?: CheckRef }) =>
      wellId === check.wellId && from?.item === item;
    const record = records.find(
      (one) => isSame(one) && (one.fixedAt === null || one.fixedAt > check.createdAt)
    );
    return {
      item,
      record,
      reportedBefore: record !== undefined && record.from?.checkId !== check.id, // 是以前的检查报的
      queued: queue.find(isSame),
    };
  });
}

// 最近 7 天，每天巡检了几处。同一处一天查了几次，只算一处
export function getWeek(checks: Check[]) {
  return [6, 5, 4, 3, 2, 1, 0].map((daysAgo) => {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const done = checks.filter((check) => dayOf(check.createdAt) === date.toDateString());
    return { date, count: new Set(done.map((check) => check.wellId)).size };
  });
}

// 时间戳是哪一天，用来判断两个时间是不是同一天
function dayOf(timestamp: number) {
  return new Date(timestamp).toDateString();
}
