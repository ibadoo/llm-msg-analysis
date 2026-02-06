<template>
    <div>
        <button
            :class="[
                'w-full flex items-center gap-2 px-3 py-2.5 rounded-md transition-colors text-left',
                isSelected
                    ? 'bg-[#F0F9FF] border border-[#3B82F6]'
                    : 'bg-white border border-[#E8E8E8] hover:border-[#D1D5DB]',
            ]"
            @click="isOpen = !isOpen"
        >
            <span :class="['w-2 h-2 rounded-full flex-shrink-0', eventDotColor]" />
            <span :class="['text-xs font-medium truncate', isSelected ? 'text-[#1E40AF]' : 'text-[#1F2937]']">
                {{ event.event }}
            </span>
        </button>

        <div v-if="isOpen" class="mt-1 p-3 bg-[#1F2937] rounded-md overflow-x-auto">
            <pre class="text-[11px] text-[#10B981] font-mono">{{ formattedData }}</pre>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import type { SSEEvent } from "../types";

const props = defineProps<{
    event: SSEEvent;
}>();

const isOpen = ref(false);

const isSelected = computed(() => props.event.event === "content_block_delta");

const eventDotColor = computed(() => {
    switch (props.event.event) {
        case "message_start": return "bg-[#10B981]";
        case "content_block_start": return "bg-[#3B82F6]";
        case "content_block_delta": return "bg-[#3B82F6]";
        case "content_block_stop": return "bg-[#8B5CF6]";
        case "message_delta": return "bg-[#F59E0B]";
        case "message_stop": return "bg-[#EF4444]";
        case "ping": return "bg-gray-400";
        default: return "bg-gray-400";
    }
});

const formattedData = computed(() =>
    JSON.stringify(props.event.parsedData || props.event.data, null, 2)
);
</script>
