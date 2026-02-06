export type Language = 'en' | 'zh';

export const translations = {
  en: {
    // Header
    title: 'LLM Protocol Inspector',
    subtitle: 'Teaching Tool for AI Dialogue Analysis',
    loadSSE: 'Load SSE Example',
    loadDialogue: 'Load Dialogue Example',
    loadResponse: 'Load Response Example',
    loadExample: 'Load Example',
    sseStream: 'SSE Stream',
    dialogueHistory: 'Dialogue History',
    apiResponse: 'API Response',
    clear: 'Clear',

    // Input pane
    rawDataInput: 'RAW DATA INPUT',
    detected: 'Detected',
    placeholder: 'Paste SSE text stream OR Dialogue JSON (Claude/OpenAI/Gemini)...',
    eventSequence: 'Event Sequence',

    // Dialogue mode
    dialogueModeActive: 'Dialogue Mode Active',
    dialogueModeDesc: 'Direct conversation history detected.',
    dialogueModeDesc2: 'Visualizing the full turn sequence on the right.',

    // View pane
    visualReconstruction: 'Visual Reconstruction',
    pasteToSee: 'Paste stream content to see reconstruction...',

    // Message preview
    model: 'Model',
    stopReason: 'Stop Reason',
    streaming: 'Streaming...',
    block: 'Block',
    arguments: 'Arguments',
    signature: 'Signature',
    tokenUsage: 'Token Usage',
    input: 'Input',
    output: 'Output',
    cacheRead: 'Cache Read',
    cacheWrite: 'Cache Write',
    prompt: 'Prompt',
    completion: 'Completion',
    total: 'Total',
    candidates: 'Candidates',

    // Chat history
    activeModel: 'Active Model',
    turns: 'Turns',
    tools: 'Tools',
    assistant: 'assistant',
    user: 'user',
    thinkingProcess: 'Assistant Thinking Process',
    toolCall: 'Tool Call',
    toolResult: 'Tool Result',
    systemInstructions: 'System Instructions',
    blocks: 'Blocks',
    availableTools: 'Available Tools',
    viewDetails: 'View Details & Schema',
    noSystemInstructions: 'No system instructions provided.',
    noToolsDefined: 'No tools defined in this session.',
    unknownPartType: 'Unknown part type',

    // Event item
    eventType: 'Event Type',
    rawData: 'Raw Data',

    // Global toggle
    allMD: 'All Markdown',
    allRaw: 'All Raw Text',
    expand: 'Expand',
    collapse: 'Collapse',
    expandAll: 'Expand All',
    collapseAll: 'Collapse All',

    // Provider
    loadClaude: 'Claude Example',
    loadOpenAI: 'OpenAI Example',
    loadGemini: 'Gemini Example',
    providerClaude: 'Claude',
    providerOpenAI: 'OpenAI',
    providerGemini: 'Gemini',
    providerUnknown: 'Unknown',
  },
  zh: {
    // Header
    title: 'LLM 协议检查器',
    subtitle: 'AI 对话分析教学工具',
    loadSSE: '加载 SSE 示例',
    loadDialogue: '加载对话示例',
    loadResponse: '加载响应示例',
    loadExample: '加载示例',
    sseStream: 'SSE 流',
    dialogueHistory: '对话历史',
    apiResponse: 'API 响应',
    clear: '清空',

    // Input pane
    rawDataInput: '原始数据输入',
    detected: '检测到',
    placeholder: '粘贴 SSE 文本流或对话 JSON (Claude/OpenAI/Gemini)...',
    eventSequence: '事件序列',

    // Dialogue mode
    dialogueModeActive: '对话模式已激活',
    dialogueModeDesc: '检测到完整对话历史。',
    dialogueModeDesc2: '在右侧可视化完整的对话序列。',

    // View pane
    visualReconstruction: '可视化重构',
    pasteToSee: '粘贴流内容以查看重构结果...',

    // Message preview
    model: '模型',
    stopReason: '停止原因',
    streaming: '流式传输中...',
    block: '块',
    arguments: '参数',
    signature: '签名',
    tokenUsage: 'Token 使用量',
    input: '输入',
    output: '输出',
    cacheRead: '缓存读取',
    cacheWrite: '缓存写入',
    prompt: '输入',
    completion: '输出',
    total: '总计',
    candidates: '输出',

    // Chat history
    activeModel: '当前模型',
    turns: '轮次',
    tools: '工具',
    assistant: '助手',
    user: '用户',
    thinkingProcess: '助手思考过程',
    toolCall: '工具调用',
    toolResult: '工具结果',
    systemInstructions: '系统指令',
    blocks: '块',
    availableTools: '可用工具',
    viewDetails: '查看详情和 Schema',
    noSystemInstructions: '未提供系统指令。',
    noToolsDefined: '此会话未定义工具。',
    unknownPartType: '未知部分类型',

    // Event item
    eventType: '事件类型',
    rawData: '原始数据',

    // Global toggle
    allMD: '全部 Markdown',
    allRaw: '全部原始文本',
    expand: '展开',
    collapse: '收起',
    expandAll: '全部展开',
    collapseAll: '全部收起',

    // Provider
    loadClaude: 'Claude 示例',
    loadOpenAI: 'OpenAI 示例',
    loadGemini: 'Gemini 示例',
    providerClaude: 'Claude',
    providerOpenAI: 'OpenAI',
    providerGemini: 'Gemini',
    providerUnknown: '未知',
  }
};

export const getTranslation = (lang: Language) => translations[lang];
