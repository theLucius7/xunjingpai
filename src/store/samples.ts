import type { InspectionRecord } from '@/store/records';

// 开发用示例数据，只为了在做拍照和 AI 之前能看到列表、详情和统计的样子。
// 不是真实巡检记录，阶段 5 会连同这个文件一起删掉。
const HOUR = 60 * 60 * 1000;

export const DEV_SAMPLES: InspectionRecord[] = [
  {
    id: 'dev-1',
    wellId: 'A12-3 井',
    photoUri: '',
    category: '井口渗漏',
    level: '高',
    evidence: '【开发用示例】井口盘根盒处有油渍，光杆带油，下方地面有新鲜油污。',
    suggestion: '停机泄压后调紧或更换盘根；清理地面油污，启机后复查是否仍有渗漏。',
    status: '待整改',
    createdAt: Date.now() - 1 * HOUR,
    fixedAt: null,
  },
  {
    id: 'dev-2',
    wellId: 'A12-7 井',
    photoUri: '',
    category: '防护设施缺失',
    level: '中',
    evidence: '【开发用示例】抽油机皮带轮外侧没有防护罩。',
    suggestion: '停机后补装防护罩并固定，装好前设置警戒。',
    status: '待整改',
    createdAt: Date.now() - 2 * HOUR,
    fixedAt: null,
  },
  {
    id: 'dev-3',
    wellId: 'A12-3 井',
    photoUri: '',
    category: '警示标识缺失',
    level: '中',
    evidence: '【开发用示例】井场入口没有看到安全警示牌。',
    suggestion: '在入口醒目位置补挂警示牌。',
    status: '待整改',
    createdAt: Date.now() - 24 * HOUR,
    fixedAt: null,
  },
  {
    id: 'dev-4',
    wellId: '2 号计量间',
    photoUri: '',
    category: '消防器材异常',
    level: '低',
    evidence: '【开发用示例】灭火器压力指针略低于绿色区域。',
    suggestion: '送检并补充压力，更换期间放置备用灭火器。',
    status: '已整改',
    createdAt: Date.now() - 25 * HOUR,
    fixedAt: Date.now() - 20 * HOUR,
  },
  {
    id: 'dev-5',
    wellId: 'A12-7 井',
    photoUri: '',
    category: '劳保穿戴不规范',
    level: '中',
    evidence: '【开发用示例】作业人员没有戴安全帽。',
    suggestion: '现场提醒并补戴安全帽，班前会重申劳保要求。',
    status: '已整改',
    createdAt: Date.now() - 50 * HOUR,
    fixedAt: Date.now() - 49 * HOUR,
  },
];
