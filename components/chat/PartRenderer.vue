<template>
    <!-- text -->
    <template v-if="part.type === 'text'">
        <div
            v-if="isCaveat"
            class="text-sm leading-relaxed mb-3 opacity-50 italic text-[11px]"
            v-html="caveatHtml"
        />
        <div
            v-else-if="isStdout"
            class="text-sm leading-relaxed mb-3 bg-[#1F2937] text-[#E5E7EB] p-2 rounded font-mono text-xs"
            v-html="stdoutHtml"
        />
        <div
            v-else
            class="mb-3"
        >
            <MarkdownText
                :content="displayText"
                :show-raw="showRaw"
            />
        </div>
    </template>

    <!-- thinking -->
    <details
        v-else-if="part.type === 'thinking'"
        class="mb-4 bg-amber-50/50 border border-amber-100 rounded-lg overflow-hidden group"
    >
        <summary class="px-4 py-2 text-[10px] font-semibold text-amber-700 uppercase tracking-wide cursor-pointer hover:bg-amber-100/50 transition-colors flex items-center justify-between">
            <span>{{ t.thinkingProcess }}</span>
            <svg
                class="w-3 h-3 group-open:rotate-180 transition-transform"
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
        <div class="px-4 py-3 text-sm text-amber-900/80 italic whitespace-pre-wrap leading-relaxed border-t border-amber-100">
            {{ part.thinking || "" }}
            <div
                v-if="part.signature"
                class="mt-2 pt-2 border-t border-amber-200/50 text-[10px] font-mono opacity-50 truncate"
            >
                SIG: {{ part.signature }}
            </div>
        </div>
    </details>

    <!-- tool_use -->
    <div
        v-else-if="part.type === 'tool_use'"
        class="mb-4 bg-indigo-50 border border-indigo-100 rounded-lg overflow-hidden"
    >
        <div class="px-4 py-2 bg-indigo-100/50 border-b border-indigo-100 flex items-center justify-between">
            <span class="text-[10px] font-semibold text-indigo-700 uppercase tracking-wide">{{ t.toolCall }}: {{ part.name }}</span>
            <span class="text-[10px] font-mono text-indigo-400">{{ part.id }}</span>
        </div>
        <div class="p-3 bg-[#1F2937]">
            <pre class="text-xs text-indigo-300 font-mono overflow-x-auto whitespace-pre-wrap">{{ formattedInput }}</pre>
        </div>
    </div>

    <!-- tool_result -->
    <div
        v-else-if="part.type === 'tool_result'"
        :class="[
            'mb-4 border rounded-lg overflow-hidden',
            part.is_error ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100',
        ]"
    >
        <div
            :class="[
                'px-4 py-2 border-b flex items-center justify-between',
                part.is_error
                    ? 'bg-red-100/50 border-red-100 text-red-700'
                    : 'bg-emerald-100/50 border-emerald-100 text-emerald-700',
            ]"
        >
            <span class="text-[10px] font-semibold uppercase tracking-wide">{{ t.toolResult }}</span>
            <span class="text-[10px] font-mono opacity-50">{{ part.tool_use_id }}</span>
        </div>
        <div class="p-4 overflow-x-auto">
            <div
                :class="[
                    'text-xs font-mono whitespace-pre-wrap leading-relaxed',
                    part.is_error ? 'text-red-600' : 'text-[#374151]',
                ]"
            >{{ toolResultContent }}</div>
        </div>
    </div>

    <!-- unknown -->
    <div
        v-else
        class="text-xs text-[#9CA3AF] italic mb-2"
    >{{ t.unknownPartType }}: {{ part.type }}</div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { ClaudePart } from "../../types";
import { useLanguage } from "../../composables/useLanguage";
import MarkdownText from "../MarkdownText.vue";

const props = defineProps<{
    part: ClaudePart;
    role: string;
    showRaw: boolean;
    partId: string;
    translatedContent?: string | null;
}>();

const { t } = useLanguage();

const originalText = computed(() => props.part.text || "");
const displayText = computed(() => props.translatedContent ?? originalText.value);

const isCaveat = computed(() => props.part.text?.includes("local-command-caveat") ?? false);
const isStdout = computed(() => props.part.text?.includes("local-command-stdout") ?? false);

const caveatHtml = computed(() => (props.part.text || "").replace(/\n/g, "<br/>"));
const stdoutHtml = computed(() => (props.part.text || "").replace(/\n/g, "<br/>"));

const formattedInput = computed(() => JSON.stringify(props.part.input, null, 2));

const toolResultContent = computed(() => {
    if (typeof props.part.content === "string") return props.part.content;
    return JSON.stringify(props.part.content, null, 2);
});
</script>
