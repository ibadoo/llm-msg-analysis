<script setup lang="ts">
import { useLanguage } from "../composables/useLanguage";

const { lang, toggleLang } = useLanguage();
</script>

<template>
    <button
        @click="toggleLang"
        class="px-2 py-1 text-[10px] font-medium rounded transition-colors bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200"
        :title="lang === 'en' ? 'Switch to 中文' : 'Switch to English'"
    >
        {{ lang === "en" ? "EN" : "中文" }}
    </button>
</template>
