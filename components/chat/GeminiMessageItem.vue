<template>
    <div :class="['flex flex-col', content.role === 'user' ? 'items-end' : 'items-start']">
        <div :class="[
            'min-w-[200px] max-w-[90%] md:max-w-[80%] rounded-lg p-5 border',
            content.role === 'model' ? 'bg-white border-[#E5E7EB]' : 'bg-[#F9FAFB] border-[#E5E7EB]',
        ]">
            <div :class="[
                'text-[10px] font-semibold uppercase tracking-wide mb-3 flex items-center justify-between',
                content.role === 'model' ? 'text-[#3B82F6]' : 'text-[#6B7280]',
            ]">
                <div class="flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-current" />
                    {{ roleDisplay }}
                </div>
                <div
                    v-if="hasTextContent"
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

            <div>
                <GeminiPartRenderer
                    v-for="(part, pIdx) in content.parts"
                    :key="pIdx"
                    :part="part"
                    :show-raw="showRaw"
                    :part-id="`${blockId}-p${pIdx}`"
                    :translated-content="part.text ? translatedContent : undefined"
                />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import type { GeminiContent } from "../../types";
import { useLanguage } from "../../composables/useLanguage";
import MarkdownToggleButton from "../MarkdownToggleButton.vue";
import TranslateButton from "../TranslateButton.vue";
import GeminiPartRenderer from "./GeminiPartRenderer.vue";

const props = defineProps<{
    content: GeminiContent;
    idx: number;
    blockId: string;
    showRaw: boolean;
}>();

defineEmits<{
    toggle: [];
}>();

const { t } = useLanguage();

const translatedContent = ref<string | null>(null);
const isTranslated = computed(() => translatedContent.value !== null);

const hasTextContent = computed(() => props.content.parts.some(p => p.text && p.text.length > 0));
const roleDisplay = computed(() => props.content.role === "model" ? t.value.assistant : t.value.user);

const firstTextPart = computed(() => props.content.parts.find(p => p.text && p.text.length > 0));
const originalContent = computed(() => firstTextPart.value?.text || "");

const onTranslated = (text: string) => {
    translatedContent.value = text;
};

const onRestore = () => {
    translatedContent.value = null;
};
</script>
