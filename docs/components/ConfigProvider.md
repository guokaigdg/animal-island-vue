# ConfigProvider 主题指南

在应用入口导入 `animal-island-vue/style`。无需额外主题包。可在本地运行 `npm run dev` 后打开「基础 → Theme 主题」并排预览两套外观。

## 全站切换

未配置主题时沿用组件库原来的亮色外观，即使操作系统使用深色也不会自动切换。显式指定 `light` 与默认外观一致。`<html data-theme="dark">` 使用深色，`system` 通过媒体查询跟随系统。宿主页面可以直接引用 `--animal-bg-color` 和 `--animal-text-color` 设置自己的背景和文字。

```vue
<script setup lang="ts">
import { useTheme } from 'animal-island-vue';

const { mode, resolvedMode, isDark, token, setMode, toggleMode } = useTheme({
    storageKey: 'animal-island-theme',
});
</script>

<template>
    <button @click="toggleMode">{{ isDark ? '切换到浅色' : '切换到深色' }}</button>
    <button @click="setMode('system')">跟随系统</button>
    <p :style="{ color: token.colorText }">{{ mode }} / {{ resolvedMode }}</p>
</template>
```

`mode` 是用户偏好，`resolvedMode` 是当前实际外观。两者及 `isDark`、`token` 都是只读计算属性。`toggleMode()` 根据当前外观切换为明确的浅色或深色。未传 `storageKey` 时不会主动读写存储。

## 局部主题和品牌色

只切换外观时，直接使用 `<ConfigProvider mode="dark">` 即可。下面的示例额外定制了品牌色、圆角和卡片背景，主按钮保留组件库的默认配色。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button, Card, ConfigProvider, type ThemeConfig, type ThemeMode } from 'animal-island-vue';

const mode = ref<ThemeMode>('dark');
const theme: ThemeConfig = {
    token: { colorPrimary: '#61c6b1', borderRadius: 20 },
    components: {
        Card: { background: 'var(--animal-bg-elevated)' },
    },
};
</script>

<template>
    <ConfigProvider v-model:mode="mode" :theme="theme">
        <Card><Button type="primary">保存</Button></Card>
        <ConfigProvider mode="light"><Card>局部浅色</Card></ConfigProvider>
    </ConfigProvider>
</template>
```

| 接口          | 类型          | 行为                                                       |
| ------------- | ------------- | ---------------------------------------------------------- |
| `mode`        | `ThemeMode`   | 未指定时继承上层区域或全站偏好                             |
| `theme`       | `ThemeConfig` | 按字段合并上层配置，同名配置由内层覆盖                     |
| `storageKey`  | `string`      | 可选。未显式绑定模式时读取保存的选择。独立区域使用不同的键 |
| `update:mode` | `ThemeMode`   | 通过 `v-model:mode` 受控切换                               |
| 默认插槽      | Vue 节点      | 使用 `display: contents` 包装，子组件继承主题              |

如需单独改变主按钮的配色，可以在 `theme.components.Button` 中同时设置 `primaryBg` 和 `primaryColor`。该区域内弹窗的默认按钮也会应用这组颜色。

在子组件的 setup 中调用 `useTheme()` 可控制最近的 Provider。若要在当前组件控制模板内的 Provider，请绑定 `v-model:mode`。Modal、Drawer 和 Image 的预览层会携带最近的主题。通知以 `NotificationContainer` 所在区域为准。

## 自定义算法与静态输出

```ts
import { createTheme, darkAlgorithm, lightAlgorithm, type ThemeConfig } from 'animal-island-vue';

const theme: ThemeConfig = {
    algorithm(seed, mode) {
        const map = mode === 'dark' ? darkAlgorithm(seed) : lightAlgorithm(seed);
        return { ...map, container: mode === 'dark' ? '#293b34' : '#f5faf7' };
    },
    semantic: { colorFocus: '#ca8900' },
};
const { variables, token } = createTheme('dark', theme);
```

`token` 里的主色、成功色、警告色、错误色使用 `#RGB` 或 `#RRGGBB`。算法从 OKLCH 色阶取得交互色和前景色，语义覆盖随后生效，组件覆盖最后生效。使用自定义背景时请同步检查文字颜色。可使用 `contrastRatio(foreground, background)` 核对不透明十六进制色值。普通正文建议达到 4.5∶1。

## 服务端渲染与首屏

在 Node.js 中可以直接从 `animal-island-vue/theme` 导入主题 API 和 `ConfigProvider`。这个入口支持 ESM 和 CommonJS。组件库主入口中的插图依赖打包器处理 SVG，客户端仍需引入 `animal-island-vue/style`。

服务端已知偏好时直接输出 `html` 的 `data-theme`。若只知道系统偏好可使用 `system`，由 CSS 在绘制前选择外观。只保存在浏览器时，参考 [入口脚本](../../demo/index.html) 在加载样式前恢复全站属性，并使用相同的存储键。服务端无法得知客户端的系统色偏好，`resolvedMode` 在挂载后同步。需要首屏一致的局部自定义主题时，在服务端和客户端传入相同的明确模式与配置。
