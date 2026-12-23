// tools/test-ai.mjs
// 作用：在电脑上单独验证「一张照片 → 智谱视觉模型 → 一段 JSON」这条链路能不能走通。
// 这一步不涉及手机和 App，只是先确认接口本身可用。
//
// 用法（在项目根目录执行）：
//   node --env-file=.env.local tools/test-ai.mjs 照片路径.jpg

import { readFile, stat } from 'node:fs/promises';
// 地址、模型和提示词跟应用共用一份。和应用不同的是：这里不压缩照片，也不检查返回的字段
import { API_URL, BACKUP_MODEL, buildRequestBody, MAIN_MODEL } from '../src/services/request.mjs';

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

// 3. 发请求，60 秒没有结果就放弃。主模型繁忙（429）时换备用模型，和应用里的顺序一样
let response;
let bodyText;
for (const model of [MAIN_MODEL, BACKUP_MODEL]) {
  const startedAt = Date.now();
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(buildRequestBody(base64, model)),
      signal: AbortSignal.timeout(60_000),
    });
    bodyText = await response.text();
  } catch (error) {
    console.error(`请求没有成功发出，或者超时了：${error.name} ${error.message} ${error.cause?.code ?? ''}`);
    process.exit(1);
  }

  const seconds = ((Date.now() - startedAt) / 1000).toFixed(1);
  console.log(`${model}：HTTP 状态 ${response.status}，耗时 ${seconds} 秒`);
  if (response.status !== 429) break;
}

if (!response.ok) {
  console.error(`接口返回了错误，原文如下：\n${bodyText}`);
  process.exit(1);
}

// 4. 取出模型的回答
const data = JSON.parse(bodyText);
const content = data.choices?.[0]?.message?.content ?? '';
console.log(`\n模型的原始回答：\n${content}`);

// 5. 模型有时会在 JSON 前后多写几个字，或者用代码块把 JSON 包起来，偶尔还会给出两份 JSON。
//    所以只截取最后一个 { 到最后一个 } 之间的部分再解析，和应用里一样。
const jsonText = content.slice(content.lastIndexOf('{'), content.lastIndexOf('}') + 1);
try {
  const result = JSON.parse(jsonText);
  console.log('\n解析成功：');
  console.log(result);
} catch {
  console.error('\n回答不是合法的 JSON，原文见上面。先重跑一次；如果总是这样，就要改 src/services/request.mjs 里的提示词。');
  process.exit(1);
}
