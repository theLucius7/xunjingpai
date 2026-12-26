// 要巡检的井和站点。都是虚构的，不对应任何真实油井。
// code 是现场二维码里的内容，也用在页面地址里，所以只用字母、数字和短横线
export const SITES = [
  { code: 'A12-3', name: 'A12-3 井' },
  { code: 'A12-7', name: 'A12-7 井' },
  { code: 'B07-2', name: 'B07-2 井' },
  { code: 'JL-2', name: '2 号计量间' },
  { code: 'ZY-1', name: '1 号转油站' },
];

export type Site = (typeof SITES)[number];

// 只要名称的地方用它：选井号、按井号统计。记录里存的也是名称
export const WELLS = SITES.map((site) => site.name);
