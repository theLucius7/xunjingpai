import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { LEVELS, type Category, type Level } from '@/constants/hazards';
import { WELLS } from '@/constants/wells';
import { DEV_SAMPLES } from '@/store/samples';

// 一条巡检记录
export type InspectionRecord = {
  id: string;
  wellId: string; // 井号或站点
  photoUri: string; // 照片在应用目录里的文件名
  category: Category;
  level: Level;
  evidence: string; // 判断依据
  suggestion: string; // 整改建议
  aiAssisted: boolean; // 初稿是不是 AI 给的，手动填写的为 false
  status: '待整改' | '已整改';
  createdAt: number; // 创建时间，毫秒时间戳
  fixedAt: number | null; // 整改时间，未整改时为空
};

// 新建时由页面填写的部分。编号、状态和时间由 store 统一生成
export type NewRecord = Omit<InspectionRecord, 'id' | 'status' | 'createdAt' | 'fixedAt'>;

type RecordsState = {
  records: InspectionRecord[];
  ready: boolean; // 本地数据是否已经读完
  addRecord: (input: NewRecord) => void;
  markFixed: (id: string) => void;
  removeRecord: (id: string) => void;
};

// 唯一数据源：列表、详情、统计都从这里取，改一处，三个页面一起变
export const useRecords = create<RecordsState>()(
  persist(
    (set) => ({
      records: DEV_SAMPLES,
      ready: false,

      // 新记录放在最前面，列表就是按时间倒序
      addRecord: (input) =>
        set((state) => {
          const now = Date.now();
          const record: InspectionRecord = {
            ...input,
            id: String(now),
            status: '待整改',
            createdAt: now,
            fixedAt: null,
          };
          return { records: [record, ...state.records] };
        }),

      markFixed: (id) =>
        set((state) => ({
          records: state.records.map((record) =>
            record.id === id ? { ...record, status: '已整改', fixedAt: Date.now() } : record
          ),
        })),

      removeRecord: (id) =>
        set((state) => ({ records: state.records.filter((record) => record.id !== id) })),
    }),
    {
      // persist 会在每次修改后自动存盘，下次打开时自动读回来
      name: 'records-dev',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ records: state.records }), // 只存记录，ready 不用存
      onRehydrateStorage: () => () => {
        // 读取结束就会执行，不管成功还是失败
        useRecords.setState({ ready: true });
      },
    }
  )
);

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
