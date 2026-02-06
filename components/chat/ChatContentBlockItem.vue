<template>
    <div :class="['flex flex-col', role === 'assistant' ? 'items-start' : 'items-end']">
        <div :class="[
            'min-w-[200px] max-w-[90%] md:max-w-[80%] rounded-lg p-5 border',
            role === 'assistant' ? 'bg-white border-[#E5E7EB]' : 'bg-[#F9FAFB] border-[#E5E7EB]',
        ]">
            <div :class="[
                'text-[10px] font-semibold uppercase tracking-wide mb-3 flex items-center justify-between',
                role === 'assistant' ? 'text-[#E42313]' : 'text-[#6B7280]',
            ]">
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-current" />
                    {{ roleDisplay }}
                </div>
                <div
                    v-if="isTextContent"
                    class="flex items-center gap-2"
                >
                    <TranslateButton
                        :content="originalContent"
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
                <PartRenderer
                    :part="displayPart"
                    :role="role"
                    :show-raw="showRaw"
                    :part-id="blockId"
                    :translated-content="isTextContent ? displayTranslatedText : undefined"
                />
                <div
                    v-if="isLongContent && !isExpanded"
                    class="absolute bottom-0 left-0 right-0 h-12 pointer-events-none"
                    :style="{ background: role === 'assistant' ? 'linear-gradient(to top, white, transparent)' : 'linear-gradient(to top, #F9FAFB, transparent)' }"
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
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import type { ClaudePart } from "../../types";
import { useLanguage } from "../../composables/useLanguage";
import MarkdownToggleButton from "../MarkdownToggleButton.vue";
import TranslateButton from "../TranslateButton.vue";
import PartRenderer from "./PartRenderer.vue";

const props = defineProps<{
    part: ClaudePart;
    role: "user" | "assistant";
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

const roleDisplay = computed(() => props.role === "assistant" ? t.value.assistant : t.value.user);

const originalContent = computed(() => props.part.text || "");

const isTextContent = computed(() =>
    props.part.type === "text" &&
    !props.part.text?.includes("local-command-caveat") &&
    !props.part.text?.includes("local-command-stdout"),
);

const MAX_CHARS = 500;
const MAX_LINES = 10;

const isLongContent = computed(() => {
    const lineCount = originalContent.value.split("\n").length;
    return isTextContent.value && (originalContent.value.length > MAX_CHARS || lineCount > MAX_LINES);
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

const displayTranslatedText = computed(() => {
    const translated = translatedContent.value;
    const original = originalContent.value;
    const content = translated ?? original;
    if (isLongContent.value && !props.isExpanded) {
        return getPreviewContent(content);
    }
    return translated;
});

const displayPart = computed(() => {
    if (isLongContent.value && !props.isExpanded) {
        const content = translatedContent.value ?? originalContent.value;
        return { ...props.part, text: getPreviewContent(content) };
    }
    return props.part;
});

const onTranslated = (text: string) => {
    translatedContent.value = text;
};

const onRestore = () => {
    translatedContent.value = null;
};
</script>
