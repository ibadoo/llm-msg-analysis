<template>
    <div class="space-y-8 pb-8">
        <!-- Metadata Header -->
        <div class="flex flex-wrap gap-4 items-center justify-between p-4 bg-white border border-[#E5E7EB] rounded-lg">
            <div>
                <div class="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide mb-1">{{ t.activeModel }}</div>
                <div class="text-sm font-semibold text-[#111827] font-mono">{{ model }}</div>
            </div>
            <div class="flex gap-4">
                <div class="text-center px-4 border-r border-[#E5E7EB] last:border-0">
                    <div class="text-[10px] font-semibold text-[#9CA3AF] uppercase mb-1">{{ t.turns }}</div>
                    <div class="text-sm font-bold text-[#111827]">{{ messageCount }}</div>
                </div>
                <div class="text-center px-4 border-r border-[#E5E7EB] last:border-0">
                    <div class="text-[10px] font-semibold text-[#9CA3AF] uppercase mb-1">{{ t.tools }}</div>
                    <div class="text-sm font-bold text-[#111827]">{{ toolCount }}</div>
                </div>
            </div>
        </div>

        <!-- Claude Messages -->
        <template v-if="provider === 'claude'">
            <div class="space-y-8">
                <ChatContentBlockItem
                    v-for="block in claudeBlocks"
                    :key="block.blockId"
                    :part="block.part"
                    :role="block.role"
                    :block-id="block.blockId"
                    :show-raw="rawStates[block.blockId] ?? false"
                    :is-expanded="expandStates[block.blockId] ?? false"
                    @toggle="emit('stateChange', block.blockId, !(rawStates[block.blockId] ?? false))"
                    @expand-toggle="emit('expandChange', block.blockId, !(expandStates[block.blockId] ?? false))"
                />
            </div>

            <!-- System Information Section -->
            <div class="space-y-6 mt-12">
                <details class="group border-t border-slate-200 pt-8">
                    <summary class="flex items-center justify-between cursor-pointer list-none">
                        <h3 class="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{{ t.systemInstructions }} ({{ claudeHistory.system?.length || 0 }} {{ t.blocks }})</h3>
                        <svg
                            class="w-4 h-4 text-slate-300 group-open:rotate-180 transition-transform"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        ><path
                            d="M19 9l-7 7-7-7"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        /></svg>
                    </summary>
                    <div class="space-y-3 mt-4">
                        <SystemBlock
                            v-for="(item, i) in claudeHistory.system"
                            :key="i"
                            :item="item"
                            :index="i"
                            :block-id="`sys-${i}`"
                            :show-raw="rawStates[`sys-${i}`] ?? false"
                            :is-expanded="expandStates[`sys-${i}`] ?? false"
                            @toggle="emit('stateChange', `sys-${i}`, !(rawStates[`sys-${i}`] ?? false))"
                            @expand-toggle="emit('expandChange', `sys-${i}`, !(expandStates[`sys-${i}`] ?? false))"
                        />
                        <div
                            v-if="!claudeHistory.system || claudeHistory.system.length === 0"
                            class="text-sm text-slate-400 italic"
                        >{{ t.noSystemInstructions }}</div>
                    </div>
                </details>

                <details class="group border-t border-slate-200 pt-8">
                    <summary class="flex items-center justify-between cursor-pointer list-none">
                        <h3 class="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{{ t.availableTools }} ({{ claudeHistory.tools?.length || 0 }})</h3>
                        <svg
                            class="w-4 h-4 text-slate-300 group-open:rotate-180 transition-transform"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        ><path
                            d="M19 9l-7 7-7-7"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        /></svg>
                    </summary>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div
                            v-for="(tool, i) in claudeHistory.tools"
                            :key="i"
                            class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:border-indigo-300 transition-colors"
                        >
                            <div class="flex items-center gap-2 mb-2">
                                <div class="w-2 h-2 rounded-full bg-indigo-500" />
                                <div class="text-xs font-bold text-slate-800 mono">{{ tool.name }}</div>
                            </div>
                            <div class="text-xs text-slate-500 leading-relaxed line-clamp-2">
                                {{ tool.description }}
                            </div>
                            <details
                                v-if="tool.input_schema"
                                class="mt-3"
                            >
                                <summary class="text-[9px] font-bold text-slate-400 uppercase cursor-pointer hover:text-indigo-500">{{ t.viewDetails }}</summary>
                                <div class="mt-2 text-[11px] text-slate-600 mb-2">{{ tool.description }}</div>
                                <div class="mt-2 bg-slate-50 rounded p-2 overflow-x-auto">
                                    <pre class="text-[10px] mono text-slate-600">{{ JSON.stringify(tool.input_schema, null, 2) }}</pre>
                                </div>
                            </details>
                        </div>
                        <div
                            v-if="!claudeHistory.tools || claudeHistory.tools.length === 0"
                            class="text-sm text-slate-400 italic col-span-2"
                        >{{ t.noToolsDefined }}</div>
                    </div>
                </details>
            </div>
        </template>

        <!-- OpenAI Messages -->
        <template v-if="provider === 'openai'">
            <div class="space-y-8">
                <OpenAIMessageItem
                    v-for="msg in openaiOtherMessages"
                    :key="msg.originalIdx"
                    :msg="msg.msg"
                    :idx="msg.originalIdx"
                    :block-id="`msg-${msg.originalIdx}`"
                    :show-raw="rawStates[`msg-${msg.originalIdx}`] ?? false"
                    @toggle="emit('stateChange', `msg-${msg.originalIdx}`, !(rawStates[`msg-${msg.originalIdx}`] ?? false))"
                />
            </div>

            <!-- System Instructions Section -->
            <div class="space-y-6 mt-12">
                <details
                    class="group border-t border-slate-200 pt-8"
                    :open="openaiSystemMessages.length > 0"
                >
                    <summary class="flex items-center justify-between cursor-pointer list-none">
                        <h3 class="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{{ t.systemInstructions }} ({{ openaiSystemMessages.length }})</h3>
                        <svg
                            class="w-4 h-4 text-slate-300 group-open:rotate-180 transition-transform"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        ><path
                            d="M19 9l-7 7-7-7"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        /></svg>
                    </summary>
                    <div class="space-y-3 mt-4">
                        <div
                            v-for="(item, i) in openaiSystemMessages"
                            :key="i"
                            class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-600 leading-relaxed shadow-sm"
                        >
                            <div class="flex items-center justify-between mb-2">
                                <div class="text-[9px] font-bold text-slate-400 uppercase">{{ t.block }} {{ i + 1 }}</div>
                                <MarkdownToggleButton
                                    :show-raw="rawStates[`sys-${i}`] ?? false"
                                    @toggle="emit('stateChange', `sys-${i}`, !(rawStates[`sys-${i}`] ?? false))"
                                />
                            </div>
                            <MarkdownText
                                :content="item.content || ''"
                                :show-raw="rawStates[`sys-${i}`] ?? false"
                            />
                        </div>
                        <div
                            v-if="openaiSystemMessages.length === 0"
                            class="text-sm text-slate-400 italic"
                        >{{ t.noSystemInstructions }}</div>
                    </div>
                </details>

                <!-- Tools Section -->
                <details class="group border-t border-slate-200 pt-8">
                    <summary class="flex items-center justify-between cursor-pointer list-none">
                        <h3 class="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{{ t.availableTools }} ({{ openaiHistory.tools?.length || 0 }})</h3>
                        <svg
                            class="w-4 h-4 text-slate-300 group-open:rotate-180 transition-transform"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        ><path
                            d="M19 9l-7 7-7-7"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        /></svg>
                    </summary>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div
                            v-for="(tool, i) in openaiHistory.tools"
                            :key="i"
                            class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:border-emerald-300 transition-colors"
                        >
                            <div class="flex items-center gap-2 mb-2">
                                <div class="w-2 h-2 rounded-full bg-emerald-500" />
                                <div class="text-xs font-bold text-slate-800 mono">{{ tool.function?.name || tool.name }}</div>
                            </div>
                            <div class="text-xs text-slate-500 leading-relaxed line-clamp-2">
                                {{ tool.function?.description || tool.description }}
                            </div>
                        </div>
                        <div
                            v-if="!openaiHistory.tools || openaiHistory.tools.length === 0"
                            class="text-sm text-slate-400 italic col-span-2"
                        >{{ t.noToolsDefined }}</div>
                    </div>
                </details>
            </div>
        </template>

        <!-- Gemini Messages -->
        <template v-if="provider === 'gemini'">
            <div class="space-y-8">
                <GeminiMessageItem
                    v-for="(content, idx) in geminiHistory.contents"
                    :key="idx"
                    :content="content"
                    :idx="idx"
                    :block-id="`msg-${idx}`"
                    :show-raw="rawStates[`msg-${idx}`] ?? false"
                    @toggle="emit('stateChange', `msg-${idx}`, !(rawStates[`msg-${idx}`] ?? false))"
                />
            </div>

            <!-- System Instruction -->
            <div class="space-y-6 mt-12">
                <details
                    class="group border-t border-slate-200 pt-8"
                    :open="!!geminiHistory.systemInstruction"
                >
                    <summary class="flex items-center justify-between cursor-pointer list-none">
                        <h3 class="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{{ t.systemInstructions }} ({{ geminiHistory.systemInstruction?.parts?.length || 0 }})</h3>
                        <svg
                            class="w-4 h-4 text-slate-300 group-open:rotate-180 transition-transform"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        ><path
                            d="M19 9l-7 7-7-7"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        /></svg>
                    </summary>
                    <div class="space-y-3 mt-4">
                        <div
                            v-for="(part, i) in geminiHistory.systemInstruction?.parts"
                            :key="i"
                            class="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm text-slate-600 leading-relaxed shadow-sm"
                        >
                            <div class="flex items-center justify-between mb-2">
                                <div class="text-[9px] font-bold text-slate-400 uppercase">{{ t.block }} {{ i + 1 }}</div>
                                <MarkdownToggleButton
                                    :show-raw="rawStates[`sys-${i}`] ?? false"
                                    @toggle="emit('stateChange', `sys-${i}`, !(rawStates[`sys-${i}`] ?? false))"
                                />
                            </div>
                            <MarkdownText
                                :content="part.text"
                                :show-raw="rawStates[`sys-${i}`] ?? false"
                            />
                        </div>
                        <div
                            v-if="!geminiHistory.systemInstruction"
                            class="text-sm text-slate-400 italic"
                        >{{ t.noSystemInstructions }}</div>
                    </div>
                </details>

                <!-- Tools Section -->
                <details class="group border-t border-slate-200 pt-8">
                    <summary class="flex items-center justify-between cursor-pointer list-none">
                        <h3 class="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">{{ t.availableTools }} ({{ geminiHistory.tools?.length || 0 }})</h3>
                        <svg
                            class="w-4 h-4 text-slate-300 group-open:rotate-180 transition-transform"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        ><path
                            d="M19 9l-7 7-7-7"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        /></svg>
                    </summary>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        <div
                            v-for="(tool, i) in geminiHistory.tools"
                            :key="i"
                            class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:border-blue-300 transition-colors"
                        >
                            <div class="flex items-center gap-2 mb-2">
                                <div class="w-2 h-2 rounded-full bg-blue-500" />
                                <div class="text-xs font-bold text-slate-800 mono">{{ tool.name }}</div>
                            </div>
                            <div class="text-xs text-slate-500 leading-relaxed line-clamp-2">
                                {{ tool.description }}
                            </div>
                        </div>
                        <div
                            v-if="!geminiHistory.tools || geminiHistory.tools.length === 0"
                            class="text-sm text-slate-400 italic col-span-2"
                        >{{ t.noToolsDefined }}</div>
                    </div>
                </details>
            </div>
        </template>
    </div>
</template>

<script setup lang="ts">
import { computed, watch } from "vue";
import type {
    ClaudeChatHistory,
    ClaudePart,
    OpenAIChatHistory,
    OpenAIMessage,
    GeminiChatHistory,
    Provider,
} from "../types";
import { useLanguage } from "../composables/useLanguage";
import MarkdownText from "./MarkdownText.vue";
import MarkdownToggleButton from "./MarkdownToggleButton.vue";
import ChatContentBlockItem from "./chat/ChatContentBlockItem.vue";
import OpenAIMessageItem from "./chat/OpenAIMessageItem.vue";
import GeminiMessageItem from "./chat/GeminiMessageItem.vue";
import SystemBlock from "./chat/SystemBlock.vue";

const props = defineProps<{
    history: ClaudeChatHistory | OpenAIChatHistory | GeminiChatHistory;
    provider: Provider;
    rawStates: Record<string, boolean>;
    expandStates: Record<string, boolean>;
}>();

const emit = defineEmits<{
    stateChange: [key: string, value: boolean];
    expandChange: [key: string, value: boolean];
}>();

const { t } = useLanguage();

// 类型断言 helpers
const claudeHistory = computed(() => props.history as ClaudeChatHistory);
const openaiHistory = computed(() => props.history as OpenAIChatHistory);
const geminiHistory = computed(() => props.history as GeminiChatHistory);

const model = computed(() => {
    if ("model" in props.history && props.history.model) return props.history.model;
    return "Unknown";
});

const messageCount = computed(() => {
    if ("messages" in props.history) return props.history.messages.length;
    if ("contents" in props.history) return props.history.contents.length;
    return 0;
});

const toolCount = computed(() => {
    if ("tools" in props.history && props.history.tools) return props.history.tools.length;
    return 0;
});

// Claude: 展开所有消息的 content 块为独立记录
const claudeBlocks = computed(() => {
    if (props.provider !== "claude") return [];
    const h = claudeHistory.value;
    const blocks: { part: ClaudePart; role: "user" | "assistant"; msgIdx: number; partIdx: number; blockId: string }[] = [];
    h.messages.forEach((msg, msgIdx) => {
        msg.content.forEach((part, partIdx) => {
            blocks.push({
                part,
                role: msg.role,
                msgIdx,
                partIdx,
                blockId: `msg-${msgIdx}-p${partIdx}`,
            });
        });
    });
    return blocks;
});

// OpenAI: 分离 system 消息和其他消息
const openaiSystemMessages = computed(() => {
    if (props.provider !== "openai") return [];
    return openaiHistory.value.messages.filter(msg => msg.role === "system");
});

const openaiOtherMessages = computed(() => {
    if (props.provider !== "openai") return [];
    const h = openaiHistory.value;
    return h.messages
        .map((msg, idx) => ({ msg, originalIdx: idx }))
        .filter(item => item.msg.role !== "system");
});

// 注册所有需要跟踪的块
watch(
    () => [props.history, props.provider] as const,
    ([history, provider]) => {
        if (provider === "claude" && "messages" in history) {
            const h = history as ClaudeChatHistory;
            h.messages.forEach((msg, msgIdx) => {
                msg.content.forEach((part, partIdx) => {
                    const isTextContent = part.type === "text" &&
                        !part.text?.includes("local-command-caveat") &&
                        !part.text?.includes("local-command-stdout");
                    if (isTextContent) {
                        const blockId = `msg-${msgIdx}-p${partIdx}`;
                        if (props.rawStates[blockId] === undefined) {
                            emit("stateChange", blockId, false);
                        }
                        if (props.expandStates[blockId] === undefined) {
                            emit("expandChange", blockId, false);
                        }
                    }
                });
            });
            h.system?.forEach((_, idx) => {
                const blockId = `sys-${idx}`;
                if (props.rawStates[blockId] === undefined) {
                    emit("stateChange", blockId, false);
                }
                if (props.expandStates[blockId] === undefined) {
                    emit("expandChange", blockId, false);
                }
            });
        } else if (provider === "openai" && "messages" in history) {
            const h = history as OpenAIChatHistory;
            h.messages.forEach((msg, idx) => {
                if (msg.role !== "system" && typeof msg.content === "string" && msg.content.length > 0) {
                    const blockId = `msg-${idx}`;
                    if (props.rawStates[blockId] === undefined) {
                        emit("stateChange", blockId, false);
                    }
                    if (props.expandStates[blockId] === undefined) {
                        emit("expandChange", blockId, false);
                    }
                }
            });
            const systemMessages = h.messages.filter(msg => msg.role === "system");
            systemMessages.forEach((_, idx) => {
                const blockId = `sys-${idx}`;
                if (props.rawStates[blockId] === undefined) {
                    emit("stateChange", blockId, false);
                }
                if (props.expandStates[blockId] === undefined) {
                    emit("expandChange", blockId, false);
                }
            });
        } else if (provider === "gemini" && "contents" in history) {
            const h = history as GeminiChatHistory;
            h.contents.forEach((content, idx) => {
                const hasTextContent = content.parts.some(p => p.text && p.text.length > 0);
                if (hasTextContent) {
                    const blockId = `msg-${idx}`;
                    if (props.rawStates[blockId] === undefined) {
                        emit("stateChange", blockId, false);
                    }
                    if (props.expandStates[blockId] === undefined) {
                        emit("expandChange", blockId, false);
                    }
                }
            });
            if (h.systemInstruction) {
                const blockId = "sys-0";
                if (props.rawStates[blockId] === undefined) {
                    emit("stateChange", blockId, false);
                }
                if (props.expandStates[blockId] === undefined) {
                    emit("expandChange", blockId, false);
                }
            }
        }
    },
    { immediate: true },
);
</script>
