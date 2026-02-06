<template>
    <button
        :class="[
            'px-1 py-px text-[8px] rounded transition-colors opacity-40 hover:opacity-80',
            showRaw ? 'text-indigo-400' : 'text-slate-400',
            className,
        ]"
        :title="showRaw ? '切换到 Markdown 渲染' : '切换到原始文本'"
        @click="emit('toggle')"
    >
        {{ showRaw ? "RAW" : "MD" }}
    </button>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
    showRaw: boolean;
    className?: string;
}>(), {
    className: "",
});

const emit = defineEmits<{
    toggle: [];
}>();
</script>
