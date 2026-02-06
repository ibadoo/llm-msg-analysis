<template>
    <div
        v-if="part.text"
        class="mb-3"
    >
        <MarkdownText
            :content="displayText"
            :show-raw="showRaw"
        />
    </div>

    <div
        v-else-if="part.functionCall"
        class="mb-4 bg-blue-50 border border-blue-100 rounded-lg overflow-hidden"
    >
        <div class="px-4 py-2 bg-blue-100/50 border-b border-blue-100">
            <span class="text-[10px] font-semibold text-blue-700 uppercase tracking-wide">{{ t.toolCall }}: {{ part.functionCall.name }}</span>
        </div>
        <div class="p-3 bg-[#1F2937]">
            <pre class="text-xs text-blue-300 font-mono overflow-x-auto whitespace-pre-wrap">{{ formattedArgs }}</pre>
        </div>
    </div>

    <div
        v-else-if="part.functionResponse"
        class="mb-4 bg-emerald-50 border border-emerald-100 rounded-lg overflow-hidden"
    >
        <div class="px-4 py-2 bg-emerald-100/50 border-b border-emerald-100">
            <span class="text-[10px] font-semibold text-emerald-700 uppercase tracking-wide">{{ t.toolResult }}: {{ part.functionResponse.name }}</span>
        </div>
        <div class="p-3 bg-[#1F2937]">
            <pre class="text-xs text-emerald-300 font-mono overflow-x-auto whitespace-pre-wrap">{{ formattedResponse }}</pre>
        </div>
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { GeminiPart } from "../../types";
import { useLanguage } from "../../composables/useLanguage";
import MarkdownText from "../MarkdownText.vue";

const props = defineProps<{
    part: GeminiPart;
    showRaw: boolean;
    partId: string;
    translatedContent?: string | null;
}>();

const { t } = useLanguage();

const originalText = computed(() => props.part.text || "");
const displayText = computed(() => props.translatedContent ?? originalText.value);

const formattedArgs = computed(() => JSON.stringify(props.part.functionCall?.args, null, 2));
const formattedResponse = computed(() => JSON.stringify(props.part.functionResponse?.response, null, 2));
</script>
