
// Provider types
export type Provider = 'claude' | 'openai' | 'gemini' | 'unknown';

export interface SSEEvent {
  event: string;
  data: string;
  parsedData?: any;
  id?: string;
  timestamp: number;
}

export interface ContentBlock {
  type: 'thinking' | 'text' | 'tool_use' | 'tool_result';
  content: string;
  id?: string;
  name?: string;
  input?: any;
  signature?: string;
  is_error?: boolean;
}

export interface MessageState {
  model?: string;
  role?: string;
  blocks: ContentBlock[];
  usage?: {
    input_tokens: number;
    output_tokens: number;
    cache_read_input_tokens?: number;
    cache_creation_input_tokens?: number;
  };
  stop_reason?: string;
  provider?: Provider;
}

// New types for Dialogue History (Full HTTP JSON)
export interface ClaudePart {
  type: string;
  text?: string;
  thinking?: string;
  signature?: string;
  id?: string;
  name?: string;
  input?: any;
  content?: string | any;
  is_error?: boolean;
  tool_use_id?: string;
}

export interface ClaudeMessage {
  role: 'user' | 'assistant';
  content: ClaudePart[];
}

export interface ClaudeChatHistory {
  model: string;
  messages: ClaudeMessage[];
  system?: any[];
  tools?: any[];
  usage?: any;
}

// OpenAI Chat History
export interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: Array<{
    id: string;
    type: 'function';
    function: { name: string; arguments: string };
  }>;
  tool_call_id?: string;
  name?: string;
}

export interface OpenAIChatHistory {
  model: string;
  messages: OpenAIMessage[];
  tools?: any[];
}

// Gemini Chat History
export interface GeminiPart {
  text?: string;
  functionCall?: { name: string; args: any };
  functionResponse?: { name: string; response: any };
}

export interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

export interface GeminiChatHistory {
  model?: string;
  contents: GeminiContent[];
  tools?: any[];
  systemInstruction?: { parts: Array<{ text: string }> };
}

// Union type for all chat histories
export type ChatHistory =
  | { provider: 'claude'; data: ClaudeChatHistory }
  | { provider: 'openai'; data: OpenAIChatHistory }
  | { provider: 'gemini'; data: GeminiChatHistory };

// Response types (non-streaming API responses)

// Claude Response
export interface ClaudeResponse {
  id: string;
  type: 'message';
  role: 'assistant';
  content: ClaudePart[];
  model: string;
  stop_reason?: string;
  stop_sequence?: string | null;
  usage?: {
    input_tokens: number;
    output_tokens: number;
    cache_creation_input_tokens?: number;
    cache_read_input_tokens?: number;
  };
}

// OpenAI Response
export interface OpenAIResponse {
  id: string;
  object: 'chat.completion';
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: 'assistant';
      content: string | null;
      tool_calls?: Array<{
        id: string;
        type: 'function';
        function: { name: string; arguments: string };
      }>;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// Gemini Response
export interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: GeminiPart[];
      role: 'model';
    };
    finishReason?: string;
    index: number;
    safetyRatings?: any[];
  }>;
  usageMetadata?: {
    promptTokenCount: number;
    candidatesTokenCount: number;
    totalTokenCount: number;
  };
  modelVersion?: string;
}
