
import { SSEEvent, MessageState, Provider } from '../types';

// ==================== Provider Detection ====================

export const detectProvider = (rawText: string): Provider => {
  // Claude: 有 event: 行 (message_start, content_block_start 等)
  if (/^event:\s*(message_start|content_block)/m.test(rawText)) {
    return 'claude';
  }
  // OpenAI: object 为 chat.completion.chunk
  if (rawText.includes('"object":"chat.completion.chunk"') || rawText.includes('"object": "chat.completion.chunk"')) {
    return 'openai';
  }
  // Gemini: 有 candidates 和 modelVersion
  if (rawText.includes('"candidates"') && (rawText.includes('"modelVersion"') || rawText.includes('"model_version"'))) {
    return 'gemini';
  }
  return 'unknown';
};

// ==================== Claude Parser ====================

export const parseClaudeSSE = (rawText: string): SSEEvent[] => {
  const lines = rawText.split('\n');
  const events: SSEEvent[] = [];

  let currentEvent: Partial<SSEEvent> = {};
  let started = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!started && (line.startsWith('event:') || line.startsWith('data:'))) {
      started = true;
    }

    if (!started) continue;

    if (line === '') {
      if (currentEvent.event || currentEvent.data) {
        try {
          if (currentEvent.data) {
            currentEvent.parsedData = JSON.parse(currentEvent.data);
          }
        } catch (e) {}
        events.push({
          event: currentEvent.event || 'message',
          data: currentEvent.data || '',
          parsedData: currentEvent.parsedData,
          timestamp: Date.now(),
          id: Math.random().toString(36).substring(7)
        });
        currentEvent = {};
      }
      continue;
    }

    if (line.startsWith('event:')) {
      currentEvent.event = line.replace('event:', '').trim();
    } else if (line.startsWith('data:')) {
      const dataPart = line.replace('data:', '').trim();
      currentEvent.data = (currentEvent.data || '') + dataPart;
    } else if (line.startsWith('id:')) {
      currentEvent.id = line.replace('id:', '').trim();
    }
  }

  if (currentEvent.event || currentEvent.data) {
    try {
      if (currentEvent.data) {
        currentEvent.parsedData = JSON.parse(currentEvent.data);
      }
    } catch (e) {}
    events.push({
      event: currentEvent.event || 'message',
      data: currentEvent.data || '',
      parsedData: currentEvent.parsedData,
      timestamp: Date.now(),
      id: Math.random().toString(36).substring(7)
    });
  }

  return events;
};

export const reconstructClaudeMessage = (events: SSEEvent[]): MessageState => {
  const state: MessageState = {
    blocks: [],
    provider: 'claude'
  };

  events.forEach(ev => {
    const data = ev.parsedData;
    if (!data) return;

    switch (data.type) {
      case 'message_start':
        state.model = data.message?.model;
        state.role = data.message?.role;
        state.usage = data.message?.usage;
        break;

      case 'content_block_start':
        const newBlock: any = {
          type: data.content_block?.type,
          index: data.index,
          content: '',
          id: data.content_block?.id,
          name: data.content_block?.name,
          input: '',
          signature: ''
        };
        state.blocks[data.index] = newBlock;
        break;

      case 'content_block_delta':
        const block = state.blocks[data.index];
        if (block) {
          if (data.delta?.type === 'thinking_delta') {
            block.content += data.delta.thinking || '';
          } else if (data.delta?.type === 'text_delta') {
            block.content += data.delta.text || '';
          } else if (data.delta?.type === 'input_json_delta') {
            block.input += data.delta.partial_json || '';
          } else if (data.delta?.type === 'signature_delta') {
            block.signature = data.delta.signature;
          }
        }
        break;

      case 'message_delta':
        state.stop_reason = data.delta?.stop_reason;
        if (data.usage) {
          state.usage = { ...state.usage, ...data.usage };
        }
        break;
    }
  });

  return state;
};

// ==================== OpenAI Parser ====================

export const parseOpenAISSE = (rawText: string): SSEEvent[] => {
  const lines = rawText.split('\n');
  const events: SSEEvent[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) continue;

    const dataStr = trimmed.slice(5).trim();
    if (dataStr === '[DONE]') break;

    try {
      const parsed = JSON.parse(dataStr);
      events.push({
        event: 'chunk',
        data: dataStr,
        parsedData: parsed,
        timestamp: Date.now(),
        id: parsed.id || Math.random().toString(36).substring(7)
      });
    } catch (e) {}
  }
  return events;
};

export const reconstructOpenAIMessage = (events: SSEEvent[]): MessageState => {
  const state: MessageState = { blocks: [], provider: 'openai' };
  let content = '';
  const toolCalls: Record<number, any> = {};

  for (const ev of events) {
    const data = ev.parsedData;
    if (!data) continue;

    state.model = data.model;

    const choice = data.choices?.[0];
    if (choice?.delta?.content) {
      content += choice.delta.content;
    }
    if (choice?.delta?.tool_calls) {
      for (const tc of choice.delta.tool_calls) {
        if (!toolCalls[tc.index]) {
          toolCalls[tc.index] = { id: tc.id, name: tc.function?.name, arguments: '' };
        }
        if (tc.function?.arguments) {
          toolCalls[tc.index].arguments += tc.function.arguments;
        }
      }
    }
    if (choice?.finish_reason) {
      state.stop_reason = choice.finish_reason;
    }
    if (data.usage) {
      state.usage = {
        input_tokens: data.usage.prompt_tokens,
        output_tokens: data.usage.completion_tokens
      };
    }
  }

  if (content) {
    state.blocks.push({ type: 'text', content });
  }
  for (const tc of Object.values(toolCalls)) {
    state.blocks.push({ type: 'tool_use', content: '', name: tc.name, id: tc.id, input: tc.arguments });
  }

  return state;
};

// ==================== Gemini Parser ====================

export const parseGeminiSSE = (rawText: string): SSEEvent[] => {
  const lines = rawText.split('\n');
  const events: SSEEvent[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) continue;

    const dataStr = trimmed.slice(5).trim();
    if (dataStr === '[DONE]') break;

    try {
      const parsed = JSON.parse(dataStr);
      events.push({
        event: 'chunk',
        data: dataStr,
        parsedData: parsed,
        timestamp: Date.now(),
        id: parsed.responseId || Math.random().toString(36).substring(7)
      });
    } catch (e) {}
  }
  return events;
};

export const reconstructGeminiMessage = (events: SSEEvent[]): MessageState => {
  const state: MessageState = { blocks: [], provider: 'gemini' };
  let content = '';
  const functionCalls: any[] = [];

  for (const ev of events) {
    const data = ev.parsedData;
    if (!data) continue;

    state.model = data.modelVersion;

    const candidate = data.candidates?.[0];
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.text) {
          content += part.text;
        }
        if (part.functionCall) {
          functionCalls.push(part.functionCall);
        }
      }
    }
    if (candidate?.finishReason) {
      state.stop_reason = candidate.finishReason;
    }
    if (data.usageMetadata) {
      state.usage = {
        input_tokens: data.usageMetadata.promptTokenCount || 0,
        output_tokens: data.usageMetadata.candidatesTokenCount || 0
      };
    }
  }

  if (content) {
    state.blocks.push({ type: 'text', content });
  }
  for (const fc of functionCalls) {
    state.blocks.push({
      type: 'tool_use',
      content: '',
      name: fc.name,
      input: JSON.stringify(fc.args, null, 2)
    });
  }

  return state;
};

// ==================== Unified API ====================

export const parseRawSSE = (rawText: string): SSEEvent[] => {
  const provider = detectProvider(rawText);
  switch (provider) {
    case 'claude':
      return parseClaudeSSE(rawText);
    case 'openai':
      return parseOpenAISSE(rawText);
    case 'gemini':
      return parseGeminiSSE(rawText);
    default:
      // 尝试 Claude 格式作为默认
      return parseClaudeSSE(rawText);
  }
};

export const reconstructMessage = (events: SSEEvent[], provider?: Provider): MessageState => {
  // 如果没有指定 provider，尝试从事件中检测
  if (!provider && events.length > 0) {
    const firstData = events[0].parsedData;
    if (firstData?.type === 'message_start' || events[0].event === 'message_start') {
      provider = 'claude';
    } else if (firstData?.object === 'chat.completion.chunk') {
      provider = 'openai';
    } else if (firstData?.candidates) {
      provider = 'gemini';
    }
  }

  switch (provider) {
    case 'claude':
      return reconstructClaudeMessage(events);
    case 'openai':
      return reconstructOpenAIMessage(events);
    case 'gemini':
      return reconstructGeminiMessage(events);
    default:
      return reconstructClaudeMessage(events);
  }
};
