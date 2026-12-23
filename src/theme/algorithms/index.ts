import { generatePalette } from './palette';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedMode = Exclude<ThemeMode, 'system'>;

const defaults = {
    colorPrimary: '#19c8b9',
    colorSuccess: '#6fba2c',
    colorWarning: '#f5c31c',
    colorError: '#e05a5a',
    colorCream: '#f8f8f0',
    colorBrown: '#794f27',
    colorForest: '#88c9a1',
    borderRadius: 18,
    fontSize: 14,
};
export type SeedToken = typeof defaults;
export const seedToken = Object.freeze(defaults);

function accent(color: string, dark: boolean) {
    const scale = generatePalette(color);
    return {
        scale,
        base: dark ? scale[3] : color,
        hover: dark ? scale[2] : scale[3],
        active: dark ? scale[4] : scale[5],
        subtle: dark ? scale[9] : scale[0],
        text: dark ? scale[2] : scale[7],
    };
}

function derive(seed: SeedToken, dark: boolean) {
    return {
        primary: accent(seed.colorPrimary, dark),
        success: accent(seed.colorSuccess, dark),
        warning: accent(seed.colorWarning, dark),
        error: accent(seed.colorError, dark),
        page: dark ? '#26221d' : seed.colorCream,
        canvas: dark ? '#1c2a24' : seed.colorForest,
        text: dark ? '#f0e6d2' : seed.colorBrown,
        container: dark ? '#40382f' : '#f7f3df',
        elevated: dark ? '#4b4035' : '#fffdf5',
        input: dark ? '#211e1a' : '#fffbe7',
    };
}
export type MapToken = ReturnType<typeof derive>;
export type ThemeAlgorithm = (seed: SeedToken, mode: ResolvedMode) => MapToken;

export function darkAlgorithm(seed: SeedToken) {
    return derive(seed, true);
}
export function lightAlgorithm(seed: SeedToken) {
    const map = derive(seed, false);
    // Preserve the original hand-tuned palette for unmodified brand colors.
    if (seed.colorPrimary === seedToken.colorPrimary)
        Object.assign(map.primary, { hover: '#3dd4c6', active: '#50b9ab', subtle: '#e6f9f6' });
    if (seed.colorSuccess === seedToken.colorSuccess)
        Object.assign(map.success, { hover: '#85cc45', active: '#5a9e1e' });
    if (seed.colorWarning === seedToken.colorWarning)
        Object.assign(map.warning, { hover: '#f7d04a', active: '#dba90e' });
    if (seed.colorError === seedToken.colorError) Object.assign(map.error, { hover: '#e87878', active: '#c94444' });
    return map;
}
