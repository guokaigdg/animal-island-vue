// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { createSSRApp, defineComponent, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import { useTheme } from './useTheme';
import ConfigProvider from '../components/ConfigProvider/ConfigProvider.vue';

describe('SSR theme isolation', () => {
    it('renders explicit and system preferences without reading browser globals', async () => {
        const child = defineComponent({
            setup() {
                const theme = useTheme();
                return () => h('span', theme.token.value.colorText);
            },
        });
        const render = (mode: 'dark' | 'system', color: string) =>
            renderToString(
                createSSRApp({
                    render: () =>
                        h(
                            ConfigProvider,
                            { mode, theme: { semantic: { colorText: color } } },
                            { default: () => h(child) }
                        ),
                })
            );
        const [a, b] = await Promise.all([render('dark', '#abc'), render('system', '#def')]);
        expect(a).toContain('data-animal-theme="dark"');
        expect(a).toContain('<span>#abc</span>');
        expect(b).toContain('data-animal-theme="system"');
        expect(b).toContain('--animal-text-color:#def');
        expect(b).not.toContain('#abc');
    });
});
