<script setup lang="ts">
import { ref } from 'vue';
import { Button, Card, ConfigProvider, Input, Modal, Switch, useTheme, type ResolvedMode } from '@';
import { CodeBlock, sectionStyle, sectionTitleStyle } from '../tools';

const { mode, resolvedMode } = useTheme();
const labels = { light: '浅色', dark: '深色', system: '跟随系统' };
const previews = ['light', 'dark'] as const;
const activeModal = ref<ResolvedMode>();
const nickname = ref('小岛居民');
const enabled = ref(true);
const code = `<script setup lang="ts">
import { ConfigProvider, Card, useTheme } from 'animal-island-vue'
import 'animal-island-vue/style'

const { setMode } = useTheme({ storageKey: 'animal-island-theme' })
<\/script>

<template>
    <button @click="setMode('system')">跟随系统</button>
    <ConfigProvider mode="dark">
        <Card>这个区域始终显示深色主题</Card>
    </ConfigProvider>
</template>`;
</script>

<template>
    <section :style="sectionStyle">
        <div :style="sectionTitleStyle">全站外观 · {{ labels[mode] }}</div>
        <p>使用页面顶部的外观开关切换主题。当前显示{{ labels[resolvedMode] }}，刷新后保留选择。</p>
        <div class="previews">
            <ConfigProvider v-for="appearance in previews" :key="appearance" :mode="appearance">
                <Card class="preview">
                    <div class="preview-header">
                        <strong>{{ labels[appearance] }}主题</strong>
                        <Switch v-model="enabled" aria-label="开启提醒" />
                    </div>
                    <Input v-model="nickname" aria-label="昵称" placeholder="输入昵称" allow-clear />
                    <Button type="primary" @click="activeModal = appearance">预览{{ labels[appearance] }}弹窗</Button>
                    <Modal
                        :open="activeModal === appearance"
                        :typewriter="false"
                        title="小岛来信"
                        @close="activeModal = undefined"
                        @ok="activeModal = undefined"
                    >
                        {{ nickname || '小岛居民' }}，这是{{ labels[appearance] }}主题的弹窗。消息提醒已{{
                            enabled ? '开启' : '关闭'
                        }}。
                    </Modal>
                </Card>
            </ConfigProvider>
        </div>
        <CodeBlock :code="code" label="全站切换与局部主题" />
    </section>
</template>

<style scoped>
.previews {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 235px), 1fr));
    gap: 20px;
    margin-top: 24px;
}
.preview {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
    padding: 24px;
}
.preview-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}
.preview :deep(input) {
    min-width: 0;
}
p {
    font-size: 14px;
    line-height: 1.75;
    color: var(--animal-text-color-muted);
}
</style>
