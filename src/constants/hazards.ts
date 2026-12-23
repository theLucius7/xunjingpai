import type { IconName } from '@/components/AppIcon';

// 隐患类别是固定列表，AI 和人工都只能从里面选。
// 改这里时，提示词里的类别也要一起改（src/services/request.mjs）
export const CATEGORIES = [
  '井口渗漏',
  '防护设施缺失',
  '压力表异常',
  '消防器材异常',
  '劳保穿戴不规范',
  '警示标识缺失',
  '电气线路隐患',
  '其他',
] as const;

// 从上面的列表推出类型：写错一个字，类型检查就会报错
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_ICONS: Record<Category, IconName> = {
  井口渗漏: 'leak',
  防护设施缺失: 'guard',
  压力表异常: 'gauge',
  消防器材异常: 'fire',
  劳保穿戴不规范: 'worker',
  警示标识缺失: 'warning',
  电气线路隐患: 'electric',
  其他: 'other',
};

export const LEVELS = ['低', '中', '高'] as const;

export type Level = (typeof LEVELS)[number];

// 每个等级的颜色：标签底色、标签文字、统计条
export const LEVEL_COLORS: Record<Level, { background: string; text: string; bar: string }> = {
  低: { background: '#E4E7EC', text: '#344054', bar: '#667085' },
  中: { background: '#FEF0C7', text: '#93370D', bar: '#DC6803' },
  高: { background: '#B42318', text: '#FFFFFF', bar: '#B42318' },
};
