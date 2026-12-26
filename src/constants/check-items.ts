import type { Category } from '@/constants/hazards';

// 逐项检查要看的内容。每一项对应一个隐患类别，查出异常就按这个类别上报
export const CHECK_ITEMS: { category: Category; title: string; standard: string }[] = [
  { category: '劳保穿戴不规范', title: '劳保穿戴', standard: '安全帽、工服、工鞋穿戴齐全' },
  { category: '井口渗漏', title: '井口和管线', standard: '没有漏油漏气，地面没有油污' },
  { category: '防护设施缺失', title: '护栏和护罩', standard: '护栏完整，转动部位有护罩' },
  { category: '压力表异常', title: '压力表', standard: '表盘清楚，读数在正常范围' },
  { category: '消防器材异常', title: '灭火器', standard: '在原位，指针在绿区，没过期' },
  { category: '警示标识缺失', title: '警示标识', standard: '标牌齐全，字迹看得清' },
  { category: '电气线路隐患', title: '电气线路', standard: '没有裸露，配电箱门关好' },
];
