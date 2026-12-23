<script setup lang="ts">
import { computed } from 'vue';
import { Typewriter, Title } from '@';
import type { TitleColor } from '@';
import { PAGE_INFO } from './pageInfo';
import ThemeDemo from './pages/ThemeDemo.vue';
import ButtonDemo from './pages/ButtonDemo.vue';
import TitleDemo from './pages/TitleDemo.vue';
import InputDemo from './pages/InputDemo.vue';
import SwitchDemo from './pages/SwitchDemo.vue';
import CardDemo from './pages/CardDemo.vue';
import CollapseDemo from './pages/CollapseDemo.vue';
import ModalDemo from './pages/ModalDemo.vue';
import TypewriterDemo from './pages/TypewriterDemo.vue';
import DividerDemo from './pages/DividerDemo.vue';
import SelectDemo from './pages/SelectDemo.vue';
import CheckboxDemo from './pages/CheckboxDemo.vue';
import RadioDemo from './pages/RadioDemo.vue';
import TooltipDemo from './pages/TooltipDemo.vue';
import TabsDemo from './pages/TabsDemo.vue';
import FooterDemo from './pages/FooterDemo.vue';
import CodeBlockDemo from './pages/CodeBlockDemo.vue';
import TableDemo from './pages/TableDemo.vue';
import FormDemo from './pages/FormDemo.vue';
import TagDemo from './pages/TagDemo.vue';
import ProgressDemo from './pages/ProgressDemo.vue';
import DrawerDemo from './pages/DrawerDemo.vue';
import NotificationDemo from './pages/NotificationDemo.vue';
import SkeletonDemo from './pages/SkeletonDemo.vue';
import BackTopDemo from './pages/BackTopDemo.vue';
import ImageDemo from './pages/ImageDemo.vue';
import DatePickerDemo from './pages/DatePickerDemo.vue';
import TimePickerDemo from './pages/TimePickerDemo.vue';
import CarouselDemo from './pages/CarouselDemo.vue';
import CountdownDemo from './pages/CountdownDemo.vue';
import TimeDemo from './pages/TimeDemo.vue';
import LoadingDemo from './pages/LoadingDemo.vue';
import PaginationDemo from './pages/PaginationDemo.vue';
import CursorDemo from './pages/CursorDemo.vue';
import BackgroundDemo from './pages/BackgroundDemo.vue';
import UploadDemo from './pages/UploadDemo.vue';
import AvatarDemo from './pages/AvatarDemo.vue';
import RateDemo from './pages/RateDemo.vue';
import BadgeDemo from './pages/BadgeDemo.vue';
import CountUpDemo from './pages/CountUpDemo.vue';
import IconDemo from './pages/IconDemo.vue';
import CalendarDemo from './pages/CalendarDemo.vue';
import NoDataDemo from './pages/NoDataDemo.vue';
import ChartDemo from './pages/ChartDemo.vue';

const props = defineProps<{ activeKey: string }>();

const PAGES: Record<string, unknown> = {
    theme: ThemeDemo,
    backtop: BackTopDemo,
    skeleton: SkeletonDemo,
    button: ButtonDemo,
    title: TitleDemo,
    input: InputDemo,
    switch: SwitchDemo,
    card: CardDemo,
    collapse: CollapseDemo,
    modal: ModalDemo,
    typewriter: TypewriterDemo,
    'divider-comp': DividerDemo,
    select: SelectDemo,
    checkbox: CheckboxDemo,
    radio: RadioDemo,
    tooltip: TooltipDemo,
    tabs: TabsDemo,
    footer: FooterDemo,
    codeblock: CodeBlockDemo,
    table: TableDemo,
    form: FormDemo,
    tag: TagDemo,
    progress: ProgressDemo,
    drawer: DrawerDemo,
    notification: NotificationDemo,
    image: ImageDemo,
    datepicker: DatePickerDemo,
    timepicker: TimePickerDemo,
    carousel: CarouselDemo,
    countdown: CountdownDemo,
    time: TimeDemo,
    loading: LoadingDemo,
    pagination: PaginationDemo,
    cursor: CursorDemo,
    background: BackgroundDemo,
    upload: UploadDemo,
    avatar: AvatarDemo,
    rate: RateDemo,
    badge: BadgeDemo,
    countup: CountUpDemo,
    icon: IconDemo,
    calendar: CalendarDemo,
    'no-data': NoDataDemo,
    chart: ChartDemo,
};

// 与 React 版同款：根据 activeKey 哈希固定映射颜色，同页面不抖动
const TITLE_COLORS: TitleColor[] = [
    'lime-green',
    'default',
    'app-pink',
    'purple',
    'app-blue',
    'app-yellow',
    'app-orange',
    'app-red',
    'yellow-green',
    'brown',
    'warm-peach-pink',
];

const titleColor = computed<TitleColor>(() => {
    const sum = props.activeKey.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    return TITLE_COLORS[Math.abs(sum) % TITLE_COLORS.length];
});

const info = computed(() => PAGE_INFO[props.activeKey]);
const PageComponent = computed(() => PAGES[props.activeKey] ?? null);
</script>

<template>
    <template v-if="info && PageComponent">
        <Title size="large" :color="titleColor" :style="{ marginBottom: '30px', marginLeft: '18px' }">
            {{ info.title }}
        </Title>
        <div class="page-desc">
            <Typewriter :key="activeKey" :trigger="activeKey" :speed="30">
                {{ info.desc }}
            </Typewriter>
        </div>
        <component :is="PageComponent" />
    </template>
    <div v-else class="not-found">
        <h2>未找到对应组件</h2>
        <p>activeKey = {{ activeKey }}</p>
    </div>
</template>

<style scoped>
.page-desc {
    font-size: 14px;
    color: var(--animal-text-color);
    margin-bottom: 20px;
    min-height: 40px;
}
.not-found {
    padding: 48px;
    text-align: center;
    color: var(--animal-text-color-secondary);
}
</style>
