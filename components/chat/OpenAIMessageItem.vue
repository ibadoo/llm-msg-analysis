<template>
    <div :class="['flex flex-col', msg.role === 'user' ? 'items-end' : 'items-start']">
        <div :class="['min-w-[200px] max-w-[90%] md:max-w-[80%] rounded-lg p-5 border', roleStyle.bg]">
            <div :class="['text-[10px] font-semibold uppercase tracking-wide mb-3 flex items-center justify-between', roleStyle.text]">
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
                <div
                    v-if="hasTextContent"
                    class="mb-3"
                >
                    <MarkdownText
                        :content="displayContent"
                        :show-raw="showRaw"
                    />
                </div>
                <div
                    v-for="(tc, tcIdx) in msg.tool_calls"
                    :key="tcIdx"
                    class="mb-4 bg-indigo-50 border border-indigo-100 rounded-lg overflow-hidden"
                >
                    <div class="px-4 py-2 bg-indigo-100/50 border-b border-indigo-100 flex items-center justify-between">
                        <span class="text-[10px] font-semibold text-indigo-700 uppercase tracking-wide">{{ t.toolCall }}: {{ tc.function.name }}</span>
                        <span class="text-[10px] font-mono text-indigo-400">{{ tc.id }}</span>
                    </div>
                    <div class="p-3 bg-[#1F2937]">
                        <pre class="text-xs text-indigo-300 font-mono overflow-x-auto whitespace-pre-wrap">{{ tc.function.arguments }}</pre>
                    </div>
                </div>
                <div
                    v-if="msg.role === 'tool'"
                    class="text-[10px] font-mono text-[#9CA3AF] mb-2"
                >tool_call_id: {{ msg.tool_call_id }}</div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import type { OpenAIMessage } from "../../types";
import { useLanguage } from "../../composables/useLanguage";
import MarkdownText from "../MarkdownText.vue";
import MarkdownToggleButton from "../MarkdownToggleButton.vue";
import TranslateButton from "../TranslateButton.vue";

const props = defineProps<{
    msg: OpenAIMessage;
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

const getTextContent = (content: any): string => {
    if (typeof content === "string") return content;
    if (content === null || content === undefined) return "";
    if (Array.isArray(content)) {
        return content
            .filter((item: any) => item.type === "text" && item.text)
            .map((item: any) => item.text)
            .join("\n");
    }
    return JSON.stringify(content);
};

const originalContent = computed(() => getTextContent(props.msg.content));
const displayContent = computed(() => translatedContent.value ?? originalContent.value);
const hasTextContent = computed(() => originalContent.value.length > 0);

const roleDisplay = computed(() => {
    if (props.msg.role === "assistant") return t.value.assistant;
    if (props.msg.role === "user") return t.value.user;
    return props.msg.role;
});

const roleStyle = computed(() => {
    switch (props.msg.role) {
        case "assistant": return { bg: "bg-white border-[#E5E7EB]", text: "text-[#10B981]" };
        case "user": return { bg: "bg-[#F9FAFB] border-[#E5E7EB]", text: "text-[#6B7280]" };
        case "system": return { bg: "bg-amber-50 border-amber-200", text: "text-amber-600" };
        case "tool": return { bg: "bg-indigo-50 border-indigo-200", text: "text-indigo-500" };
        default: return { bg: "bg-white border-[#E5E7EB]", text: "text-[#6B7280]" };
    }
});

const onTranslated = (text: string) => {
    translatedContent.value = text;
};

const onRestore = () => {
    translatedContent.value = null;
};
</script>
