import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createTheme, contrastRatio, generatePalette, darkAlgorithm } from './index';
import { componentTokens } from './tokens';
import { themeStyles } from '../../scripts/themeStyles';

describe('Theme engine', () => {
    it('generates a hue-preserving ten-step palette in sRGB', () => {
        for (const base of ['#19c8b9', '#000', '#fff', '#f00', '#00f']) {
            const palette = generatePalette(base);
            expect(palette).toHaveLength(10);
            palette.forEach((color, index) => {
                expect(color).toMatch(/^#[a-f0-9]{6}$/);
                if (index)
                    expect(contrastRatio(color, '#fff')).toBeGreaterThan(contrastRatio(palette[index - 1], '#fff'));
            });
        }
        expect(() => generatePalette('invalid')).toThrow(TypeError);
        expect(contrastRatio('#000', '#fff')).toBeCloseTo(21);
    });

    it('ships up-to-date CSS for the root, nested and system themes', () => {
        const css = readFileSync(resolve('src/styles/themes/default.css'), 'utf8');
        expect(css).toBe(themeStyles());
        expect(css).toContain('@media (prefers-color-scheme: dark)');
    });

    it.each(['light', 'dark'] as const)('has complete %s component aliases', (mode) => {
        const { variables, token } = createTheme(mode);
        const componentCount = Object.values(componentTokens).reduce((n, t) => n + Object.keys(t).length, 0);
        expect(Object.keys(variables)).toHaveLength(Object.keys(token).length + componentCount);
        for (const [key, value] of Object.entries(variables)) {
            if (value.startsWith('var(')) {
                const target = value.slice(4, -1);
                expect(target).not.toBe(key);
                expect(variables[target]).toBeTruthy();
            }
        }
    });

    it.each(['light', 'dark'] as const)('keeps the %s action colors independent of the brand accent', (mode) => {
        const { variables, token } = createTheme(mode, { token: { colorPrimary: '#52c5ac' } });
        expect(variables['--animal-button-primary-bg']).toBe('var(--animal-bg-action)');
        expect(variables['--animal-upload-trigger-bg']).toBe(variables['--animal-button-primary-bg']);
        expect(variables['--animal-upload-color']).toBe(variables['--animal-button-primary-color']);
        expect(token.colorBgAction).toBe(mode === 'light' ? '#f8f8f0' : '#544634');
    });

    it('keeps all original public Less values and component-specific light colors', () => {
        // Captured from the pre-refactor Less output, independent of the theme generator.
        const original = JSON.parse(readFileSync(resolve('src/theme/light-baseline.json'), 'utf8'));
        const { variables } = createTheme();
        expect(createTheme('light').variables).toEqual(variables);
        expect(variables).toMatchObject(original);
        expect(variables).toMatchObject({
            '--animal-text-on-primary': '#fff',
            '--animal-text-on-accent': '#fff',
            '--animal-text-on-yellow': '#725d42',
            '--animal-text-on-lime': '#3d5a1a',
            '--animal-button-text-active': 'var(--animal-primary-color-active)',
            '--animal-button-border-color': 'var(--animal-border-color)',
            '--animal-button-border-hover': 'var(--animal-primary-color)',
            '--animal-button-border-active': 'var(--animal-primary-color-active)',
            '--animal-button-loading-bg': '#0ec4b6',
            '--animal-input-placeholder': '#c4b89e',
            '--animal-input-outline': 'none',
            '--animal-input-outline-offset': '0px',
            '--animal-input-focus-outline': 'none',
            '--animal-input-focus-offset': '0px',
            '--animal-drawer-mask': 'rgba(0,0,0,.18)',
            '--animal-tabs-active-bg': '#0cc0b5',
            '--animal-tabs-active-color': '#fff9e3',
            '--animal-switch-checked-track': '#86d67a',
            '--animal-switch-checked-hover': '#7ccc70',
            '--animal-notification-info-bg': '#ecf9f6',
            '--animal-table-row-hover': '#d6f0ea',
            '--animal-tag-text': '#8f734f',
            '--animal-progress-fill-end': '#14b6a8',
            '--animal-progress-scene-label-bg': 'transparent',
            '--animal-progress-scene-label-radius': '0px',
            '--animal-progress-scene-label-shadow': 'none',
            '--animal-chart-label-stroke': 'none',
            '--animal-tooltip-border-color': '#c4b89e',
            '--animal-bg-container': '#f7f3df',
            '--animal-title-tab-color': 'var(--animal-text-color)',
            '--animal-rate-face-color': 'var(--animal-text-color)',
            '--animal-text-color-subtle': '#c4b89e',
            '--animal-count-up-affix-color': '#a89878',
            '--animal-amber': '#ffc107',
            '--animal-amber-hover': '#ffd54f',
            '--animal-amber-active': '#ffb400',
            '--animal-amber-pressed': '#e5a200',
            '--animal-muted-icon-filter': 'none',
            '--animal-image-stamp-bg': '#fbfaf5',
            '--animal-image-close-bg': 'rgba(216, 220, 226, 0.9)',
            '--animal-carousel-dot-color': '#d4c9b4',
            '--animal-code-block-comment': '#6b5e50',
        });
    });

    it('defers legacy light CSS variables to the component and still accepts explicit overrides', () => {
        const light = createTheme('light').variables;
        const dark = createTheme('dark').variables;
        for (const slot of [
            'calendar-accent-text',
            'calendar-focus',
            'carousel-focus',
            'chart-background',
            'chart-color',
            'chart-focus',
            'chart-tooltip-bg',
            'code-block-focus',
            'countdown-background',
            'countdown-color',
            'time-background',
            'time-weekday-color',
        ]) {
            expect(light['--animal-' + slot]).toBe('initial');
            expect(dark['--animal-' + slot]).toMatch(/^var\(--animal-/);
        }
        const custom = createTheme('light', {
            components: { Time: { weekdayColor: '#b96028' }, Chart: { background: '#f2e1c5' } },
        });
        expect(custom.variables['--animal-time-weekday-color']).toBe('#b96028');
        expect(custom.variables['--animal-chart-background']).toBe('#f2e1c5');
        expect(dark['--animal-input-focus-outline']).toBe('2px solid var(--animal-input-focus)');
    });

    it('pairs dark component labels with their actual backgrounds', () => {
        const { variables } = createTheme('dark');
        const color = (key: string) => {
            const value = variables['--animal-' + key];
            const alias = /^var\((--animal-[\w-]+)\)$/.exec(value);
            return alias ? variables[alias[1]] : value;
        };
        for (const [fg, bg] of [
            ['tooltip-color', 'tooltip-background'],
            ['progress-scene-label-color', 'progress-scene-label-bg'],
            ['text-color', 'chart-label-stroke'],
            ['title-tab-color', 'title-background'],
            ['rate-face-color', 'rate-active-color'],
            ['count-up-affix-color', 'count-up-background'],
            ['text-color-subtle', 'calendar-background'],
            ['text-color-subtle', 'date-picker-popup-bg'],
            ['text-color-subtle', 'bg-popup'],
        ]) {
            expect(contrastRatio(color(fg), color(bg)), fg + ' on ' + bg).toBeGreaterThanOrEqual(4.5);
        }
    });

    it('keeps text and focus indicators readable on dark surfaces', () => {
        const { token: t } = createTheme('dark');
        const pairs = [
            [t.colorText, t.colorBgPage],
            [t.colorTextOnCanvas, t.colorBgCanvas],
            [t.colorText, t.colorBgDashed],
            [t.colorTextContainer, t.colorBgContainer],
            [t.colorTextMuted, t.colorBgContainer],
            [t.colorTextSubtle, t.colorBgContainer],
            [t.colorTextSubtle, '#2b2118'],
            [t.colorTextOnAccent, t.colorAmber],
            [t.colorTextOnAccent, t.colorAmberActive],
            [t.colorTextOnAccent, t.colorAmberPressed],
            [t.colorTextOnYellow, t.colorAmberHover],
            [t.colorText, t.colorBgHighlight],
            [t.colorTextSecondary, t.colorBgPanel],
            [t.colorTextPlaceholder, t.colorBgInput],
            [t.colorText, t.colorBgAction],
            [t.colorTextOnPrimary, t.colorPrimary],
            [t.colorTextOnError, t.colorError],
            [t.colorTextOnErrorHover, t.colorErrorHover],
            [t.colorTextOnErrorActive, t.colorErrorActive],
            [t.colorTextOnSuccess, t.colorSuccess],
            [t.colorTextOnWarning, t.colorWarning],
            [t.colorPrimaryText, t.colorPrimaryBg],
            [t.colorSuccessText, t.colorSuccessBg],
            [t.colorWarningText, t.colorWarningBg],
            [t.colorErrorText, t.colorErrorBg],
        ];
        for (const [fg, bg] of pairs) expect(contrastRatio(fg, bg), fg + ' on ' + bg).toBeGreaterThanOrEqual(4.5);
        for (const bg of [t.colorBgCanvas, t.colorBgPage, t.colorBgContainer, t.colorBgPanel, t.colorBgInput]) {
            expect(contrastRatio(t.colorFocus, bg), 'focus on ' + bg).toBeGreaterThanOrEqual(3);
        }
    });

    it('applies algorithm, semantic and component overrides in order without mutating defaults', () => {
        const theme = createTheme('dark', {
            token: { colorPrimary: '#c994df', borderRadius: 26 },
            algorithm: (seed) => ({ ...darkAlgorithm(seed), container: '#332211' }),
            semantic: { colorText: '#eee' },
            components: { Card: { background: '#222' }, Button: { primaryBg: '#efdfab' } },
        });
        expect(theme.token.colorBgContainer).toBe('#332211');
        expect(theme.variables['--animal-card-background']).toBe('#222');
        expect(theme.variables['--animal-button-primary-bg']).toBe('#efdfab');
        expect(theme.variables['--animal-border-radius-base']).toBe('26px');
        expect(theme.variables['--animal-text-color']).toBe('#eee');
        expect(theme.token.colorPrimary).not.toBe(createTheme('dark').token.colorPrimary);
        expect(createTheme().token.colorPrimary).toBe('#19c8b9');
        expect(createTheme().variables['--animal-card-background']).toBe('var(--animal-bg-container)');
    });
});
