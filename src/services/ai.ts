import { CATEGORIES, LEVELS, type Category, type Level } from '@/constants/hazards';
import { API_URL, buildRequestBody } from '@/services/request.mjs';

// EXPO_PUBLIC_ 开头的变量会在打包时写进应用，所以这里能读到 .env.local 里的 Key
const API_KEY = process.env.EXPO_PUBLIC_ZHIPU_API_KEY;

const TIMEOUT_SECONDS = 30; // 手机上的 fetch 默认会一直等下去，必须自己定一个上限
const MAX_RETRIES = 2; // 接口繁忙时最多再试几次
const RETRY_DELAY_MS = 2000; // 每次重试前等多久

// 分析结果有两种：发现隐患，或者没发现（带上原因）
export type AiResult =
  | {
      hasHazard: true;
      category: Category;
      level: Level;
      evidence: string;
      suggestion: string;
    }
  | { hasHazard: false; evidence: string };

// 分析一张照片。失败时抛出的 Error 带有中文说明，页面可以直接显示
export async function analyzePhoto(base64: string, cancelSignal: AbortSignal): Promise<AiResult> {
  if (!API_KEY) throw new Error('没有配置 API Key');

  // 用户取消和超时，任何一个发生都会中断请求
  const timeoutSignal = AbortSignal.timeout(TIMEOUT_SECONDS * 1000);
  const signal = AbortSignal.any([cancelSignal, timeoutSignal]);

  try {
    let reply = await send(base64, signal);

    // 免费模型人多时常返回 429（访问量过大），等一会儿再试通常就好了
    for (let retry = 0; retry < MAX_RETRIES && reply.status === 429; retry++) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
      reply = await send(base64, signal);
    }

    const data = parseJson(reply.text);
    if (reply.status !== 200) {
      throw new Error(`${data?.error?.message ?? '接口返回错误'}（${reply.status}）`);
    }
    return checkAnswer(data?.choices?.[0]?.message?.content ?? '');
  } catch (error) {
    if (timeoutSignal.aborted) throw new Error(`请求超时（${TIMEOUT_SECONDS} 秒）`);
    throw error;
  }
}

// 发一次请求，返回状态码和原始文字
async function send(base64: string, signal: AbortSignal) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify(buildRequestBody(base64)),
      signal,
    });
    return { status: response.status, text: await response.text() };
  } catch {
    throw new Error('网络连接失败');
  }
}

// 检查模型的回答，任何一项不合格都按失败处理
function checkAnswer(answer: string): AiResult {
  // 模型有时会在 JSON 前后加说明或代码块标记，所以只取第一个 { 到最后一个 } 之间的部分
  const data = parseJson(answer.slice(answer.indexOf('{'), answer.lastIndexOf('}') + 1));

  if (data?.hasHazard === false) {
    return { hasHazard: false, evidence: String(data.evidence ?? '') };
  }

  const valid =
    CATEGORIES.includes(data?.category) &&
    LEVELS.includes(data?.level) &&
    isFilled(data?.evidence) &&
    isFilled(data?.suggestion);
  if (!valid) throw new Error('AI 返回的内容不完整');

  return {
    hasHazard: true,
    category: data.category,
    level: data.level,
    evidence: data.evidence,
    suggestion: data.suggestion,
  };
}

// 是不是有内容的文字
function isFilled(value: unknown) {
  return typeof value === 'string' && value.trim() !== '';
}

// 解析 JSON，不合法时返回 null，由调用的地方决定怎么处理
function parseJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
