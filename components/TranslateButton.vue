<template>
    <button
        :disabled="loading"
        :class="[
            'px-1 py-px text-[8px] rounded transition-colors opacity-40 hover:opacity-80',
            isTranslated ? 'text-green-500' : 'text-slate-400',
            loading ? 'animate-pulse' : '',
            className,
        ]"
        :title="isTranslated ? '恢复原文' : '翻译 (中↔英)'"
        @click="handleTranslate"
    >
        {{ loading ? "..." : isTranslated ? "译" : "TR" }}
    </button>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { translateText, getSmartTargetLang } from "../utils/translate";

const props = withDefaults(defineProps<{
    content: string;
    isTranslated: boolean;
    className?: string;
}>(), {
    className: "",
});

const emit = defineEmits<{
    translated: [text: string];
    restore: [];
}>();

const loading = ref(false);

const handleTranslate = async () => {
    if (props.isTranslated) {
        emit("restore");
        return;
    }

    loading.value = true;
    try {
        const targetLang = getSmartTargetLang(props.content);
        const translated = await translateText(props.content, targetLang);
        emit("translated", translated);
    } catch (error) {
        console.error("Translation failed:", error);
    } finally {
        loading.value = false;
    }
};
</script>
