# Animal Island Vue

<br/>
<div align="center">
    <img src="./docs/img/logo.png" alt="animal-island-vue" style="border-radius: 24px; width: 220px; display: block; margin: 0 auto -24px;" />
</div>
<div align="center">
A Vue 3 UI component library with a natural, cute island style
</div>
<br/>
<div align="center">
    <a href="https://github.com/guokaigdg/animal-island-vue/stargazers"><img src="https://img.shields.io/github/stars/guokaigdg/animal-island-vue?style=flat-square" alt="Stars"></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="License"></a>
    <a href="https://www.npmjs.com/package/animal-island-vue"><img src="https://img.shields.io/npm/dm/animal-island-vue.svg?style=flat-square" alt="npm downloads"></a>
    <a href="https://github.com/guokaigdg/animal-island-vue/releases"><img src="https://img.shields.io/github/v/tag/guokaigdg/animal-island-vue?label=version&style=flat-square" alt="Version"></a>
    <br/>
    <img src="https://img.shields.io/badge/Vue-3-4FC08D?style=flat-square&logo=vue.js&logoColor=white" alt="Vue 3">
    <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
    <img src="https://img.shields.io/badge/a11y-WAI--ARIA%20APG-brightgreen?style=flat-square" alt="Accessibility">
</div>
<br/>
<div align="center">
    <a href="https://hellogithub.com/repository/guokaigdg/animal-island-vue" target="_blank"><img src="https://api.hellogithub.com/v1/widgets/recommend.svg?rid=98ecff41d142466d8d72694a6fadf9e9&claim_uid=pyGqTPIRMdo7fBS&theme=neutral" alt="Featured｜HelloGitHub" style="width: 250px; height: 54px;" width="250" height="54" /></a>
</div>

<br/>
<p align="center">
    English | <a href="./docs/README.zh-CN.md">简体中文</a>
</p>

<h2>
    <img src="./docs/img/icons/bell.svg" width="18" alt="" />
    Introduction
</h2>

A lightweight Vue 3 + TypeScript + Less UI component library — the Vue port of [animal-island-ui](https://github.com/guokaigdg/animal-island-ui), with a natural, cute hand-drawn island style. Every visual element, layout, icon, and animation is crafted from scratch.

<h2>
    <img src="./docs/img/icons/git-branch.svg" width="18" alt="" />
    React Version
</h2>

- [animal-island-ui](https://github.com/guokaigdg/animal-island-ui)

<h2>
    <img src="./docs/img/icons/monitor.svg" width="18" alt="" />
    Preview
</h2>

- Online Preview (PC) [animal-island-vue-pc](https://guokaigdg.github.io/animal-island-vue/#/)
- Online Preview (Mobile) [animal-island-vue-mobile](https://guokaigdg.github.io/animal-island-vue/#/)

<h2>
    <img src="./docs/img/icons/palette.svg" width="18" alt="" />
    Icons
</h2>

If you need icons, we recommend [naive-icons](https://github.com/guokaigdg/naive-icons).

<h2>
    <img src="./docs/img/icons/sparkles.svg" width="18" alt="" />
    Use AI to Generate animal-island-vue Pages (No Coding Needed)
</h2>

Not a developer and don't want to write code yourself? Use [`PROMPT.md`](./PROMPT.md) — no npm, no build step.

**4 steps:**

1. Copy [`PROMPT.md`](./PROMPT.md) in full.
2. Paste into any AI tool (Cursor / Claude / ChatGPT / Gemini / DeepSeek) and send.
3. The AI asks what page you want — reply in one phrase (e.g. "personal blog", "product list", "FAQ").
4. Save the `index.html` it returns and double-click to preview.

<h2>
    <img src="./docs/img/icons/download.svg" width="18" alt="" />
    Installation
</h2>

```bash
npm install animal-island-vue
```

<h2>
    <img src="./docs/img/icons/rocket.svg" width="18" alt="" />
    Quick Start
</h2>

> ⚠️ **Important**: Please make sure to import the styles with `import 'animal-island-vue/style'`, otherwise the components will have no styles or fonts!

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button, Card, Modal, Title } from 'animal-island-vue';
import 'animal-island-vue/style';

const open = ref(false);
</script>

<template>
    <Title color="green">Welcome to the Island</Title>
    <Card>
        <Button type="primary" @click="open = true">Start Adventure</Button>
    </Card>

    <Modal v-model:open="open" title="Welcome"> Welcome to animal-island-vue. </Modal>
</template>
```

## Themes

The default is light. Set `<html data-theme="dark">` for dark mode or `<html data-theme="system">` to follow the OS. Both themes ship in the existing stylesheet.

```vue
<script setup lang="ts">
import { Card, ConfigProvider, useTheme } from 'animal-island-vue';
import 'animal-island-vue/style';

const { mode, setMode } = useTheme({ storageKey: 'animal-island-theme' });
</script>

<template>
    <button
        v-for="choice in ['light', 'dark', 'system'] as const"
        :key="choice"
        :aria-pressed="mode === choice"
        @click="setMode(choice)"
    >
        {{ choice }}
    </button>
    <Card>{{ mode }}</Card>
    <ConfigProvider mode="dark" :theme="{ token: { colorPrimary: '#75cab6' } }">
        <Card>Night Island</Card>
    </ConfigProvider>
</template>
```

`useTheme()` controls the nearest provider or the document. It exposes `mode`, `resolvedMode`, `isDark`, `token`, `setMode()` and `toggleMode()`. Storage is opt-in. To restore a saved document preference before first paint, use the early script in [demo/index.html](./demo/index.html).

Use `v-model:mode` for a controlled provider. Nested providers inherit theme settings and can override individual values. Modal, Drawer and Image previews retain the provider's scope. See the [theme guide](./docs/components/ConfigProvider.md) for typed tokens, custom algorithms and SSR.

For direct Node.js use, import `createTheme`, `ConfigProvider` and `useTheme` from `animal-island-vue/theme`. This entry supports both ESM and CommonJS and has no SVG imports.

<h2>
    <img src="./docs/img/icons/copy.svg" width="18" alt="" />
    Documentation
</h2>

Complete reference for different scenarios:

| Document                                 | Purpose                                                                                                                                                          |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`PROMPT.md`](./PROMPT.md)               | One-click prompt for non-developers — paste into Cursor / Claude / ChatGPT / v0 / Bolt / Lovable / Windsurf to generate animal-island-vue-styled Vue pages.      |
| [`AI_USAGE.md`](./AI_USAGE.md)           | AI code assistant handbook — all component props, types and defaults word-for-word, hard rules and copy-paste boilerplate, no invented APIs.                     |
| [`DESIGN_PROMPT.md`](./DESIGN_PROMPT.md) | Visual-style prompts for v0 / Figma AI / Midjourney / DALL-E, including color palette, fonts, size tables, Modal clip-path and prohibition list.                 |
| [`skill/SKILL.md`](./skill/SKILL.md)     | Pixel-perfect style specification Skill — design tokens, all component CSS, Demo layout values, Less variable templates and new component development checklist. |
| [`CHANGELOG.md`](./CHANGELOG.md)         | Release notes.                                                                                                                                                   |
| [`CONTRIBUTING.md`](./CONTRIBUTING.md)   | Contributing guide.                                                                                                                                              |

<h2>
    <img src="./docs/img/icons/terminal.svg" width="18" alt="" />
    Local Development
</h2>

```bash
# Clone the repository
git clone https://github.com/guokaigdg/animal-island-vue.git
cd animal-island-vue

# Install dependencies
npm install

# Start Demo development server
npm run dev

# Build component library
npm run build

# Build Demo site
npm run build:demo
```

<h2>
    <img src="./docs/img/icons/info.svg" width="18" alt="" />
    Notes
</h2>

- Users are solely responsible for any risks arising from the use of this component library.

<h2>
    <img src="./docs/img/icons/shield.svg" width="18" alt="" />
    Copyright and Disclaimer
</h2>

- All visual elements, interface designs, icons, and animations in this project are independently original designs and do not copy any copyrighted materials from third-party games or products.
- This is an independently created open-source project. It is not an official product of any game company and has no association, authorization, or cooperation with any company or its products.
- If the copyright holder believes that related content is suspected of infringement, they can contact me via email, and I will make rectifications or deletions immediately.

<h2>
    <img src="./docs/img/icons/mail.svg" width="18" alt="" />
    Contact
</h2>

For any questions or copyright-related communications, please contact via Issue or email.

<h2>
    <img src="./docs/img/icons/scale.svg" width="18" alt="" />
    License
</h2>

Distributed under the [MIT License](./LICENSE) — free to use, copy, modify, merge, publish, distribute, sublicense, and sell copies of the Software, including in commercial products. The copyright notice and this permission notice must be included in all copies or substantial portions of the Software.

The Software is provided "AS IS", without warranty of any kind; the authors are not liable for any claims, damages, or other liability arising from its use.
