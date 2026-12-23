import { darkAlgorithm, lightAlgorithm, seedToken } from './algorithms';
import type { SeedToken, ResolvedMode, ThemeAlgorithm } from './algorithms';
import { componentTokens, semanticTokens } from './tokens';
import type { ComponentTokens, SemanticToken } from './tokens';

export interface ThemeConfig {
    token?: Partial<SeedToken>;
    algorithm?: ThemeAlgorithm;
    semantic?: Partial<SemanticToken>;
    components?: ComponentTokens;
}

export function mergeTheme(parent: ThemeConfig, child: ThemeConfig): ThemeConfig {
    const components = { ...parent.components };
    for (const [name, values] of Object.entries(child.components ?? {})) {
        const key = name as keyof ComponentTokens;
        components[key] = { ...components[key], ...values };
    }
    return {
        token: { ...parent.token, ...child.token },
        algorithm: child.algorithm ?? parent.algorithm,
        semantic: { ...parent.semantic, ...child.semantic },
        components,
    };
}

function kebab(name: string) {
    return name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

// Keep the public CSS names from v2, including their original word order.
function cssName(key: string) {
    const name = kebab(key)
        .replace(/^color-(primary|success|warning|error|text|border|shadow)(-|$)/, '$1-color$2')
        .replace(/^color-bg-page$/, 'bg-color')
        .replace(/^color-bg-(input|disabled|secondary)/, 'bg-color-$1')
        .replace(/^color-/, '')
        .replace(/^text-color-on-/, 'text-on-');
    return '--animal-' + name;
}

export function createTheme(mode: ResolvedMode = 'light', config: ThemeConfig = {}) {
    const seed = { ...seedToken, ...config.token };
    const algorithm = config.algorithm ?? (mode === 'dark' ? darkAlgorithm : lightAlgorithm);
    const map = algorithm(seed, mode);
    const token: SemanticToken = { ...semanticTokens(seed, map, mode === 'dark'), ...config.semantic };
    const variables: Record<string, string> = {};
    for (const [key, value] of Object.entries(token)) variables[cssName(key)] = value;
    for (const [name, fields] of Object.entries(componentTokens)) {
        const overrides: Record<string, string> = config.components?.[name as keyof ComponentTokens] ?? {};
        for (const [field, reference] of Object.entries(fields)) {
            const key = cssName(name + '-' + field);
            if (overrides[field] !== undefined) variables[key] = overrides[field];
            else if (typeof reference === 'string') variables[key] = 'var(' + cssName(reference) + ')';
            else if (mode === 'light') variables[key] = reference.light;
            else if ('darkValue' in reference) variables[key] = reference.darkValue;
            else variables[key] = 'var(' + cssName(reference.dark) + ')';
        }
    }
    return { mode, seed, map, token: Object.freeze(token), variables };
}

export type Theme = ReturnType<typeof createTheme>;

// Only cache the two built-in themes. Custom calculations are cached by a provider's
// computed ref, never shared between apps or server requests.
const builtins = new Map<ResolvedMode, Theme>();
function defaultTheme(mode: ResolvedMode) {
    if (!builtins.has(mode)) builtins.set(mode, createTheme(mode));
    return builtins.get(mode)!;
}

export function themeOverrides(mode: ResolvedMode, config?: ThemeConfig) {
    const base = defaultTheme(mode);
    if (!config) return { token: base.token, style: undefined };
    const result = createTheme(mode, config);
    const style: Record<string, string> = {};
    for (const [name, value] of Object.entries(result.variables)) {
        if (base.variables[name] !== value) style[name] = value;
    }
    return { token: result.token, style };
}
