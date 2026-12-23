import { computed, inject, onMounted, provide, ref, watch, watchEffect, type Ref } from 'vue';
import type { ThemeMode } from './algorithms';
import { themeKey, type ThemeContext, type ThemeController } from './context';
import { mergeTheme, themeOverrides, type ThemeConfig } from './createTheme';

export interface ThemeOptions {
    /** Opt in to localStorage. Without a key, no preference is read or written. */
    storageKey?: string;
}

function parseMode(value?: string | null) {
    return value === 'light' || value === 'dark' || value === 'system' ? value : undefined;
}

function createController(
    options: ThemeOptions,
    selection: Ref<ThemeMode | undefined>,
    parent?: ThemeContext,
    global = false,
    getTheme?: () => ThemeConfig | undefined
): ThemeContext {
    const mounted = ref(false);
    const systemDark = ref(false);
    const inherited = ref<ThemeMode>('light');
    const mode = computed(() => selection.value ?? parent?.controller.mode.value ?? inherited.value);
    const resolvedMode = computed(() => (mode.value === 'system' ? (systemDark.value ? 'dark' : 'light') : mode.value));
    const isDark = computed(() => resolvedMode.value === 'dark');

    function setMode(next: ThemeMode) {
        selection.value = next;
        if (typeof window === 'undefined') return;
        if (global) document.documentElement.dataset.theme = next;
    }
    watch(
        selection,
        (next, previous) => {
            // Reading the initial document theme is not a user preference.
            if (!mounted.value || !options.storageKey || !next || (global && previous === undefined)) return;
            try {
                window.localStorage.setItem(options.storageKey, next);
            } catch {
                /* Storage may be blocked. */
            }
        },
        { flush: 'sync' }
    );

    function toggleMode() {
        setMode(isDark.value ? 'light' : 'dark');
    }

    onMounted(() => {
        if (!selection.value && options.storageKey) {
            try {
                const saved = parseMode(window.localStorage.getItem(options.storageKey));
                if (saved) setMode(saved);
            } catch {
                /* Keep the existing theme when storage is blocked. */
            }
        }
        mounted.value = true;
    });
    watchEffect(
        (cleanup) => {
            if (!mounted.value || parent || (!global && selection.value !== undefined)) return;
            const root = document.documentElement;
            const syncRoot = () => {
                const rootMode = parseMode(root.dataset.theme) ?? 'light';
                if (global) selection.value = rootMode;
                else inherited.value = rootMode;
            };
            syncRoot();
            const observer = new MutationObserver(syncRoot);
            observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
            cleanup(() => observer.disconnect());
        },
        { flush: 'sync' }
    );
    watchEffect(
        (cleanup) => {
            if (!mounted.value || mode.value !== 'system' || !window.matchMedia) return;
            const media = window.matchMedia('(prefers-color-scheme: dark)');
            const sync = () => {
                systemDark.value = media.matches;
            };
            sync();
            media.addEventListener('change', sync);
            cleanup(() => media.removeEventListener('change', sync));
        },
        { flush: 'sync' }
    );

    const config = computed(() => {
        const ancestor = parent?.config.value;
        const local = getTheme?.();
        return local && ancestor ? mergeTheme(ancestor, local) : (local ?? ancestor);
    });
    const theme = computed(() => themeOverrides(resolvedMode.value, config.value));
    const token = computed(() => theme.value.token);
    const scope = computed(() => ({
        'data-animal-theme': mode.value,
        style: theme.value.style,
    }));
    return { controller: { mode, resolvedMode, isDark, token, setMode, toggleMode }, config, scope };
}

export function provideTheme(options: ThemeOptions & { theme?: ThemeConfig }, selection: Ref<ThemeMode | undefined>) {
    const parent = inject(themeKey, undefined);
    const context = createController(options, selection, parent, false, () => options.theme);
    provide(themeKey, context);
    return context.scope;
}

/** Inside a provider, control its scope. Otherwise, control the document theme. */
export function useTheme(options: ThemeOptions = {}): ThemeController {
    return inject(themeKey, undefined)?.controller ?? createController(options, ref(), undefined, true).controller;
}
