// tools/test-ai.mjs
// 作用：在电脑上单独验证「一张照片 → 智谱视觉模型 → 一段 JSON」这条链路能不能走通。
// 这一步不涉及手机和 App，只是先确认接口本身可用。
//
// 用法（在项目根目录执行）：
//   node --env-file=.env.local tools/test-ai.mjs 照片路径.jpg

import { readFile, stat } from 'node:fs/promises';

const API_URL = 'https://open.bigmodel.cn/api/paas/v4/chat/completions';
const MODEL = 'glm-4.6v-flash';

// 提示词：规定模型的角色、可选的隐患类别，以及必须返回的 JSON 字段。
// 以后 App 里用的也是这段，改提示词只改这一处。
const PROMPT = `你是油田安全巡检助手。请根据照片判断是否存在安全隐患。
只输出一个 JSON 对象，不要输出任何其他文字。字段如下：
- hasHazard：true 或 false
- category：只能从这些类别里选一个：井口渗漏、防护设施缺失、压力表异常、消防器材异常、劳保穿戴不规范、警示标识缺失、电气线路隐患、其他
- level：只能是 "低"、"中"、"高" 之一
- evidence：判断依据，说明你在照片里看到了什么，不超过 60 个字
- suggestion：整改建议，不超过 60 个字
如果照片和油田现场无关，或者看不清，hasHazard 填 false，并在 evidence 里说明原因。`;

// 1. 读取 API Key 和照片路径
const apiKey = process.env.EXPO_PUBLIC_ZHIPU_API_KEY;
const imagePath = process.argv[2];

if (!apiKey) {
  console.error('没有读到 EXPO_PUBLIC_ZHIPU_API_KEY。请检查 .env.local，以及命令里有没有带 --env-file=.env.local');
  process.exit(1);
}
if (!imagePath) {
  console.error('缺少照片路径。用法：node --env-file=.env.local tools/test-ai.mjs 照片路径.jpg');
  process.exit(1);
}

// 2. 把照片读成 Base64（接口要求图片以 Base64 字符串或 URL 传入）
const { size } = await stat(imagePath);
console.log(`照片大小：${Math.round(size / 1024)} KB`);
if (size > 2 * 1024 * 1024) {
  console.warn('照片超过 2 MB，请求可能很慢或被拒绝，建议先换一张小一点的。');
}
const base64 = (await readFile(imagePath)).toString('base64');

// 3. 发请求，60 秒没有结果就放弃
const startedAt = Date.now();
let response;
try {
  response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: base64 } },
            { type: 'text', text: PROMPT },
          ],
        },
      ],
    }),
    signal: AbortSignal.timeout(60_000),
  });
} catch (error) {
  console.error(`请求没有成功发出，或者超时了：${error.name} ${error.message} ${error.cause?.code ?? ''}`);
  process.exit(1);
}

const seconds = ((Date.now() - startedAt) / 1000).toFixed(1);
const bodyText = await response.text();
console.log(`HTTP 状态：${response.status}，耗时：${seconds} 秒`);

if (!response.ok) {
  console.error(`接口返回了错误，原文如下：\n${bodyText}`);
  process.exit(1);
}

// 4. 取出模型的回答
const data = JSON.parse(bodyText);
const content = data.choices?.[0]?.message?.content ?? '';
console.log(`\n模型的原始回答：\n${content}`);

// 5. 模型有时会在 JSON 前后多写几个字，或者用代码块把 JSON 包起来。
//    所以只截取第一个 { 到最后一个 } 之间的部分再解析。
const jsonText = content.slice(content.indexOf('{'), content.lastIndexOf('}') + 1);
try {
  const result = JSON.parse(jsonText);
  console.log('\n解析成功：');
  console.log(result);
} catch {
  console.error('\n回答不是合法的 JSON。把上面的原始回答发给我。');
  process.exit(1);
}
