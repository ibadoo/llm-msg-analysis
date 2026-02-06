<template>
    <div :class="className">
        <pre
            v-if="showRaw"
            class="text-sm text-slate-800 whitespace-pre-wrap leading-relaxed font-mono bg-slate-50 p-3 rounded-lg overflow-x-auto"
        >{{ content }}</pre>
        <div
            v-else
            class="prose prose-sm prose-slate max-w-none prose-headings:font-semibold prose-headings:text-slate-800 prose-p:text-slate-700 prose-p:leading-relaxed prose-code:bg-slate-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:font-mono prose-code:text-indigo-600 prose-code:before:content-none prose-code:after:content-none prose-pre:bg-slate-900 prose-pre:text-slate-100 prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5 prose-blockquote:border-l-indigo-300 prose-blockquote:text-slate-600 prose-hr:border-slate-200"
            v-html="renderedContent"
        />
    </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import MarkdownIt from "markdown-it";

const md = new MarkdownIt();

const props = withDefaults(defineProps<{
    content: string;
    showRaw: boolean;
    className?: string;
}>(), {
    className: "",
});

const renderedContent = computed(() => md.render(props.content));
</script>
