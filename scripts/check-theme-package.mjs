import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import * as esm from 'animal-island-vue/theme';

// Exercise the published entry points in Node without a bundler or DOM shim.
const cjs = createRequire(import.meta.url)('animal-island-vue/theme');
const css = readFileSync(new URL('../dist/index.css', import.meta.url), 'utf8');

// Check both stylesheet declarations and inline styles, including SVG attributes.
// A reference with an explicit CSS fallback can safely omit the variable.
for (const [format, extension] of [
    ['es', '.js'],
    ['cjs', '.cjs'],
]) {
    const dir = fileURLToPath(new URL(`../dist/${format}/`, import.meta.url));
    const modules = readdirSync(dir, { recursive: true })
        .filter((file) => file.endsWith(extension))
        .map((file) => readFileSync(join(dir, file), 'utf8'));
    const bundle = [css, ...modules].join('\n');
    const declared = new Set(Array.from(bundle.matchAll(/(--animal-[\w-]+)['"]?\s*:/g), (match) => match[1]));
    for (const [, name] of bundle.matchAll(/var\(\s*(--animal-[\w-]+)\s*\)/g)) {
        assert.ok(declared.has(name), `${format} references an undefined CSS variable: ${name}`);
    }
}

for (const { ConfigProvider, createTheme, useTheme } of [esm, cjs]) {
    for (const mode of ['light', 'dark']) {
        const { token } = createTheme(mode);
        const Child = {
            setup() {
                const { token } = useTheme();
                return () => h('span', token.value.colorText);
            },
        };
        const app = createSSRApp({ render: () => h(ConfigProvider, { mode }, () => h(Child)) });
        const markup = await renderToString(app);
        assert.ok(markup.includes(`data-animal-theme="${mode}"`));
        assert.ok(markup.includes(`<span>${token.colorText}</span>`));
        assert.match(css, new RegExp(`--animal-chart-mint:\\s*${token.colorChartMint}\\b`));
    }
}
