<template>
    <div class="bg-[#F9FAFB] border border-[#E5E7EB] rounded-lg p-4 text-sm text-[#4B5563] leading-relaxed">
        <div class="flex items-center justify-between mb-2">
            <div class="text-[10px] font-semibold text-[#9CA3AF] uppercase">{{ t.block }} {{ index + 1 }} ({{ item.type }})</div>
            <div class="flex items-center gap-2">
                <TranslateButton
                    :content="content"
                    :is-translated="isTranslated"
                    @translated="onTranslated"
                    @restore="onRestore"
                />
                <MarkdownToggleButton
                    :show-raw="showRaw"
                    @toggle="$emit('toggle')"
                />
            </div>
        </div>
        <div :class="isLongContent && !isExpanded ? 'relative' : ''">
            <MarkdownText
                :content="displayContent"
                :show-raw="showRaw"
            />
            <div
                v-if="isLongContent && !isExpanded"
                class="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#F9FAFB] to-transparent pointer-events-none"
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
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useLanguage } from "../../composables/useLanguage";
import MarkdownText from "../MarkdownText.vue";
import MarkdownToggleButton from "../MarkdownToggleButton.vue";
import TranslateButton from "../TranslateButton.vue";

const props = defineProps<{
    item: any;
    index: number;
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
const isTranslated = computed(() => translatedContent.value !== null);

const content = computed(() => props.item.text || JSON.stringify(props.item));

const MAX_CHARS = 500;
const MAX_LINES = 10;

const isLongContent = computed(() => {
    const lineCount = content.value.split("\n").length;
    return content.value.length > MAX_CHARS || lineCount > MAX_LINES;
});

const getPreviewContent = (text: string): string => {
    const lines = text.split("\n");
    if (lines.length > MAX_LINES) {
        return lines.slice(0, MAX_LINES).join("\n") + "\n...";
    }
    if (text.length > MAX_CHARS) {
        return text.slice(0, MAX_CHARS) + "...";
    }
    return text;
};

const actualContent = computed(() => translatedContent.value ?? content.value);
const displayContent = computed(() =>
    isLongContent.value && !props.isExpanded ? getPreviewContent(actualContent.value) : actualContent.value,
);

const onTranslated = (text: string) => {
    translatedContent.value = text;
};

const onRestore = () => {
    translatedContent.value = null;
};
</script>
