// 全局样式 (Less + CSS Custom Properties)
import './styles/index.less';

export * from './theme';

// Nunito（latin subset only）
import '@fontsource/nunito/latin-500.css';
import '@fontsource/nunito/latin-700.css';
import '@fontsource/nunito/latin-900.css';

// Noto Sans SC
import '@fontsource/noto-sans-sc/latin-400.css';
import '@fontsource/noto-sans-sc/latin-500.css';
import '@fontsource/noto-sans-sc/latin-700.css';
import '@fontsource/noto-sans-sc/chinese-simplified-400.css';
import '@fontsource/noto-sans-sc/chinese-simplified-500.css';
import '@fontsource/noto-sans-sc/chinese-simplified-700.css';

// ============================================
// 组件导出（随迁移进度逐步追加）
// ============================================
// 图标不在本包导出 —— 与 React 版 animal-island-ui 一致。
// 731 枚手绘图标由 npm 包 naive-icons-vue 提供（它是本包的依赖），按名字具名导入：
//   import { HeartIcon } from 'naive-icons-vue';
// 本包没有通用 <Icon name="..."> 组件，每枚图标都是独立组件。

// Phase 1 — 基础原子组件
export { Button } from './components/Button';
export type { ButtonProps, ButtonType, ButtonSize, ButtonHTMLType } from './components/Button';

export { Divider } from './components/Divider';
export type { DividerProps, DividerType } from './components/Divider';

export { Cursor } from './components/Cursor';
export type { CursorProps, CursorType } from './components/Cursor';

export { Background } from './components/Background';
export type { BackgroundProps, BackgroundType } from './components/Background';

export { Title } from './components/Title';
export type { TitleProps, TitleSize, TitleColor, TitleVariant } from './components/Title';

// Phase 2 — 表单组件
export { Input } from './components/Input';
export type { InputProps, InputSize } from './components/Input';

export { Switch } from './components/Switch';
export type { SwitchProps, SwitchSize } from './components/Switch';

export { Checkbox } from './components/Checkbox';
export type { CheckboxProps, CheckboxOption, CheckboxSize, CheckboxValue } from './components/Checkbox';

export { Radio } from './components/Radio';
export type { RadioProps, RadioOption, RadioSize, RadioValue } from './components/Radio';

export { Tooltip } from './components/Tooltip';
export type { TooltipProps, TooltipPlacement, TooltipTrigger, TooltipVariant } from './components/Tooltip';

export { Select } from './components/Select';
export type { SelectProps, SelectOption } from './components/Select';

export { Tabs } from './components/Tabs';
export type { TabsProps, TabItem } from './components/Tabs';

export { Form, FormItem, FormProvider, useForm } from './components/Form';
export type {
    ColProps,
    FieldData,
    FormContextValue,
    FormInstance,
    FormItemLayout,
    FormItemProps,
    FormLabelAlign,
    FormLayout,
    FormProps,
    FormProviderProps,
    FormSize,
    NamePath,
    RequiredMark,
    RuleObject,
    RuleRender,
    RuleType,
    Rules,
    ScrollOptions,
    StoreValue,
    ValidateError,
    ValidateInfo,
    ValidateStatus,
} from './components/Form';

// Phase 3 — 容器/反馈组件
export { Card } from './components/Card';
export type { CardProps, CardType, CardColor } from './components/Card';

export { Collapse } from './components/Collapse';
export type { CollapseProps } from './components/Collapse';

export { Modal } from './components/Modal';
export type { ModalProps, ModalVariant } from './components/Modal';

export { Footer } from './components/Footer';
export type { FooterProps } from './components/Footer';

// Phase 4 — 内容/数据展示组件
export { Typewriter } from './components/Typewriter';
export type { TypewriterProps } from './components/Typewriter';

export { CodeBlock } from './components/CodeBlock';
export type { CodeBlockProps } from './components/CodeBlock';

export { Table } from './components/Table';
export type { TableProps, TableColumn, TableRecord, TablePagination } from './components/Table';

export { Pagination } from './components/Pagination';
export type { PaginationProps, PaginationVariant } from './components/Pagination';

// Phase 5 — 补全组件
export { Tag } from './components/Tag';
export type { TagProps, TagSize, TagVariant, TagColor } from './components/Tag';

export { Progress } from './components/Progress';
export type { ProgressProps, ProgressSize, ProgressVariant, ProgressInfoPosition } from './components/Progress';

export { Drawer } from './components/Drawer';
export type { DrawerProps, DrawerPlacement } from './components/Drawer';

export {
    Notification,
    NotificationContainer,
    notificationOpen,
    notificationDestroy,
    NOTIFICATION_DEFAULT_DURATION,
} from './components/Notification';
export type {
    NotificationConfig,
    NotificationItem,
    NotificationPosition,
    NotificationPlacement,
    NotificationStatic,
    NotificationType,
} from './components/Notification';

// Phase 5 — 返回顶部
export { BackTop } from './components/BackTop';
export type { BackTopProps } from './components/BackTop';

// Phase 6 — 骨架屏
export { Skeleton, SkeletonButton, SkeletonInput, SkeletonAvatar } from './components/Skeleton';
export type {
    SkeletonProps,
    SkeletonVariant,
    SkeletonButtonProps,
    SkeletonInputProps,
    SkeletonAvatarProps,
} from './components/Skeleton';

// Phase 7 — 图片
export { Image } from './components/Image';
export type { ImageProps, ImageColor } from './components/Image';

// Phase 8 — 日期/时间选择
export { DatePicker } from './components/DatePicker';
export type { DatePickerProps, DatePickerSize, DatePickerStatus, DatePickerValue } from './components/DatePicker';

export { TimePicker } from './components/TimePicker';
export type { TimePickerProps, TimePickerSize, TimePickerStatus, TimePart } from './components/TimePicker';

// Phase 9 — 轮播与倒计时
export { Time } from './components/Time';
export type { TimeProps, TimeVariant, TimeLocale } from './components/Time';

export { Loading } from './components/Loading';
export type { LoadingProps, LoadingType } from './components/Loading';

export { Carousel } from './components/Carousel';
export type { CarouselProps } from './components/Carousel';

export { Countdown } from './components/Countdown';
export type { CountdownProps, CountdownSize, CountdownVariant } from './components/Countdown';

// Phase 5 — 头像
export { Avatar, AvatarGroup } from './components/Avatar';
export type { AvatarProps, AvatarShape, AvatarSize, AvatarGroupProps } from './components/Avatar';

// Phase 10 — 文件上传
export { Upload } from './components/Upload';
export type {
    UploadProps,
    UploadFile,
    UploadFileStatus,
    UploadListType,
    UploadCustomRequestOptions,
    UploadChangeParam,
    UploadShowUploadList,
    UploadOnChange,
} from './components/Upload';

// Phase 11 — 星级评分
export { Rate } from './components/Rate';
export type { RateProps, RateSize } from './components/Rate';

// Phase 12 — 徽标数
export { Badge } from './components/Badge';
export type { BadgeProps, BadgeSize, BadgeColor } from './components/Badge';

// Phase 13 — 数字滚动
export { CountUp } from './components/CountUp';
export type {
    CountUpProps,
    CountUpSize,
    CountUpVariant,
    CountUpEasing,
    CountUpEasingName,
    CountUpEasingFunction,
    CountUpRenderState,
    CountUpCelebrateOptions,
} from './components/CountUp';

// Phase 14 — 日历
export { Calendar } from './components/Calendar';
export type { CalendarProps, CalendarEvent, CalendarColor, CalendarEventTitle } from './components/Calendar';

// Phase 15 — 空状态
export { NoData } from './components/NoData';
export type { NoDataProps, NoDataSize, NoDataVariant } from './components/NoData';

// Phase 16 — 统计图表（对齐 React Chart）
export { Chart } from './components/Chart';
export type {
    ChartProps,
    ChartType,
    ChartSeries,
    ChartDatum,
    ChartPoint,
    ChartCandle,
    ChartCandleFeature,
    ChartCandleFeatures,
    ChartArcbarAnimationOptions,
    ChartGaugeNeedleAnimationOptions,
    ChartMapRegion,
    ChartDataEvent,
    ChartTooltipOptions,
    ChartTooltipContext,
    ChartTooltipItem,
    ChartTooltipRender,
} from './components/Chart';

// ...（后续阶段陆续启用）
