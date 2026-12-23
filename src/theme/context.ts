import { computed, inject, type ComputedRef, type InjectionKey } from 'vue';
import type { ResolvedMode, ThemeMode } from './algorithms';
import type { ThemeConfig } from './createTheme';
import type { SemanticToken } from './tokens';

export interface ThemeController {
    mode: ComputedRef<ThemeMode>;
    resolvedMode: ComputedRef<ResolvedMode>;
    isDark: ComputedRef<boolean>;
    token: ComputedRef<Readonly<SemanticToken>>;
    setMode: (mode: ThemeMode) => void;
    toggleMode: () => void;
}

export interface ThemeContext {
    controller: ThemeController;
    config: ComputedRef<ThemeConfig | undefined>;
    scope: ComputedRef<{
        'data-animal-theme': ThemeMode;
        style?: Record<string, string>;
    }>;
}

export const themeKey: InjectionKey<ThemeContext> = Symbol('animal-theme');

// Teleport preserves Vue injection but leaves the CSS inheritance tree.
export function useThemeScope() {
    const context = inject(themeKey, null);
    return computed(() => context?.scope.value);
}
