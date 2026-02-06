import { ref, computed, watchEffect, provide, inject, type InjectionKey, type Ref, type ComputedRef } from "vue";
import { type Language, translations, getTranslation } from "../i18n";

type Translations = typeof translations.en;

interface LanguageContext {
    lang: Ref<Language>;
    t: ComputedRef<Translations>;
    toggleLang: () => void;
}

const languageKey: InjectionKey<LanguageContext> = Symbol("language");

export function useLanguageProvider(): LanguageContext {
    const lang = ref<Language>("zh");

    const t = computed(() => getTranslation(lang.value));

    const toggleLang = () => {
        lang.value = lang.value === "en" ? "zh" : "en";
    };

    // 切换语言时更新网页标题
    watchEffect(() => {
        document.title = t.value.title;
    });

    const context: LanguageContext = { lang, t, toggleLang };
    provide(languageKey, context);

    return context;
}

export function useLanguage(): LanguageContext {
    const context = inject(languageKey);
    if (!context) {
        throw new Error("useLanguage must be used within a component that called useLanguageProvider");
    }
    return context;
}
