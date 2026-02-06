<template>
    <div class="h-screen flex bg-white">
        <!-- Sidebar -->
        <div class="w-80 flex flex-col border-r border-gray-200 bg-[#FAFAFA] min-h-0">
            <!-- Logo Section -->
            <div class="px-5 py-6 flex items-center gap-3">
                <div class="w-9 h-9 bg-[#E42313] rounded flex items-center justify-center flex-shrink-0">
                    <svg class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
                <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-2">
                        <h1
                            class="text-base font-semibold text-[#0D0D0D] truncate"
                            style="font-family: Space Grotesk, sans-serif"
                        >LLM Inspector</h1>
                        <LanguageToggle />
                    </div>
                    <p class="text-[11px] text-[#7A7A7A]">{{ t.subtitle }}</p>
                </div>
            </div>

            <!-- Input Section -->
            <div class="px-5 pt-6 flex flex-col gap-4">
                <div class="flex items-center justify-between">
                    <span class="text-[11px] font-semibold text-[#6B7280] tracking-wide">{{ t.rawDataInput }}</span>
                    <div class="flex items-center gap-2">
                        <span
                            v-if="detectedProvider !== 'unknown'"
                            :class="['px-2 py-0.5 rounded text-[10px] font-semibold', getProviderColor(detectedProvider)]"
                        >
                            {{ getProviderLabel(detectedProvider) }}
                        </span>
                    </div>
                </div>
                <textarea
                    v-model="inputText"
                    :placeholder="t.placeholder"
                    class="w-full h-[200px] p-3 bg-white border border-[#E8E8E8] rounded focus:ring-1 focus:ring-[#E42313] focus:border-[#E42313] transition-all outline-none text-xs font-mono resize-none"
                />

                <!-- Buttons Row -->
                <div class="flex gap-2">
                    <!-- Unified Example Dropdown -->
                    <div
                        ref="dropdownRef"
                        class="relative flex-1"
                    >
                        <button
                            class="w-full px-3 py-2 text-[11px] font-medium text-[#0D0D0D] bg-white border border-[#E8E8E8] hover:bg-gray-50 transition-colors flex items-center justify-between"
                            style="font-family: Space Grotesk, sans-serif"
                            @click="showDropdown = !showDropdown"
                        >
                            {{ t.loadExample }}
                            <svg
                                :class="['w-3 h-3 text-[#6B7280] transition-transform', showDropdown ? 'rotate-180' : '']"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                            >
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                            </svg>
                        </button>
                        <div
                            v-if="showDropdown"
                            class="absolute top-full left-0 right-0 mt-1 bg-white border border-[#E8E8E8] shadow-lg py-1 z-20 max-h-[300px] overflow-y-auto"
                        >
                            <!-- Dialogue History -->
                            <div class="px-3 py-1.5 text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide">{{ t.dialogueHistory }}</div>
                            <button
                                v-for="(example, idx) in dialogueExamples"
                                :key="`dialogue-${idx}`"
                                :class="['w-full px-3 py-1.5 text-left text-[11px] font-medium hover:bg-gray-50 pl-6', example.color]"
                                @click="inputText = example.value; showDropdown = false"
                            >
                                {{ example.label }}
                            </button>
                            <!-- SSE Stream -->
                            <div class="px-3 py-1.5 text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide border-t border-[#E8E8E8] mt-1 pt-2">{{ t.sseStream }}</div>
                            <button
                                v-for="(example, idx) in sseExamples"
                                :key="`sse-${idx}`"
                                :class="['w-full px-3 py-1.5 text-left text-[11px] font-medium hover:bg-gray-50 pl-6', example.color]"
                                @click="inputText = example.value; showDropdown = false"
                            >
                                {{ example.label }}
                            </button>
                            <!-- API Response -->
                            <div class="px-3 py-1.5 text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide border-t border-[#E8E8E8] mt-1 pt-2">{{ t.apiResponse }}</div>
                            <button
                                v-for="(example, idx) in responseExamples"
                                :key="`response-${idx}`"
                                :class="['w-full px-3 py-1.5 text-left text-[11px] font-medium hover:bg-gray-50 pl-6', example.color]"
                                @click="inputText = example.value; showDropdown = false"
                            >
                                {{ example.label }}
                            </button>
                        </div>
                    </div>

                    <button
                        class="px-3 py-2 text-[11px] font-medium text-[#7A7A7A] bg-white border border-[#E8E8E8] hover:bg-gray-50 transition-colors"
                        style="font-family: Space Grotesk, sans-serif"
                        @click="handleClear"
                    >
                        {{ t.clear }}
                    </button>
                </div>
            </div>

            <!-- Event Sequence Section -->
            <div class="flex-1 flex flex-col mt-6 overflow-hidden">
                <template v-if="viewMode === 'sse'">
                    <div class="px-5 py-3 flex items-center justify-between">
                        <span class="text-[11px] font-semibold text-[#6B7280] tracking-wide">{{ t.eventSequence }}</span>
                        <span class="px-2 py-0.5 bg-[#E42313] text-white text-[10px] font-semibold rounded-full min-w-[20px] text-center">
                            {{ events.length }}
                        </span>
                    </div>
                    <div class="flex-1 overflow-y-auto px-5 pb-5">
                        <div class="space-y-1">
                            <EventItem
                                v-for="ev in events"
                                :key="ev.id"
                                :event="ev"
                            />
                        </div>
                    </div>
                </template>
                <template v-else>
                    <div class="flex-1 flex flex-col p-8 items-center justify-center text-center">
                        <div class="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 mb-4">
                            <svg class="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                            </svg>
                        </div>
                        <h3 class="font-semibold text-[#374151] text-sm mb-1">{{ t.dialogueModeActive }}</h3>
                        <p class="text-[11px] text-[#6B7280] leading-relaxed">{{ t.dialogueModeDesc }}</p>
                    </div>
                </template>
            </div>
        </div>

        <!-- Main Content -->
        <div class="flex-1 flex flex-col bg-[#F9FAFB] min-w-0 min-h-0">
            <!-- Header -->
            <div class="px-8 py-5 bg-white border-b border-gray-200 flex items-center justify-between flex-shrink-0">
                <h2 class="text-xl font-bold text-[#111827]">{{ t.visualReconstruction }}</h2>
                <div class="flex items-center gap-2">
                    <button
                        class="px-4 py-2 text-xs font-medium text-[#374151] bg-white border border-[#E5E7EB] hover:bg-gray-50 rounded transition-colors"
                        @click="handleGlobalToggle"
                    >
                        {{ allMD ? t.allRaw : t.allMD }}
                    </button>
                    <button
                        class="px-4 py-2 text-xs font-medium text-[#374151] bg-white border border-[#E5E7EB] hover:bg-gray-50 rounded transition-colors"
                        @click="handleGlobalExpandToggle"
                    >
                        {{ allExpanded ? t.collapseAll : t.expandAll }}
                    </button>
                </div>
            </div>

            <!-- Content Area -->
            <div class="flex-1 overflow-y-auto p-8 min-h-0">
                <MessagePreview
                    v-if="viewMode === 'sse'"
                    :state="messageState"
                    :raw-states="rawStates"
                    :expand-states="expandStates"
                    @state-change="handleBlockStateChange"
                    @expand-change="handleExpandStateChange"
                />
                <ResponsePreview
                    v-else-if="viewMode === 'response' && apiResponse"
                    :response="apiResponse"
                    :provider="dialogueProvider"
                    :raw-states="rawStates"
                    @state-change="handleBlockStateChange"
                />
                <ChatHistory
                    v-else-if="chatHistory"
                    :history="chatHistory"
                    :provider="dialogueProvider"
                    :raw-states="rawStates"
                    :expand-states="expandStates"
                    @state-change="handleBlockStateChange"
                    @expand-change="handleExpandStateChange"
                />
                <div
                    v-else
                    class="flex items-center justify-center h-full text-[#9CA3AF]"
                >
                    {{ t.pasteToSee }}
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from "vue";
import { parseRawSSE, reconstructMessage, detectProvider } from "./services/sseParser";
import type {
    SSEEvent,
    MessageState,
    ClaudeChatHistory,
    OpenAIChatHistory,
    GeminiChatHistory,
    ClaudeResponse,
    OpenAIResponse,
    GeminiResponse,
    ClaudePart,
    Provider,
} from "./types";
import { useLanguageProvider } from "./composables/useLanguage";
import LanguageToggle from "./components/LanguageToggle.vue";
import EventItem from "./components/EventItem.vue";
import MessagePreview from "./components/MessagePreview.vue";
import ResponsePreview from "./components/ResponsePreview.vue";
import ChatHistory from "./components/ChatHistory.vue";
import {
    EXAMPLE_CLAUDE,
    EXAMPLE_OPENAI,
    EXAMPLE_GEMINI,
    EXAMPLE_DIALOGUE_CLAUDE,
    EXAMPLE_DIALOGUE_OPENAI,
    EXAMPLE_DIALOGUE_GEMINI,
    EXAMPLE_RESPONSE_CLAUDE,
    EXAMPLE_RESPONSE_OPENAI,
    EXAMPLE_RESPONSE_GEMINI,
} from "./constants/examples";

// 提供语言上下文
const { t } = useLanguageProvider();

// 状态
const inputText = ref("");
const viewMode = ref<"sse" | "dialogue" | "response">("sse");
const events = ref<SSEEvent[]>([]);
const messageState = ref<MessageState>({ blocks: [] });
const chatHistory = ref<ClaudeChatHistory | OpenAIChatHistory | GeminiChatHistory | null>(null);
const apiResponse = ref<ClaudeResponse | OpenAIResponse | GeminiResponse | null>(null);
const dialogueProvider = ref<Provider>("unknown");
const detectedProvider = ref<Provider>("unknown");
const showDropdown = ref(false);
const dropdownRef = ref<HTMLDivElement>();

// 跟踪所有块的 showRaw 状态
const rawStates = ref<Record<string, boolean>>({});
const allMD = computed(() =>
    Object.keys(rawStates.value).length === 0 || Object.values(rawStates.value).every(v => !v)
);

// 跟踪所有块的展开状态
const expandStates = ref<Record<string, boolean>>({});
const allExpanded = computed(() =>
    Object.keys(expandStates.value).length > 0 && Object.values(expandStates.value).every(v => v)
);

// 示例数据
const sseExamples = [
    { label: "Claude", value: EXAMPLE_CLAUDE, color: "text-violet-600" },
    { label: "OpenAI", value: EXAMPLE_OPENAI, color: "text-emerald-600" },
    { label: "Gemini", value: EXAMPLE_GEMINI, color: "text-blue-600" },
];

const dialogueExamples = [
    { label: "Claude", value: EXAMPLE_DIALOGUE_CLAUDE, color: "text-violet-600" },
    { label: "OpenAI", value: EXAMPLE_DIALOGUE_OPENAI, color: "text-emerald-600" },
    { label: "Gemini", value: EXAMPLE_DIALOGUE_GEMINI, color: "text-blue-600" },
];

const responseExamples = [
    { label: "Claude", value: EXAMPLE_RESPONSE_CLAUDE, color: "text-violet-600" },
    { label: "OpenAI", value: EXAMPLE_RESPONSE_OPENAI, color: "text-emerald-600" },
    { label: "Gemini", value: EXAMPLE_RESPONSE_GEMINI, color: "text-blue-600" },
];

// 点击外部关闭下拉菜单
const handleClickOutside = (event: MouseEvent) => {
    if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
        showDropdown.value = false;
    }
};

onMounted(() => {
    document.addEventListener("mousedown", handleClickOutside);
});

onUnmounted(() => {
    document.removeEventListener("mousedown", handleClickOutside);
});

// 回调函数
const handleBlockStateChange = (blockId: string, isRaw: boolean) => {
    rawStates.value = { ...rawStates.value, [blockId]: isRaw };
};

const handleExpandStateChange = (blockId: string, isExpanded: boolean) => {
    expandStates.value = { ...expandStates.value, [blockId]: isExpanded };
};

const handleGlobalToggle = () => {
    const newState = allMD.value;
    const updated: Record<string, boolean> = {};
    Object.keys(rawStates.value).forEach(key => {
        updated[key] = newState;
    });
    rawStates.value = updated;
};

const handleGlobalExpandToggle = () => {
    const newState = !allExpanded.value;
    const updated: Record<string, boolean> = {};
    Object.keys(expandStates.value).forEach(key => {
        updated[key] = newState;
    });
    expandStates.value = updated;
};

const handleClear = () => {
    inputText.value = "";
    events.value = [];
    chatHistory.value = null;
    apiResponse.value = null;
    rawStates.value = {};
    expandStates.value = {};
};

const getProviderLabel = (provider: Provider) => {
    switch (provider) {
        case "claude": return t.value.providerClaude;
        case "openai": return t.value.providerOpenAI;
        case "gemini": return t.value.providerGemini;
        default: return t.value.providerUnknown;
    }
};

const getProviderColor = (provider: Provider) => {
    switch (provider) {
        case "claude": return "bg-violet-100 text-violet-600";
        case "openai": return "bg-emerald-100 text-emerald-600";
        case "gemini": return "bg-blue-100 text-blue-600";
        default: return "bg-slate-100 text-slate-600";
    }
};

// 智能解析逻辑
const handleParse = () => {
    if (!inputText.value.trim()) {
        events.value = [];
        messageState.value = { blocks: [] };
        chatHistory.value = null;
        apiResponse.value = null;
        detectedProvider.value = "unknown";
        dialogueProvider.value = "unknown";
        return;
    }

    try {
        const json = JSON.parse(inputText.value);

        // Claude Code 简化响应格式: { content: string, input_tokens: number, output_tokens: number, thinking?: string }
        if (typeof json.content === "string" && (json.input_tokens !== undefined || json.output_tokens !== undefined) && !json.messages && !json.choices && !json.candidates) {
            viewMode.value = "response";
            const contentBlocks: ClaudePart[] = [];

            if (json.thinking) {
                contentBlocks.push({
                    type: "thinking",
                    thinking: json.thinking,
                    signature: json.thinking_signature || "",
                });
            }

            contentBlocks.push({ type: "text", text: json.content });

            const normalizedResponse: ClaudeResponse = {
                id: "claude-code-internal",
                type: "message",
                role: "assistant",
                content: contentBlocks,
                model: json.model || "claude (internal)",
                stop_reason: "end_turn",
                stop_sequence: null,
                usage: {
                    input_tokens: json.input_tokens || 0,
                    output_tokens: json.output_tokens || 0,
                    cache_read_input_tokens: json.cache_read_input_tokens,
                    cache_creation_input_tokens: json.cache_creation_input_tokens,
                },
            };
            apiResponse.value = normalizedResponse;
            dialogueProvider.value = "claude";
            detectedProvider.value = "claude";
            return;
        }

        // Claude Response: type === 'message' && role === 'assistant'
        if (json.type === "message" && json.role === "assistant" && json.content) {
            viewMode.value = "response";
            apiResponse.value = json;
            dialogueProvider.value = "claude";
            detectedProvider.value = "claude";
            return;
        }

        // OpenAI Response: object === 'chat.completion'
        if (json.object === "chat.completion" && json.choices) {
            viewMode.value = "response";
            apiResponse.value = json;
            dialogueProvider.value = "openai";
            detectedProvider.value = "openai";
            return;
        }

        // Gemini Response: candidates 数组但没有 contents
        if (json.candidates && Array.isArray(json.candidates) && !json.contents) {
            viewMode.value = "response";
            apiResponse.value = json;
            dialogueProvider.value = "gemini";
            detectedProvider.value = "gemini";
            return;
        }

        // Claude Dialogue: messages 数组，content 是数组
        if (json.messages && Array.isArray(json.messages) && json.messages[0]?.content && Array.isArray(json.messages[0].content)) {
            viewMode.value = "dialogue";
            chatHistory.value = json;
            apiResponse.value = null;
            dialogueProvider.value = "claude";
            detectedProvider.value = "claude";
            return;
        }

        // OpenAI Dialogue: messages 数组，content 是字符串或 null
        if (json.messages && Array.isArray(json.messages) && (typeof json.messages[0]?.content === "string" || json.messages[0]?.content === null || json.messages[0]?.role === "system")) {
            viewMode.value = "dialogue";
            chatHistory.value = json;
            apiResponse.value = null;
            dialogueProvider.value = "openai";
            detectedProvider.value = "openai";
            return;
        }

        // Gemini Dialogue: contents 数组
        if (json.contents && Array.isArray(json.contents)) {
            viewMode.value = "dialogue";
            chatHistory.value = json;
            apiResponse.value = null;
            dialogueProvider.value = "gemini";
            detectedProvider.value = "gemini";
            return;
        }
    } catch (e) {
        // 非 JSON，继续 SSE 解析
    }

    // SSE 模式
    viewMode.value = "sse";
    dialogueProvider.value = "unknown";
    apiResponse.value = null;
    const provider = detectProvider(inputText.value);
    detectedProvider.value = provider;
    const parsed = parseRawSSE(inputText.value);
    events.value = parsed;
    const reconstructed = reconstructMessage(parsed, provider);
    messageState.value = reconstructed;
};

// 自动解析：监听 inputText 变化
watch(inputText, () => {
    handleParse();
});
</script>
