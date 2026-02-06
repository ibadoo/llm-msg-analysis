<template>
    <div
        v-if="!state.model && state.blocks.length === 0"
        class="h-full flex items-center justify-center text-[#9CA3AF] italic"
    >
        {{ t.pasteToSee }}
    </div>
    <div
        v-else
        class="space-y-5"
    >
        <!-- Header Info -->
        <div class="grid grid-cols-2 gap-4">
            <div class="p-4 bg-white border border-[#E5E7EB] rounded-lg">
                <div class="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide mb-1">{{ t.model }}</div>
                <div class="text-sm font-semibold text-[#111827]">{{ state.model || "Unknown" }}</div>
            </div>
            <div class="p-4 bg-white border border-[#E5E7EB] rounded-lg">
                <div class="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide mb-1">{{ t.stopReason }}</div>
                <div class="text-sm font-semibold text-[#111827] capitalize">{{ state.stop_reason || t.streaming }}</div>
            </div>
        </div>

        <!-- Content Blocks -->
        <div class="space-y-4">
            <ContentBlockItem
                v-for="(block, idx) in state.blocks"
                :key="idx"
                :block="block"
                :idx="idx"
                :block-id="`sse-block-${idx}`"
                :show-raw="rawStates[`sse-block-${idx}`] ?? false"
                :is-expanded="expandStates[`sse-block-${idx}`] ?? false"
                @toggle="$emit('stateChange', `sse-block-${idx}`, !(rawStates[`sse-block-${idx}`] ?? false))"
                @expand-toggle="$emit('expandChange', `sse-block-${idx}`, !(expandStates[`sse-block-${idx}`] ?? false))"
            />
        </div>

        <!-- Usage -->
        <div
            v-if="state.usage"
            class="bg-[#F9FAFB] rounded-lg p-5 border border-[#E5E7EB]"
        >
            <div class="text-[10px] font-semibold text-[#9CA3AF] uppercase tracking-wide mb-4">{{ t.tokenUsage }}</div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                    <div class="text-[10px] text-[#6B7280]">{{ t.input }}</div>
                    <div class="text-2xl font-bold text-[#111827]">{{ state.usage.input_tokens }}</div>
                </div>
                <div>
                    <div class="text-[10px] text-[#6B7280]">{{ t.output }}</div>
                    <div class="text-2xl font-bold text-[#111827]">{{ state.usage.output_tokens }}</div>
                </div>
                <div v-if="state.usage.cache_read_input_tokens !== undefined">
                    <div class="text-[10px] text-[#6B7280]">{{ t.cacheRead }}</div>
                    <div class="text-2xl font-bold text-[#111827]">{{ state.usage.cache_read_input_tokens }}</div>
                </div>
                <div v-if="state.usage.cache_creation_input_tokens !== undefined">
                    <div class="text-[10px] text-[#6B7280]">{{ t.cacheWrite }}</div>
                    <div class="text-2xl font-bold text-[#111827]">{{ state.usage.cache_creation_input_tokens }}</div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { watch } from "vue";
import type { MessageState } from "../types";
import { useLanguage } from "../composables/useLanguage";
import ContentBlockItem from "./ContentBlockItem.vue";

const props = defineProps<{
    state: MessageState;
    rawStates: Record<string, boolean>;
    expandStates: Record<string, boolean>;
}>();

const emit = defineEmits<{
    stateChange: [key: string, value: boolean];
    expandChange: [key: string, value: boolean];
}>();

const { t } = useLanguage();

// 注册所有 text/thinking 类型的块
watch(
    () => props.state.blocks,
    (blocks) => {
        blocks.forEach((block, idx) => {
            if (block.type === "text" || block.type === "thinking") {
                const blockId = `sse-block-${idx}`;
                if (props.rawStates[blockId] === undefined) {
                    emit("stateChange", blockId, false);
                }
                if (props.expandStates[blockId] === undefined) {
                    emit("expandChange", blockId, false);
                }
            }
        });
    },
    { immediate: true },
);
</script>
