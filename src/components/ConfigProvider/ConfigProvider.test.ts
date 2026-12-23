import { afterEach, describe, it, expect, vi } from 'vitest';
import { defineComponent, h, nextTick, ref } from 'vue';
import { mount, enableAutoUnmount } from '@vue/test-utils';
import { useTheme, type ThemeMode, type ThemeController } from '../../theme';
import ConfigProvider from './ConfigProvider.vue';
import Modal from '../Modal/Modal.vue';
import Drawer from '../Drawer/Drawer.vue';
import Image from '../Image/Image.vue';

enableAutoUnmount(afterEach);
afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    delete document.documentElement.dataset.theme;
    localStorage.clear();
});

function probe(read: (theme: ThemeController) => void, storageKey?: string) {
    return defineComponent({
        setup() {
            const theme = useTheme({ storageKey });
            read(theme);
            return () => h('button', { onClick: theme.toggleMode }, theme.resolvedMode.value);
        },
    });
}

describe('ConfigProvider', () => {
    it('keeps the original light appearance on a dark OS until system mode is requested', async () => {
        const media = { matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() };
        vi.stubGlobal(
            'matchMedia',
            vi.fn(() => media)
        );
        let theme!: ThemeController;
        const wrapper = mount(
            probe((controller) => {
                theme = controller;
            }, 'preference')
        );
        const original = theme.token.value;
        expect(wrapper.text()).toBe('light');
        expect(document.documentElement.dataset.theme).toBeUndefined();
        expect(localStorage.getItem('preference')).toBeNull();
        expect(window.matchMedia).not.toHaveBeenCalled();
        theme.setMode('system');
        await nextTick();
        expect(wrapper.text()).toBe('dark');
        theme.setMode('light');
        await nextTick();
        expect(wrapper.text()).toBe('light');
        expect(theme.token.value).toEqual(original);
        expect(document.documentElement.dataset.theme).toBe('light');
    });

    it('inherits tokens through nested scopes and emits mode updates without touching the document', async () => {
        const selected = ref<ThemeMode>('dark');
        let child!: ThemeController;
        const Child = probe((value) => {
            child = value;
        });
        const wrapper = mount(
            defineComponent({
                setup: () => () =>
                    h(
                        ConfigProvider,
                        { mode: 'light', theme: { token: { fontSize: 16 }, components: { Card: { color: '#765' } } } },
                        {
                            default: () =>
                                h(
                                    ConfigProvider,
                                    {
                                        mode: selected.value,
                                        'onUpdate:mode': (value?: ThemeMode) => {
                                            if (value) selected.value = value;
                                        },
                                        theme: { components: { Card: { background: '#aaa' } } },
                                    },
                                    { default: () => h(Child) }
                                ),
                        }
                    ),
            })
        );
        const scope = wrapper.findAll('[data-animal-theme]')[1];
        const style = (scope.element as HTMLElement).style;
        expect(child.isDark.value).toBe(true);
        expect(child.token.value.fontSizeBase).toBe('16px');
        expect(style.getPropertyValue('--animal-card-color')).toBe('#765');
        expect(style.getPropertyValue('--animal-card-background')).toBe('#aaa');
        await wrapper.get('button').trigger('click');
        expect(selected.value).toBe('light');
        expect(scope.attributes('data-animal-theme')).toBe('light');
        expect(document.documentElement.dataset.theme).toBeUndefined();
    });

    it('updates already-open Teleports when mode and component overrides change', async () => {
        const wrapper = mount(ConfigProvider, {
            props: { mode: 'dark', theme: { components: { Modal: { background: '#213' } } } },
            slots: {
                default: () => [
                    h(Modal, { open: true, typewriter: false }),
                    h(Drawer, { open: true, pushBackground: false }),
                    h(Image, { src: 'photo.png', preview: true }),
                ],
            },
        });
        await wrapper.get('.animal-image').trigger('click');
        const portals = ['.animal-modal', '.animal-drawer__panel', '.animal-image__dialog'].map((selector) =>
            document.querySelector(selector)!.closest<HTMLElement>('[data-animal-theme]')!
        );
        expect(portals[0].style.getPropertyValue('--animal-modal-background')).toBe('#213');
        expect(portals[0].querySelector('.animal-modal__body--game')).not.toBeNull();
        for (const portal of portals) expect(portal.dataset.animalTheme).toBe('dark');
        await wrapper.setProps({ mode: 'light', theme: undefined });
        expect(portals[0].querySelector('.animal-modal__body--game')).not.toBeNull();
        for (const portal of portals) {
            expect(portal.dataset.animalTheme).toBe('light');
            expect(portal.style.getPropertyValue('--animal-modal-background')).toBe('');
        }
    });

    it('reads the document, persists choices and tracks changes made outside Vue', async () => {
        document.documentElement.dataset.theme = 'dark';
        let controller!: ThemeController;
        const wrapper = mount(
            probe((value) => {
                controller = value;
            }, 'preference')
        );
        expect(controller.isDark.value).toBe(true);
        expect(localStorage.getItem('preference')).toBeNull();
        await wrapper.get('button').trigger('click');
        expect(localStorage.getItem('preference')).toBe('light');
        expect(document.documentElement.dataset.theme).toBe('light');
        document.documentElement.dataset.theme = 'dark';
        await nextTick();
        expect(controller.isDark.value).toBe(true);
    });

    it('reacts to system changes and removes listeners when leaving system mode or unmounting', async () => {
        let dark = true;
        const media = {
            get matches() {
                return dark;
            },
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
        };
        vi.stubGlobal(
            'matchMedia',
            vi.fn(() => media)
        );
        localStorage.setItem('preference', 'system');
        let controller!: ThemeController;
        const wrapper = mount(
            probe((value) => {
                controller = value;
            }, 'preference')
        );
        await nextTick();
        expect(controller.mode.value).toBe('system');
        expect(controller.isDark.value).toBe(true);
        const handler = media.addEventListener.mock.calls[0][1];
        dark = false;
        handler();
        expect(controller.isDark.value).toBe(false);
        controller.setMode('dark');
        await nextTick();
        expect(media.removeEventListener).toHaveBeenCalledWith('change', handler);
        controller.setMode('system');
        await nextTick();
        wrapper.unmount();
        expect(media.removeEventListener).toHaveBeenCalledTimes(2);
    });

    it('persists v-model changes while keeping a provider local', async () => {
        const wrapper = mount(ConfigProvider, { props: { mode: 'light', storageKey: 'local' } });
        await wrapper.setProps({ mode: 'dark' });
        expect(localStorage.getItem('local')).toBe('dark');
        expect(document.documentElement.dataset.theme).toBeUndefined();
    });

    it('remains usable with blocked localStorage', async () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('blocked');
        });
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('blocked');
        });
        const wrapper = mount(probe(() => {}, 'preference'));
        await wrapper.get('button').trigger('click');
        expect(wrapper.text()).toBe('dark');
    });
});
