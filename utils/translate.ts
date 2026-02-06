// 免费 Google Translate 翻译工具
// 使用非官方接口，有频率限制

const TRANSLATE_API = 'https://translate.googleapis.com/translate_a/single';

export type TargetLang = 'zh-CN' | 'en' | 'ja' | 'ko' | 'fr' | 'de' | 'es';

// 翻译缓存，避免重复请求
const translateCache = new Map<string, string>();

function getCacheKey(text: string, targetLang: TargetLang): string {
  return `${targetLang}:${text}`;
}

export async function translateText(
  text: string,
  targetLang: TargetLang = 'zh-CN'
): Promise<string> {
  if (!text.trim()) return text;

  // 检查缓存
  const cacheKey = getCacheKey(text, targetLang);
  if (translateCache.has(cacheKey)) {
    return translateCache.get(cacheKey)!;
  }

  const params = new URLSearchParams({
    client: 'gtx',
    sl: 'auto',  // 自动检测源语言
    tl: targetLang,
    dt: 't',
    q: text,
  });

  try {
    const response = await fetch(`${TRANSLATE_API}?${params}`);
    if (!response.ok) {
      throw new Error(`Translation failed: ${response.status}`);
    }

    const data = await response.json();

    // 解析响应，提取翻译结果
    // 响应格式: [[["翻译结果","原文",null,null,10]],null,"en",...]
    let translated = '';
    if (data && data[0]) {
      for (const item of data[0]) {
        if (item[0]) {
          translated += item[0];
        }
      }
    }

    if (translated) {
      // 存入缓存
      translateCache.set(cacheKey, translated);
      return translated;
    }

    return text;
  } catch (error) {
    console.error('Translation error:', error);
    throw error;
  }
}

// 检测文本主要语言
export function detectMainLanguage(text: string): 'zh' | 'en' | 'other' {
  const chineseRegex = /[\u4e00-\u9fa5]/g;
  const englishRegex = /[a-zA-Z]/g;

  const chineseMatches = text.match(chineseRegex) || [];
  const englishMatches = text.match(englishRegex) || [];

  const total = chineseMatches.length + englishMatches.length;
  if (total === 0) return 'other';

  const chineseRatio = chineseMatches.length / total;
  const englishRatio = englishMatches.length / total;

  if (chineseRatio > 0.3) return 'zh';
  if (englishRatio > 0.5) return 'en';
  return 'other';
}

// 智能选择目标语言：中文翻译成英文，其他翻译成中文
export function getSmartTargetLang(text: string): TargetLang {
  const mainLang = detectMainLanguage(text);
  return mainLang === 'zh' ? 'en' : 'zh-CN';
}
