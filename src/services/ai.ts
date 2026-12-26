import { CATEGORIES, LEVELS, type Category, type Level } from '@/constants/hazards';
import { getApiKey } from '@/services/api-key';
import { API_URL, BACKUP_MODEL, buildRequestBody, MAIN_MODEL } from '@/services/request.mjs';

export const TIMEOUT_SECONDS = 30; // 手机上的 fetch 默认会一直等下去，必须自己定一个上限
const MAX_RETRIES = 2; // 接口繁忙时最多再试几次
const RETRY_DELAY_MS = 2000; // 备用模型也繁忙时，再试之前等多久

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

// API Key 没填，或者不对。单独分成一种，页面才知道要多给一个“去设置”的按钮
export class ApiKeyError extends Error {}

// 分析一张照片。失败时抛出的 Error 带有中文说明，页面可以直接显示
export async function analyzePhoto(base64: string, cancelSignal: AbortSignal): Promise<AiResult> {
  const apiKey = await getApiKey();
  if (!apiKey) throw new ApiKeyError('还没有填写 API Key');

  const timeoutSignal = AbortSignal.timeout(TIMEOUT_SECONDS * 1000); // 从现在开始计时，换模型和重试都算在内
  // 几次请求只有模型不同，其余都一样
  const ask = (model: string) =>
    send(apiKey, buildRequestBody(base64, model), cancelSignal, timeoutSignal);

  let reply = await ask(MAIN_MODEL);

  // 免费模型人多时常返回 429（访问量过大）。先马上换备用模型，它也繁忙就等一会儿再试
  for (let retry = 1; retry <= MAX_RETRIES && reply.status === 429; retry++) {
    if (retry > 1) await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    reply = await ask(BACKUP_MODEL);
  }

  const data = parseJson(reply.text);
  const reason = `${data?.error?.message ?? '接口返回错误'}（${reply.status}）`;
  if (reply.status === 401) throw new ApiKeyError(`API Key 不能用：${reason}`);
  if (reply.status !== 200) throw new Error(reason);
  return checkAnswer(data?.choices?.[0]?.message?.content ?? '');
}

// 发一次请求，返回状态码和原始文字
async function send(
  apiKey: string,
  body: object,
  cancelSignal: AbortSignal,
  timeoutSignal: AbortSignal,
) {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.any([cancelSignal, timeoutSignal]), // 取消和超时，任何一个发生都会中断请求
    });
    return { status: response.status, text: await response.text() };
  } catch {
    // 走到这里有三种可能：用户取消、超时、断网。取消由页面自己处理，这里只区分后两种
    throw new Error(timeoutSignal.aborted ? `请求超时（${TIMEOUT_SECONDS} 秒）` : '网络连接失败');
  }
}

// 检查模型的回答，任何一项不合格都按失败处理
function checkAnswer(answer: string): AiResult {
  // 模型有时会在 JSON 前后加说明或代码块标记，备用模型偶尔还会给出两份 JSON，后一份才是改好的。
  // 所以只取最后一个 { 到最后一个 } 之间的部分
  const data = parseJson(answer.slice(answer.lastIndexOf('{'), answer.lastIndexOf('}') + 1));

  if (data?.hasHazard === false) {
    return { hasHazard: false, evidence: String(data.evidence ?? '') };
  }

  const valid =
    data?.hasHazard === true &&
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
