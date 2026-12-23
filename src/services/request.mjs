// 发给智谱接口的内容：地址、模型、提示词、请求体。
// 应用（ai.ts）和电脑上的测试脚本（tools/test-ai.mjs）共用这一份，改提示词只改这一处。
// 用 .mjs 而不是 .ts，是因为测试脚本由 Node 直接运行。

export const API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';

// 两个都是智谱的免费识图模型，人多时会返回 429（访问量过大）。
// 先用主模型，它繁忙时换备用模型
export const MAIN_MODEL = 'glm-4.6v-flash';
export const BACKUP_MODEL = 'glm-4.1v-thinking-flash'; // 型号较早，会先思考再回答

// 规定模型的角色、可选的隐患类别，以及必须返回的 JSON 字段。
// 类别和等级要与 src/constants/hazards.ts 一致，否则应用会判定返回内容不合格。
// 倒数第二行是对照测试后加的：少了它，备用模型常把有问题的近景照片说成“不是油田场景，没有隐患”。
const PROMPT = `你是油田安全巡检助手。请根据照片判断是否存在安全隐患。
只输出一个 JSON 对象，不要输出任何其他文字。字段如下：
- hasHazard：true 或 false
- category：只能从这些类别里选一个：井口渗漏、防护设施缺失、压力表异常、消防器材异常、劳保穿戴不规范、警示标识缺失、电气线路隐患、其他
- level：只能是 "低"、"中"、"高" 之一
- evidence：判断依据，说明你在照片里看到了什么，不超过 60 个字
- suggestion：整改建议，不超过 60 个字
照片常常是局部近景，看不出是不是油田也要照常判断。转动设备没有护栏或护罩、电线裸露、明显渗漏或锈蚀，都算隐患。
如果拍的不是设备、设施或人员作业，或者看不清，hasHazard 填 false，并在 evidence 里说明原因。`;

/**
 * 拼出请求体。照片以 Base64 字符串的形式放在提示词前面。
 * @param {string} base64
 * @param {string} model
 */
export function buildRequestBody(base64, model) {
  return {
    model,
    thinking: { type: 'disabled' }, // 关掉深度思考，回答更快。只对主模型有用，备用模型关不掉
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image_url', image_url: { url: base64 } },
          { type: 'text', text: PROMPT },
        ],
      },
    ],
  };
}
