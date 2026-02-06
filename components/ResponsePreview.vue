<template>
    <div class="space-y-5">
        <!-- Header Info -->
        <div class="grid grid-cols-2 gap-4">
            <div class="p-4 bg-white border border-[#E5E7EB] rounded-lg">
                <div class="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide mb-1">{{ t.model }}</div>
                <div class="text-sm font-semibold text-[#111827]">{{ content.model }}</div>
            </div>
            <div class="p-4 bg-white border border-[#E5E7EB] rounded-lg">
                <div class="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide mb-1">{{ t.stopReason }}</div>
                <div class="text-sm font-semibold text-[#111827] capitalize">{{ content.stopReason || "-" }}</div>
            </div>
        </div>

        <!-- Thinking Block (Claude only) -->
        <div
            v-if="content.thinking"
            class="bg-white border border-[#E5E7EB] rounded-lg overflow-hidden"
        >
            <div class="px-4 py-3 text-[10px] font-semibold uppercase tracking-wide border-b bg-amber-50 border-amber-100 text-amber-700">
                thinking
            </div>
            <div class="p-5 text-sm text-[#4B5563] whitespace-pre-wrap leading-relaxed italic">
                {{ content.thinking }}
            </div>
        </div>

        <!-- Text Content -->
        <div class="bg-white border border-[#E5E7EB] rounded-lg overflow-hidden">
            <div class="px-4 py-3 text-[10px] font-semibold uppercase tracking-wide border-b bg-[#F9FAFB] border-[#E5E7EB] text-[#6B7280] flex justify-between items-center">
                <span>text</span>
                <div class="flex items-center gap-2">
                    <TranslateButton
                        :content="content.text"
                        :is-translated="isTranslated"
                        @translated="onTranslated"
                        @restore="onRestore"
                    />
                    <MarkdownToggleButton
                        :show-raw="showRaw"
                        @toggle="emit('stateChange', blockId, !showRaw)"
                    />
                </div>
            </div>
            <div class="p-5">
                <MarkdownText
                    :content="displayContent"
                    :show-raw="showRaw"
                />
            </div>
        </div>

        <!-- Usage -->
        <div
            v-if="content.usage"
            class="bg-[#F9FAFB] rounded-lg p-5 border border-[#E5E7EB]"
        >
            <div class="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide mb-4">{{ t.tokenUsage }}</div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <!-- Claude usage -->
                <template v-if="provider === 'claude'">
                    <div>
                        <div class="text-[10px] text-[#6B7280]">{{ t.input }}</div>
                        <div class="text-2xl font-bold text-[#111827]">{{ content.usage.input_tokens }}</div>
                    </div>
                    <div>
                        <div class="text-[10px] text-[#6B7280]">{{ t.output }}</div>
                        <div class="text-2xl font-bold text-[#111827]">{{ content.usage.output_tokens }}</div>
                    </div>
                    <div>
                        <div class="text-[10px] text-[#6B7280]">{{ t.cacheRead }}</div>
                        <div class="text-2xl font-bold text-[#111827]">{{ content.usage.cache_read_input_tokens ?? 0 }}</div>
                    </div>
                    <div>
                        <div class="text-[10px] text-[#6B7280]">{{ t.cacheWrite }}</div>
                        <div class="text-2xl font-bold text-[#111827]">{{ content.usage.cache_creation_input_tokens ?? 0 }}</div>
                    </div>
                </template>
                <!-- OpenAI usage -->
                <template v-if="provider === 'openai'">
                    <div>
                        <div class="text-[10px] text-[#6B7280]">{{ t.prompt }}</div>
                        <div class="text-2xl font-bold text-[#111827]">{{ content.usage.prompt_tokens }}</div>
                    </div>
                    <div>
                        <div class="text-[10px] text-[#6B7280]">{{ t.completion }}</div>
                        <div class="text-2xl font-bold text-[#111827]">{{ content.usage.completion_tokens }}</div>
                    </div>
                    <div>
                        <div class="text-[10px] text-[#6B7280]">{{ t.total }}</div>
                        <div class="text-2xl font-bold text-[#111827]">{{ content.usage.total_tokens }}</div>
                    </div>
                </template>
                <!-- Gemini usage -->
                <template v-if="provider === 'gemini'">
                    <div>
                        <div class="text-[10px] text-[#6B7280]">{{ t.prompt }}</div>
                        <div class="text-2xl font-bold text-[#111827]">{{ content.usage.promptTokenCount }}</div>
                    </div>
                    <div>
                        <div class="text-[10px] text-[#6B7280]">{{ t.candidates }}</div>
                        <div class="text-2xl font-bold text-[#111827]">{{ content.usage.candidatesTokenCount }}</div>
                    </div>
                    <div>
                        <div class="text-[10px] text-[#6B7280]">{{ t.total }}</div>
                        <div class="text-2xl font-bold text-[#111827]">{{ content.usage.totalTokenCount }}</div>
                    </div>
                </template>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from "vue";
import type { ClaudeResponse, OpenAIResponse, GeminiResponse, Provider } from "../types";
import { useLanguage } from "../composables/useLanguage";
import MarkdownText from "./MarkdownText.vue";
import MarkdownToggleButton from "./MarkdownToggleButton.vue";
import TranslateButton from "./TranslateButton.vue";

const props = defineProps<{
    response: ClaudeResponse | OpenAIResponse | GeminiResponse;
    provider: Provider;
    rawStates: Record<string, boolean>;
}>();

const emit = defineEmits<{
    stateChange: [key: string, value: boolean];
}>();

const { t } = useLanguage();

const translatedContent = ref<string | null>(null);
const isTranslated = computed(() => translatedContent.value !== null);

const content = computed(() => {
    if (props.provider === "claude") {
        const r = props.response as ClaudeResponse;
        const textPart = r.content.find(p => p.type === "text");
        const thinkingPart = r.content.find(p => p.type === "thinking");
        return {
            text: textPart?.text || "",
            thinking: thinkingPart?.thinking,
            model: r.model,
            usage: r.usage as any,
            stopReason: r.stop_reason,
        };
    } else if (props.provider === "openai") {
        const r = props.response as OpenAIResponse;
        const message = r.choices[0]?.message;
        return {
            text: message?.content || "",
            model: r.model,
            usage: r.usage as any,
            stopReason: r.choices[0]?.finish_reason,
        };
    } else {
        const r = props.response as GeminiResponse;
        const parts = r.candidates[0]?.content?.parts || [];
        const text = parts.map(p => p.text || "").join("");
        return {
            text,
            model: r.modelVersion || "gemini",
            usage: r.usageMetadata as any,
            stopReason: r.candidates[0]?.finishReason,
        };
    }
});

const displayContent = computed(() => translatedContent.value ?? content.value.text);
const blockId = "response-text";
const showRaw = computed(() => props.rawStates[blockId] ?? false);

// 注册 rawState
watch(
    () => props.rawStates,
    (states) => {
        if (states[blockId] === undefined) {
            emit("stateChange", blockId, false);
        }
    },
    { immediate: true },
);

const onTranslated = (text: string) => {
    translatedContent.value = text;
};

const onRestore = () => {
    translatedContent.value = null;
};
</script>
