<script setup lang="ts">
import { useTheme } from '@';

const { mode, setMode } = useTheme({ storageKey: 'animal-island-theme' });
const modes = [
    { value: 'light', label: '浅色模式' },
    { value: 'dark', label: '深色模式' },
    { value: 'system', label: '跟随系统' },
] as const;
</script>

<template>
    <div class="theme-switch" role="group" aria-label="外观">
        <button
            v-for="item in modes"
            :key="item.value"
            type="button"
            :aria-pressed="mode === item.value"
            :title="item.label"
            :aria-label="item.label"
            @click="setMode(item.value)"
        >
            <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
            >
                <template v-if="item.value === 'light'">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
                </template>
                <path v-else-if="item.value === 'dark'" d="M20.8 14.1A9 9 0 0 1 9.9 3.2 9 9 0 1 0 20.8 14.1Z" />
                <template v-else>
                    <rect x="2.5" y="4" width="19" height="13" rx="3" />
                    <path d="M12 17v3m-4 0h8" />
                </template>
            </svg>
        </button>
    </div>
</template>

<style scoped>
.theme-switch {
    position: fixed;
    top: 14px;
    right: 20px;
    z-index: 200;
    display: flex;
    gap: 2px;
    padding: 4px;
    background: var(--animal-bg-elevated);
    box-shadow: var(--animal-shadow-base);
    border: 1px solid var(--animal-border-color-container);
    border-radius: 50px;
}
button {
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--animal-text-color-container);
    cursor: pointer;
    transition:
        background-color 0.18s,
        color 0.18s;
}
button:hover {
    background: var(--animal-bg-hover);
}
button[aria-pressed='true'] {
    background: var(--animal-primary-color);
    color: var(--animal-text-on-primary);
}
button:focus-visible {
    outline: 2px solid var(--animal-focus);
    outline-offset: 1px;
}
svg {
    width: 18px;
    height: 18px;
}
@media (max-width: 768px) {
    .theme-switch {
        right: 12px;
        top: 8px;
    }
    .theme-switch.in-bar {
        position: static;
        flex-shrink: 0;
        margin-left: auto;
        box-shadow: none;
    }
}
</style>
