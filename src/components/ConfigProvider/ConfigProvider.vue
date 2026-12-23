<script setup lang="ts">
import type { ThemeMode } from '../../theme/algorithms';
import type { ConfigProviderProps } from './types';
import { provideTheme } from '../../theme/useTheme';

const props = defineProps<Omit<ConfigProviderProps, 'mode'>>();
const mode = defineModel<ThemeMode>('mode');
const scope = provideTheme(props, mode);
</script>

<template>
    <div class="animal-config-provider" v-bind="scope">
        <slot />
    </div>
</template>

<style>
.animal-config-provider {
    display: contents;
}
</style>
