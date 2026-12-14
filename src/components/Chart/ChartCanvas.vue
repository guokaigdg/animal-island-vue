<script lang="ts">
import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from 'vue';

type Phase = 'idle' | 'pending' | 'running' | 'done';

/**
 * 入场动画调度：首次进入视口时把 data-entry 从 pending 推进到 running，
 * 让 CSS 过渡从起始状态播放；指针或键盘交互会立即结束入场。
 */
export default defineComponent({
    name: 'ChartCanvas',
    props: {
        /** 图表是否已就绪；空态或未渲染内容时跳过入场 */
        ready: { type: Boolean, required: true },
        /** 入场时长（毫秒）；0 跳过入场动画 */
        duration: { type: Number, required: true },
        /** 指针或圆弧的读数摘要；入场运行中变化时提前结束，让下一次过渡改用读数更新时长 */
        indicatorReading: { type: String, default: undefined },
    },
    setup(props, { slots }) {
        const root = ref<SVGSVGElement | null>(null);
        const phase = ref<Phase>('idle');
        const previousReading = ref(props.indicatorReading);
        let cleanup: (() => void) | undefined;

        const run = () => {
            cleanup?.();
            cleanup = undefined;
            if (!props.ready || phase.value === 'done') return;
            const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)');
            const finish = () => {
                phase.value = 'done';
            };
            if (!props.duration || preference?.matches) {
                finish();
                return;
            }
            if (phase.value === 'idle') {
                phase.value = 'pending';
                return;
            }

            let frame: number | undefined;
            let timer: number | undefined;
            let observer: IntersectionObserver | undefined;
            const onPreference = () => {
                if (preference?.matches) finish();
            };
            preference?.addEventListener?.('change', onPreference);
            if (phase.value === 'running') {
                timer = window.setTimeout(finish, props.duration);
            } else {
                // 首次 RAF 仍可能早于起始样式的首帧绘制，合并两种状态后浏览器就不会产生过渡。
                const begin = () => {
                    if (frame !== undefined) return;
                    observer?.disconnect();
                    frame = requestAnimationFrame(() => {
                        frame = requestAnimationFrame(() => {
                            phase.value = 'running';
                        });
                    });
                };
                if (typeof IntersectionObserver === 'undefined') begin();
                else {
                    observer = new IntersectionObserver((entries) => {
                        if (entries.some((entry) => entry.isIntersecting)) begin();
                    });
                    if (root.value) observer.observe(root.value);
                }
            }

            cleanup = () => {
                observer?.disconnect();
                if (frame !== undefined) cancelAnimationFrame(frame);
                if (timer !== undefined) window.clearTimeout(timer);
                preference?.removeEventListener?.('change', onPreference);
            };
        };

        // 长入场尚未结束就收到新读数时，下一次 CSS 过渡应采用读数更新时长。
        watch(
            () => [phase.value, props.indicatorReading] as const,
            () => {
                if (phase.value === 'running' && previousReading.value !== props.indicatorReading) phase.value = 'done';
                previousReading.value = props.indicatorReading;
            },
            { flush: 'post' }
        );

        watch(() => [props.ready, phase.value, props.duration] as const, run, { flush: 'post' });

        onMounted(run);
        onBeforeUnmount(() => cleanup?.());

        const finishOnInteraction = () => {
            if (phase.value === 'pending' || phase.value === 'running') phase.value = 'done';
        };

        return () =>
            h(
                'svg',
                {
                    ref: root,
                    'data-entry': props.ready && phase.value !== 'idle' ? phase.value : undefined,
                    style: { '--chart-entry-duration': `${props.duration}ms` },
                    onFocusCapture: finishOnInteraction,
                    onPointerdownCapture: finishOnInteraction,
                },
                slots.default?.()
            );
    },
});
</script>
