<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import HomePage from './HomePage.vue';
import ComponentPage from './ComponentPage.vue';
import { PAGE_INFO } from './pageInfo';
import { useHash, useIsMobile } from './router';
import { Cursor, Background, Loading } from '@';
import type { BackgroundType } from '@';

import menuBgUrl from './img/menu_bg.svg';
import logoUrl from './img/logo.png';

interface MenuChild {
    key: string;
    label: string;
    isNew?: boolean;
}
interface MenuItem {
    key: string;
    label: string;
    children?: MenuChild[];
}

// ============================================
// Menu config — 5 categories (与 React 版一致):
//   基础      → 无状态/纯展示 (Title, Button, Divider, Tag, CodeBlock, Footer)
//   表单      → 数据录入/校验 (Input, Switch, Select, Checkbox, Radio, Form)
//   反馈      → 浮层/状态/异步反馈 (Notification, Modal, Drawer, Tooltip, Progress)
//   数据展示  → 容器/列表/排版 (Card, Collapse, Tabs, Table, Typewriter)
//   主题      → 业务复合/主题专属 (Time, Countdown)
// ============================================
const MENU_ITEMS: MenuItem[] = [
    {
        key: 'cat-basic',
        label: '── 基础 ──',
        children: [
            { key: 'icon', label: 'Icon 图标' },
            { key: 'title', label: 'Title 标题' },
            { key: 'button', label: 'Button 按钮' },
            { key: 'divider-comp', label: 'Divider 分割线' },
            { key: 'tag', label: 'Tag 标签' },
            { key: 'cursor', label: 'Cursor 光标' },
            { key: 'codeblock', label: 'CodeBlock 代码高亮' },
            { key: 'background', label: 'Background 背景', isNew: true },
            { key: 'backtop', label: 'BackTop 返回顶部' },
            { key: 'skeleton', label: 'Skeleton 骨架屏' },
            { key: 'footer', label: 'Footer 页脚' },
        ],
    },
    {
        key: 'cat-form',
        label: '── 表单 ──',
        children: [
            { key: 'input', label: 'Input 输入框' },
            { key: 'switch', label: 'Switch 开关' },
            { key: 'select', label: 'Select 选择器' },
            { key: 'checkbox', label: 'Checkbox 多选框' },
            { key: 'radio', label: 'Radio 单选框' },
            { key: 'rate', label: 'Rate 评分', isNew: true },
            { key: 'calendar', label: 'Calendar 日历', isNew: true },
            { key: 'form', label: 'Form 表单' },
            { key: 'datepicker', label: 'DatePicker 日期选择' },
            { key: 'timepicker', label: 'TimePicker 时间选择' },
            { key: 'upload', label: 'Upload 上传', isNew: true },
        ],
    },
    {
        key: 'cat-feedback',
        label: '── 反馈 ──',
        children: [
            { key: 'notification', label: 'Notification 通知' },
            { key: 'modal', label: 'Modal 弹窗' },
            { key: 'drawer', label: 'Drawer 抽屉' },
            { key: 'tooltip', label: 'Tooltip 气泡提示' },
            { key: 'progress', label: 'Progress 进度条' },
            { key: 'loading', label: 'Loading 加载' },
            { key: 'no-data', label: 'NoData 空状态', isNew: true },
        ],
    },
    {
        key: 'cat-data-display',
        label: '── 数据展示 ──',
        children: [
            { key: 'card', label: 'Card 卡片' },
            { key: 'collapse', label: 'Collapse 折叠面板' },
            { key: 'tabs', label: 'Tabs 标签页' },
            { key: 'table', label: 'Table 表格' },
            { key: 'pagination', label: 'Pagination 分页', isNew: true },
            { key: 'typewriter', label: 'Typewriter 打字机' },
            { key: 'avatar', label: 'Avatar 头像', isNew: true },
            { key: 'badge', label: 'Badge 徽标数', isNew: true },
            { key: 'image', label: 'Image 图片' },
            { key: 'carousel', label: 'Carousel 轮播图' },
            { key: 'time', label: 'Time 时间' },
            { key: 'countdown', label: 'Countdown 倒计时' },
            { key: 'countup', label: 'CountUp 数字滚动', isNew: true },
            { key: 'chart', label: 'Chart 统计图表', isNew: true },
        ],
    },
];

const { hash, navigate } = useHash();
const isMobile = useIsMobile();
const drawerOpen = ref(false);
const mainRef = ref<HTMLElement | null>(null);

// ============================================
// Theme: follows OS by default, manual choice wins and persists.
// index.html applies the saved value before paint to avoid a flash.
// ============================================
type Theme = 'light' | 'dark';

const THEME_KEY = 'animal-island-theme';

function initialTheme(): Theme {
    const saved = document.documentElement.dataset.theme;
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const theme = ref<Theme>(initialTheme());

function toggleTheme() {
    const next: Theme = theme.value === 'dark' ? 'light' : 'dark';
    theme.value = next;
    document.documentElement.dataset.theme = next;
    try {
        localStorage.setItem(THEME_KEY, next);
    } catch {
        // storage may be unavailable (private mode / sandbox)
    }
}

const activeKey = computed(() => {
    const v = hash.value;
    return v.startsWith('/') && v.length > 1 ? v.slice(1) : 'home';
});
const isHomePage = computed(() => activeKey.value === 'home');

watch(isMobile, (v) => {
    if (!v) drawerOpen.value = false;
});
watch(activeKey, () => {
    drawerOpen.value = false;
    mainRef.value?.scrollTo({ top: 0 });
});

function handleNavigate(path: string) {
    navigate(path);
    drawerOpen.value = false;
}

// ============================================
// 首页「开始使用」的圆形揭幕
//
// 与 React 版同一套观感：点下去先盖一层圆形展开 Loading，
// 新页在遮罩下面铺好，之后圆孔从中心扩散开，把整页揭开。
// ============================================
/** 遮罩是否在位（false 时组件整体卸载） */
const revealVisible = ref(false);
/** 遮罩是否处于「盖住」状态；翻成 false 即触发圆孔扩散揭幕 */
const revealActive = ref(false);

let revealTimer: number | undefined;
let revealEndTimer: number | undefined;

/** 遮罩盖住的时长：够新页渲染完，再让圆孔扩散开 */
const REVEAL_HOLD = 1400;
/** 圆孔扩散时长（毫秒），与 Loading 的 fadeDuration 对齐 */
const REVEAL_EXPAND = 600;

function startReveal() {
    window.clearTimeout(revealTimer);
    window.clearTimeout(revealEndTimer);
    revealVisible.value = true;
    revealActive.value = true;
    revealTimer = window.setTimeout(() => {
        revealActive.value = false;
    }, REVEAL_HOLD);
    revealEndTimer = window.setTimeout(() => {
        revealVisible.value = false;
    }, REVEAL_HOLD + REVEAL_EXPAND);
}

function handleHomeNavigate(path: string, reveal?: boolean) {
    if (reveal) startReveal();
    navigate(path);
}

// 彩蛋：整页壁纸切换（Background 预览块 hover 触发）
// 覆盖层方案：默认壁纸常驻，彩蛋壁纸以 opacity 淡入淡出覆盖，避免背景硬切闪烁
const pageBg = ref<BackgroundType | null>(null);
const eggOn = ref(false);
let eggTimer: number | undefined;

function fadeOutEgg() {
    eggOn.value = false;
    window.clearTimeout(eggTimer);
    eggTimer = window.setTimeout(() => {
        pageBg.value = null;
    }, 480);
}

function onEgg(e: Event) {
    const type = (e as CustomEvent<string>).detail;
    if (type === 'reset') {
        fadeOutEgg();
    } else {
        window.clearTimeout(eggTimer);
        pageBg.value = type as BackgroundType;
        eggOn.value = true;
    }
}

onMounted(() => window.addEventListener('demo-bg-easter-egg', onEgg));
onUnmounted(() => {
    window.removeEventListener('demo-bg-easter-egg', onEgg);
    window.clearTimeout(eggTimer);
    window.clearTimeout(revealTimer);
    window.clearTimeout(revealEndTimer);
});

// 包装为完整 url() 值，避免 url(v-bind(...)) 被 css minifier 解析失败
const menuBgImage = `url("${menuBgUrl}")`;
</script>

<template>
    <!-- 与 React 版一致：整个 demo 站点包裹 Cursor（光标全站生效） -->
    <Cursor>
        <!-- Theme switch: sits above the whole demo shell -->
        <button
            class="theme-toggle"
            type="button"
            :title="theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
            :aria-label="theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
            @click="toggleTheme"
        >
            {{ theme === 'dark' ? '☀' : '☾' }}
        </button>

        <!-- 首页「开始使用」的圆形揭幕遮罩：position: fixed，铺满视口 -->
        <Loading
            v-if="revealVisible"
            type="circle"
            :active="revealActive"
            :fade-duration="REVEAL_EXPAND / 1000"
            tip="正在驶向岛屿…"
        />

        <!-- Home page — full screen, no sidebar -->
        <div v-if="isHomePage" class="layout home-bg" :style="{ justifyContent: 'center' }">
            <HomePage @navigate="handleHomeNavigate" />
        </div>

        <!-- Component page -->
        <div v-else class="layout" style="position: relative">
            <!-- 彩蛋壁纸覆盖层：opacity 淡入淡出，覆盖默认壁纸 -->
            <Background
                v-if="pageBg"
                :type="pageBg ?? 'default'"
                aria-hidden="true"
                :style="{
                    position: 'absolute',
                    inset: 0,
                    minHeight: 0,
                    opacity: eggOn ? 1 : 0,
                    transition: 'opacity 0.45s ease',
                    pointerEvents: 'none',
                }"
            />
            <!-- Desktop sidebar -->
            <aside v-if="!isMobile" class="sidebar">
                <div class="sidebar-header" @click="handleNavigate('/')">
                    <img :src="logoUrl" alt="Animal Island Vue" class="sidebar-logo" />
                    Animal Island Vue
                </div>
                <nav class="menu-list">
                    <template v-for="item in MENU_ITEMS" :key="item.key">
                        <div v-if="item.children">
                            <div class="cat-label">
                                {{ item.label }}
                            </div>
                            <div
                                v-for="child in item.children"
                                :key="child.key"
                                class="menu-item"
                                :class="{
                                    active: activeKey === child.key,
                                    'demo-raindrop-hover': child.key === 'cursor',
                                }"
                                @click="handleNavigate(`/${child.key}`)"
                            >
                                <span>{{ child.label }}</span>
                                <span v-if="child.isNew" class="menu-badge">NEW</span>
                            </div>
                        </div>
                        <div
                            v-else
                            class="menu-item"
                            :class="{ active: activeKey === item.key }"
                            @click="handleNavigate(`/${item.key}`)"
                        >
                            <span>{{ item.label }}</span>
                        </div>
                    </template>
                </nav>
            </aside>

            <!-- Mobile top bar -->
            <div v-if="isMobile" class="mobile-bar">
                <button class="icon-btn" @click="navigate('/')">←</button>
                <span class="mobile-title">{{ PAGE_INFO[activeKey]?.title ?? '组件文档' }}</span>
                <button class="icon-btn" @click="drawerOpen = true">☰</button>
            </div>

            <!-- Mobile drawer -->
            <template v-if="isMobile && drawerOpen">
                <div class="drawer-mask" @click="drawerOpen = false" />
                <aside class="sidebar drawer">
                    <div class="sidebar-header" @click="handleNavigate('/')">
                        <img :src="logoUrl" alt="Animal Island Vue" class="sidebar-logo" />
                        Animal Island Vue
                    </div>
                    <nav class="menu-list">
                        <template v-for="item in MENU_ITEMS" :key="item.key">
                            <div v-if="item.children">
                                <div class="cat-label">
                                    {{ item.label }}
                                </div>
                                <div
                                    v-for="child in item.children"
                                    :key="child.key"
                                    class="menu-item"
                                    :class="{
                                        active: activeKey === child.key,
                                        'demo-raindrop-hover': child.key === 'cursor',
                                    }"
                                    @click="handleNavigate(`/${child.key}`)"
                                >
                                    <span>{{ child.label }}</span>
                                    <span v-if="child.isNew" class="menu-badge">NEW</span>
                                </div>
                            </div>
                        </template>
                    </nav>
                </aside>
            </template>

            <main
                ref="mainRef"
                class="main"
                :class="{ 'demo-raindrop-page': activeKey === 'cursor' }"
                :style="{
                    padding: isMobile ? '16px' : '32px 40px',
                    paddingTop: isMobile ? '68px' : '32px',
                }"
            >
                <ComponentPage :active-key="activeKey" />
            </main>

            <!-- 原装饰条图片已因版权原因移除，改为 Card 调色板纯色带（app-teal） -->
            <div v-if="!isMobile" class="guide-line" />
        </div>
    </Cursor>
</template>

<style scoped>
@keyframes bgScroll {
    0% {
        background-position: 0 0;
    }

    100% {
        background-position: 140px 140px;
    }
}

.layout {
    display: flex;
    height: 100dvh;
    overflow: hidden;
    font-family:
        Nunito,
        'Noto Sans SC',
        'Zen Maru Gothic',
        -apple-system,
        'PingFang SC',
        'Hiragino Sans GB',
        'Microsoft YaHei',
        sans-serif;
    background: var(--demo-page-bg);
}

.home-bg {
    background:
        radial-gradient(circle, var(--demo-dot-a) 1.5px, transparent 1.5px),
        radial-gradient(circle, var(--demo-dot-b) 1px, transparent 1px), var(--demo-page-bg);
    background-size:
        28px 28px,
        20px 20px,
        auto;
    background-repeat: repeat;
    animation: bgScroll 80s linear infinite;
}

.sidebar {
    width: 220px;
    min-width: 220px;
    background-image: v-bind(menuBgImage);
    background-color: var(--demo-sidebar-bg);
    background-blend-mode: var(--demo-sidebar-blend);
    background-position: center;
    background-size: cover;
    background-repeat: no-repeat;
    display: flex;
    flex-direction: column;
    overflow: hidden;
}

.sidebar-header {
    padding: 20px 16px 12px;
    border-bottom: 1px solid var(--demo-sidebar-border);
    font-weight: 700;
    font-size: 15px;
    color: var(--demo-sidebar-text);
    letter-spacing: -0.3px;
    display: flex;
    align-items: center;
    cursor: pointer;
}

.sidebar-logo {
    width: 25px;
    height: 25px;
    border-radius: 8px;
    margin-right: 8px;
    flex-shrink: 0;
}

.menu-list {
    flex: 1;
    overflow: auto;
    padding: 8px 0;
}

.cat-label {
    padding: 12px 16px 4px;
    font-size: 11px;
    color: var(--demo-cat-text);
    font-weight: 600;
    letter-spacing: 0.5px;
}

.menu-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin: 1px 5px;
    height: 40px;
    padding: 0 12px 0 26px;
    font-weight: 600;
    font-size: 14px;
    color: var(--demo-menu-text);
    background: transparent;
    border-radius: 12px;
    transition: all 0.15s;
    cursor: pointer;
}

.menu-item:hover {
    background: var(--demo-menu-hover);
}

.menu-item.active {
    background: var(--demo-menu-active-bg);
    color: var(--demo-menu-active-text);
}

.menu-item.active span {
    color: var(--demo-menu-active-text);
}

.menu-badge {
    flex-shrink: 0;
    padding: 1px 7px;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.6px;
    color: #fff;
    background: linear-gradient(135deg, #fc736d, #f7825a);
    border-radius: 8px;
    line-height: 14px;
    box-shadow: 0 1px 0 rgba(114, 93, 66, 0.25);
    animation: badgePulse 1.8s ease-in-out infinite;
}

.menu-item.active .menu-badge {
    background: #fff;
    color: #fc736d;
    box-shadow: 0 1px 0 rgba(114, 93, 66, 0.15);
}

.menu-item.active .menu-badge {
    color: #fc736d;
}

@keyframes badgePulse {
    0%,
    100% {
        transform: scale(1);
    }

    50% {
        transform: scale(1.08);
    }
}

.main {
    flex: 1;
    overflow: auto;
    position: relative;
    z-index: 1;
    background:
        radial-gradient(circle, var(--demo-dot-a) 1.5px, transparent 1.5px),
        radial-gradient(circle, var(--demo-dot-b) 1px, transparent 1px), var(--demo-page-bg);
    background-size:
        28px 28px,
        20px 20px,
        auto;
}

.mobile-bar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 52px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 12px;
    background: var(--demo-mobile-bg);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid var(--demo-sidebar-border);
    z-index: 50;
}

.icon-btn {
    background: none;
    border: none;
    font-size: 20px;
    color: var(--demo-sidebar-text);
    padding: 4px 8px;
    border-radius: 8px;
    line-height: 1;
    cursor: pointer;
}

.mobile-title {
    font-weight: 700;
    font-size: 15px;
    color: var(--demo-sidebar-text);
}

.drawer-mask {
    position: fixed;
    inset: 0;
    background: var(--demo-mask);
    z-index: 98;
}

.drawer {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    width: 240px;
    z-index: 99;
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.15);
}

.guide-line {
    position: fixed;
    left: 220px;
    right: 0;
    bottom: 0;
    width: calc(100% - 220px);
    height: 14px;
    background: var(--demo-guide);
    border-radius: 14px 14px 0 0;
    pointer-events: none;
    z-index: 0;
}
</style>

<style>
/* 体验彩蛋：hover 侧边栏 Cursor 菜单项 → 蓝色雨滴光标（与 type="raindrop" 一致） */
.demo-raindrop-hover:hover,
.demo-raindrop-hover:hover * {
    cursor:
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cpath d='M16 6s-9 12-9 16a9 9 0 0 0 18 0c0-4-9-16-9-16z' fill='%2374ccff' stroke='%232e86ab' stroke-width='1.5'/%3E%3Cellipse cx='12.5' cy='19' rx='2' ry='3.2' fill='%23dff4ff' transform='rotate(-18 12.5 19)'/%3E%3C/svg%3E")
            16 6,
        default !important;
}

/* 仅 Cursor 演示页：main 内容区雨滴光标（演示框内部保留各自演示的光标），
   其他页面维持站点根级 Cursor 的默认箭头。
   排除项限定 .demo-raindrop-page 内的 .animal-cursor（演示框）—— 站点根级
   Cursor 包裹层也是 .animal-cursor，若不限定范围会把 main 所有后代全部排除 */
main.main.demo-raindrop-page,
.demo-raindrop-page *:not(.demo-raindrop-page .animal-cursor, .demo-raindrop-page .animal-cursor *) {
    cursor:
        url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'%3E%3Cpath d='M16 6s-9 12-9 16a9 9 0 0 0 18 0c0-4-9-16-9-16z' fill='%2374ccff' stroke='%232e86ab' stroke-width='1.5'/%3E%3Cellipse cx='12.5' cy='19' rx='2' ry='3.2' fill='%23dff4ff' transform='rotate(-18 12.5 19)'/%3E%3C/svg%3E")
            16 6,
        default !important;
}
</style>

<style lang="less">
// Demo shell tokens. Light keeps the original green island look; dark goes deep forest.
// Component tokens come from src/styles/themes/default.less — these only cover the site chrome.
.demo-dark-tokens() {
    --demo-page-bg: #1c2a24;
    --demo-dot-a: rgba(120, 190, 150, 0.16);
    --demo-dot-b: rgba(140, 200, 160, 0.12);
    --demo-sidebar-text: #e8dcc4;
    --demo-sidebar-border: #3d372f;
    --demo-cat-text: #a89a80;
    --demo-menu-text: #c2b49b;
    --demo-menu-hover: #33463d;
    --demo-menu-active-bg: #2f6b5b;
    --demo-menu-active-text: #f4f0e4;
    --demo-mobile-bg: rgba(33, 42, 36, 0.92);
    --demo-guide: #2ad4c4;
    --demo-mask: rgba(0, 0, 0, 0.62);
    --demo-sidebar-bg: #241f1a;
    --demo-sidebar-blend: multiply;
    --demo-hero-subtitle: #e8dcc4;
    --demo-text-primary: #e8dcc4;
    --demo-text-secondary: #c2b49b;
}

:root {
    --demo-page-bg: #88c9a1;
    --demo-dot-a: rgba(90, 160, 105, 0.4);
    --demo-dot-b: rgba(110, 180, 125, 0.3);
    --demo-sidebar-text: #725d42;
    --demo-sidebar-border: #e8e2d6;
    --demo-cat-text: #a0936e;
    --demo-menu-text: #8a7b66;
    --demo-menu-hover: #d6dff0;
    --demo-menu-active-bg: #b7c6e5;
    --demo-menu-active-text: #fff;
    --demo-mobile-bg: rgba(255, 252, 244, 0.92);
    --demo-guide: #82d5bb;
    --demo-mask: rgba(0, 0, 0, 0.35);
    --demo-sidebar-bg: transparent;
    --demo-sidebar-blend: normal;
    --demo-hero-subtitle: rgb(124, 87, 52);
    --demo-text-primary: #725d42;
    --demo-text-secondary: #7c5734;
}

@media (prefers-color-scheme: dark) {
    :root:not([data-theme='light']) {
        .demo-dark-tokens();
    }
}

:root[data-theme='dark'] {
    .demo-dark-tokens();
}

.theme-toggle {
    position: fixed;
    top: 16px;
    right: 20px;
    z-index: 200;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    line-height: 1;
    color: var(--animal-text-color);
    background: var(--animal-bg-elevated);
    border: 1px solid var(--animal-border-color);
    border-radius: 50%;
    box-shadow: var(--animal-shadow-base);
    cursor: pointer;
    transition: all var(--animal-motion-duration-base) var(--animal-motion-ease);

    &:hover {
        color: var(--animal-primary-color);
        border-color: var(--animal-primary-color);
        transform: rotate(20deg);
    }
}
</style>
