<template>
    <div class="bg-white border border-[#E5E7EB] rounded-lg overflow-hidden">
        <div
            :class="[
                'px-4 py-3 text-[10px] font-semibold uppercase tracking-wide border-b flex justify-between items-center',
                headerClass,
            ]"
        >
            <span>{{ block.type }} {{ t.block }} #{{ idx }}</span>
            <div class="flex items-center gap-2">
                <span
                    v-if="block.name"
                    class="font-mono normal-case text-xs"
                >{{ block.name }}</span>
                <template v-if="block.type === 'text' || block.type === 'thinking'">
                    <TranslateButton
                        :content="originalContent"
                        :is-translated="isTranslated"
                        @translated="onTranslated"
                        @restore="onRestore"
                    />
                    <MarkdownToggleButton
                        v-if="block.type === 'text'"
                        :show-raw="showRaw"
                        @toggle="$emit('toggle')"
                    />
                </template>
            </div>
        </div>

        <div class="p-5">
            <div :class="isLongContent && !isExpanded ? 'relative' : ''">
                <div
                    v-if="block.type === 'thinking'"
                    class="text-sm text-[#4B5563] whitespace-pre-wrap leading-relaxed italic"
                >{{ shownContent }}</div>

                <MarkdownText
                    v-if="block.type === 'text'"
                    :content="shownContent"
                    :show-raw="showRaw"
                />

                <div
                    v-if="block.type === 'tool_use'"
                    class="space-y-2"
                >
                    <div class="text-[10px] text-[#9CA3AF] font-semibold uppercase">{{ t.arguments }}</div>
                    <div class="bg-[#1F2937] rounded-md p-3 overflow-x-auto">
                        <pre class="text-xs text-indigo-300 font-mono whitespace-pre-wrap">{{ block.input || '{}' }}</pre>
                    </div>
                </div>

                <div
                    v-if="isLongContent && !isExpanded"
                    class="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-white to-transparent pointer-events-none"
                />
            </div>

            <div
                v-if="isLongContent"
                class="flex justify-end mt-3"
            >
                <button
                    class="text-[11px] font-medium text-[#E42313] hover:text-[#B91C1C] transition-colors flex items-center gap-1"
                    @click="$emit('expandToggle')"
                >
                    <svg
                        class="w-3 h-3"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            v-if="isExpanded"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M5 15l7-7 7 7"
                        />
                        <path
                            v-else
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M19 9l-7 7-7-7"
                        />
                    </svg>
                    {{ isExpanded ? t.collapse : t.expand }}
                </button>
            </div>

            <div
                v-if="block.signature"
                class="mt-4 pt-4 border-t border-[#E5E7EB]"
            >
                <div class="text-[10px] text-[#9CA3AF] font-semibold uppercase mb-1">{{ t.signature }}</div>
                <div class="text-[10px] font-mono text-[#9CA3AF] truncate">{{ block.signature }}</div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import type { ContentBlock } from "../types";
import { useLanguage } from "../composables/useLanguage";
import MarkdownText from "./MarkdownText.vue";
import MarkdownToggleButton from "./MarkdownToggleButton.vue";
import TranslateButton from "./TranslateButton.vue";

const props = defineProps<{
    block: ContentBlock;
    idx: number;
    blockId: string;
    showRaw: boolean;
    isExpanded: boolean;
}>();

defineEmits<{
    toggle: [];
    expandToggle: [];
}>();

const { t } = useLanguage();

const translatedContent = ref<string | null>(null);
const originalContent = computed(() => props.block.content || "");

const displayContent = computed(() => translatedContent.value ?? (props.block.content || ""));
const isTranslated = computed(() => translatedContent.value !== null);

const MAX_CHARS = 500;
const MAX_LINES = 10;

const isLongContent = computed(() => {
    const contentStr = displayContent.value;
    const lineCount = contentStr.split("\n").length;
    return (props.block.type === "text" || props.block.type === "thinking") &&
        (contentStr.length > MAX_CHARS || lineCount > MAX_LINES);
});

const getPreviewContent = (content: string): string => {
    const lines = content.split("\n");
    if (lines.length > MAX_LINES) {
        return lines.slice(0, MAX_LINES).join("\n") + "\n...";
    }
    if (content.length > MAX_CHARS) {
        return content.slice(0, MAX_CHARS) + "...";
    }
    return content;
};

const shownContent = computed(() => {
    const contentStr = displayContent.value;
    return isLongContent.value && !props.isExpanded ? getPreviewContent(contentStr) : contentStr;
});

const headerClass = computed(() => {
    if (props.block.type === "thinking") return "bg-amber-50 border-amber-100 text-amber-700";
    if (props.block.type === "tool_use") return "bg-indigo-50 border-indigo-100 text-indigo-700";
    return "bg-[#F9FAFB] border-[#E5E7EB] text-[#6B7280]";
});

const onTranslated = (text: string) => {
    translatedContent.value = text;
};

const onRestore = () => {
    translatedContent.value = null;
};
</script>
