# Animal Island Vue

<br/>
<div align="center">
    <img src="./img/logo.png" alt="animal-island-vue" style="border-radius: 24px; width: 220px; display: block; margin: 0 auto -24px;" />
</div>

<div align="center">
一款自然可爱风格的 Vue 3 UI 组件库
</div>
<br/>
<div align="center">
    <a href="https://github.com/guokaigdg/animal-island-vue/stargazers"><img src="https://img.shields.io/github/stars/guokaigdg/animal-island-vue?style=flat-square" alt="Stars"></a>
    <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square" alt="License"></a>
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
    <a href="../README.md">English</a> | 简体中文
</p>

<h2>
    <img src="./img/icons/bell.svg" width="18" alt="" />
    介绍
</h2>

一个基于 Vue 3 + TypeScript + Less 的轻量 UI 组件库，是 [animal-island-ui](https://github.com/guokaigdg/animal-island-ui)（React 版）的 Vue 移植版本，采用自然可爱的手绘小岛风格。所有视觉元素、布局、图标与动画均为原创设计实现。

<h2>
    <img src="./img/icons/git-branch.svg" width="18" alt="" />
    React 版本
</h2>

- [animal-island-ui](https://github.com/guokaigdg/animal-island-ui)

<h2>
    <img src="./img/icons/monitor.svg" width="18" alt="" />
    预览
</h2>

- 在线预览（PC 端）[animal-island-vue-pc](https://guokaigdg.github.io/animal-island-vue/#/)
- 在线预览（移动端）[animal-island-vue-mobile](https://guokaigdg.github.io/animal-island-vue/#/)

<h2>
    <img src="./img/icons/palette.svg" width="18" alt="" />
    图标
</h2>

如需图标，推荐使用 [naive-icons](https://github.com/guokaigdg/naive-icons)。

<h2>
    <img src="./img/icons/sparkles.svg" width="18" alt="" />
    用 AI 工具一键生成 animal-island-vue 风格页面（无需写代码）
</h2>

非研发人员，不想自己写代码？用 [`PROMPT.md`](../PROMPT.md) 即可，不需要 npm，不需要打包工具。

**4 步使用：**

1. 复制 [`PROMPT.md`](../PROMPT.md) 全文。
2. 粘贴到任意 AI 工具（Cursor / Claude / ChatGPT / Gemini / DeepSeek）发送。
3. AI 会反问做什么页面，用一句话回答即可（如「个人博客」「商品列表」「FAQ」）。
4. 保存 AI 输出的 `index.html`，双击即可预览。

<h2>
    <img src="./img/icons/download.svg" width="18" alt="" />
    安装
</h2>

```bash
npm install animal-island-vue
```

<h2>
    <img src="./img/icons/rocket.svg" width="18" alt="" />
    快速上手
</h2>

> ⚠️ **重要**: 请务必导入样式文件 `import 'animal-island-vue/style'`，否则组件将没有样式与字体！

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button, Card, Modal, Title } from 'animal-island-vue';
import 'animal-island-vue/style';

const open = ref(false);
</script>

<template>
    <Title color="green">欢迎来到小岛</Title>
    <Card>
        <Button type="primary" @click="open = true">开始冒险</Button>
    </Card>

    <Modal v-model:open="open" title="Welcome"> 欢迎来到 animal-island-vue。 </Modal>
</template>
```

## 暗色模式和局部主题

组件库默认使用浅色。在 `html` 上设置 `data-theme="dark"` 即可启用深色，设置 `data-theme="system"` 则跟随系统。两个主题都包含在现有样式入口中。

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

`useTheme()` 控制最近的主题区域。没有上层 Provider 时，它控制整个文档。只有传入 `storageKey` 时才会读写本地偏好。详见 [ConfigProvider 主题指南](./components/ConfigProvider.md)。

在 Node.js 里直接使用主题功能时，从 `animal-island-vue/theme` 导入 `createTheme`、`ConfigProvider` 和 `useTheme`。该入口支持 ESM 和 CommonJS，不会加载 SVG 资源。

<h2>
    <img src="./img/icons/copy.svg" width="18" alt="" />
    文档
</h2>

面向不同场景的完整参考：

| 文档                                      | 用途                                                                                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| [`PROMPT.md`](../PROMPT.md)               | 给普通用户的一键提示词，复制到 Cursor / Claude / ChatGPT / v0 / Bolt / Lovable / Windsurf 即可生成 animal-island-vue 风格 Vue 页面。 |
| [`AI_USAGE.md`](../AI_USAGE.md)           | 面向 AI 代码助手的使用手册，逐字收录全部组件 props、类型与默认值，附硬性规则与可复制样板，杜绝臆造 API。                             |
| [`DESIGN_PROMPT.md`](../DESIGN_PROMPT.md) | 视觉风格提示词，适配 v0 / Figma AI / Midjourney / DALL-E，含色板、字体、尺寸表、Modal clip-path 与禁用清单。                         |
| [`skill/SKILL.md`](../skill/SKILL.md)     | 像素级样式规范 Skill，覆盖设计 token、全部组件精确 CSS、Demo 布局数值、Less 变量模板与新组件开发 Checklist。                         |
| [`CHANGELOG.md`](../CHANGELOG.md)         | 版本更新日志。                                                                                                                       |
| [`CONTRIBUTING.md`](../CONTRIBUTING.md)   | 贡献指南。                                                                                                                           |

<h2>
    <img src="./img/icons/terminal.svg" width="18" alt="" />
    本地开发
</h2>

```bash
# 克隆仓库
git clone https://github.com/guokaigdg/animal-island-vue.git
cd animal-island-vue

# 安装依赖
npm install

# 启动 Demo 开发服务器
npm run dev

# 构建组件库
npm run build

# 构建 Demo 站点
npm run build:demo
```

<h2>
    <img src="./img/icons/info.svg" width="18" alt="" />
    注意事项
</h2>

- 使用本组件库产生的任何风险由使用者自行承担。

<h2>
    <img src="./img/icons/shield.svg" width="18" alt="" />
    版权与免责声明
</h2>

- 本项目所有视觉元素、界面设计、图标与动画均为独立原创设计，不复制任何第三方游戏或产品的受版权保护的素材。
- 本项目为独立创作的开源项目，非任何游戏公司的官方产品，与任何公司及其产品均无关联、授权或合作关系。
- 若版权方认为相关内容存在侵权嫌疑，可通过邮箱联系，本人将在第一时间进行整改或删除处理。

<h2>
    <img src="./img/icons/mail.svg" width="18" alt="" />
    联系方式
</h2>

如有问题或版权相关沟通，请通过 Issue 或邮件联系。

<h2>
    <img src="./img/icons/scale.svg" width="18" alt="" />
    License
</h2>

本项目基于 [MIT 开源协议](./LICENSE) 发布，可自由使用、复制、修改、合并、发布、分发、再授权及销售软件副本，包括用于商业产品。所有副本或实质性部分均须包含版权声明与许可声明。

软件按"原样"提供，不作任何明示或暗示的担保；作者不对因使用本软件引起的任何索赔、损害或其他责任承担责任。
