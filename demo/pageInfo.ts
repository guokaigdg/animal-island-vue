export const PAGE_INFO: Record<string, { title: string; desc: string }> = {
    theme: {
        title: 'Theme 主题',
        desc: '切换全站外观，或用 ConfigProvider 为单个区域设置配色。弹窗也会沿用所在区域的主题。',
    },
    title: {
        title: 'Title 标题',
        desc: '装饰性标题组件 — ribbon 飘带风格，三种尺寸，13 种配色，适用于游戏化页面、活动 Banner 与场景分组',
    },
    button: {
        title: 'Button 按钮',
        desc: '按钮组件 — 支持 primary / dashed / text / link 等类型，danger / ghost / loading / disabled 状态，icon 图标，block 块级，三种尺寸',
    },
    input: {
        title: 'Input 输入框',
        desc: '输入框组件 — 支持三种尺寸、clearable 清除、prefix / suffix 前后缀、error / warning 校验状态、disabled 禁用',
    },
    switch: {
        title: 'Switch 开关',
        desc: '开关组件 — 支持受控 / 非受控、自定义文案、small 尺寸、loading 状态',
    },
    card: {
        title: 'Card 卡片',
        desc: '卡片容器组件 — 支持 default / dashed 两种类型，13 种背景颜色',
    },
    collapse: {
        title: 'Collapse 折叠面板',
        desc: '折叠面板组件 — 支持展开/收起、默认展开、禁用状态',
    },
    footer: {
        title: 'Footer 版权栏',
        desc: '页面底部版权栏，渲染 © 年份 文案，年份缺省取当前年份',
    },
    modal: {
        title: 'Modal 弹窗',
        desc: '模态弹窗组件 — SVG 有机形状裁切、支持标题、关闭按钮、自定义 Footer、ESC / 遮罩关闭',
    },
    typewriter: {
        title: 'Typewriter 打字机',
        desc: '打字机组件 — 按字符逐个显示文本，支持多行与 VNode 富内容，不改变原有样式',
    },
    'divider-comp': {
        title: 'Divider 分割线',
        desc: '分割线组件 — 装饰性分割线',
    },
    select: {
        title: 'Select 选择器',
        desc: '下拉选择器组件 — 支持自定义选项列表，高亮当前选中项',
    },
    checkbox: {
        title: 'Checkbox 多选框',
        desc: '多选框组件 — 支持受控/非受控、水平/垂直排列、三种尺寸、禁用单项或全部禁用',
    },
    radio: {
        title: 'Radio 单选框',
        desc: '单选框组件 — 支持受控/非受控、水平/垂直排列、三种尺寸、禁用单项或全部禁用',
    },
    tooltip: {
        title: 'Tooltip 气泡提示',
        desc: '气泡提示组件 — 支持 12 个方向、hover/click/focus 三种触发，default/island 两种风格，bordered 边框可配置',
    },
    tabs: {
        title: 'Tabs 标签页',
        desc: '标签页组件 — 支持受控/非受控、动画切换',
    },
    codeblock: {
        title: 'CodeBlock 代码高亮',
        desc: '代码高亮组件 — 语法高亮显示，支持自定义样式和类名',
    },
    table: {
        title: 'Table 表格',
        desc: '表格组件 — 支持泛型、列定义、悬浮动画、加载、空态',
    },
    form: {
        title: 'Form 表单',
        desc: '表单组件 — 支持完整校验（required/min/max/pattern/type/自定义）、三种布局、命令式 API、事件回调',
    },
    tag: {
        title: 'Tag 标签',
        desc: '标签组件 — 支持 solid/outlined/dashed 三种风格，13 种颜色，可关闭、可点击',
    },
    progress: {
        title: 'Progress 进度条',
        desc: '进度条组件 — 斜纹动画填充，三种尺寸，百分比文字可放在内部/右侧/上方',
    },
    drawer: {
        title: 'Drawer 抽屉',
        desc: '抽屉组件 — 支持四个方向弹出、背景下沉景深、焦点陷阱、ESC 关闭',
    },
    notification: {
        title: 'Notification 通知',
        desc: '命令式通知组件 — 4 种类型、6 个位置、自动关闭、可点击关闭',
    },
    backtop: {
        title: 'BackTop 返回顶部',
        desc: '返回顶部按钮 — 支持自定义滚动容器、动画时长和可见高度，无浮窗设计',
    },
    skeleton: {
        title: 'Skeleton 骨架屏',
        desc: '骨架屏加载占位组件 — 支持 text / circle / rect / paragraph 四种变体，银白流光动画，Skeleton.Button / Input / Avatar 子组件',
    },
    image: {
        title: 'Image 图片',
        desc: '图片组件 — 白色衬板相框、14 种 Card 底色、懒加载、加载失败占位、点击预览大图（ESC / 遮罩 / 关闭按钮）',
    },
    datepicker: {
        title: 'DatePicker 日期选择',
        desc: '日期选择器 — 日历网格、范围选择、月份/年份切换、禁用日期、今天快捷按钮',
    },
    timepicker: {
        title: 'TimePicker 时间选择',
        desc: '时间选择器 — 时/分/秒滚动列、此刻快捷按钮、步进控制、可清空',
    },
    carousel: {
        title: 'Carousel 轮播图',
        desc: '轮播组件 — 自动播放、悬停/聚焦暂停、箭头与圆点切换、键盘导航（方向键 / Home / End）',
    },
    countdown: {
        title: 'Countdown 倒计时',
        desc: '倒计时组件 — 里程表式单向滚动数字、DD/HH/mm/ss 格式模板、三种尺寸、default/island 风格',
    },
    time: {
        title: 'Time 实时时钟',
        desc: 'HUD 实时时钟 — 星期 / 月日 / HH:MM 展示，冒号每秒闪烁，attrs 透传自定义样式',
    },
    loading: {
        title: 'Loading 加载',
        desc: '全屏加载指示器 — 两种形态：snow 全屏落雪（50 片随机雪花旋转飘落 + 暗角夜空）、circle 圆形扩散展开（右下角一艘随波逐流的帆船）；中央提示文字、delay 防闪烁，结束时渐变消失',
    },
    pagination: {
        title: 'Pagination 分页',
        desc: '分页组件 — 页码/条数受控与非受控、每页条数切换、快速跳转、orange/teal 双配色，可内置于 Table',
    },
    cursor: {
        title: 'Cursor 光标',
        desc: '自定义光标组件 — default 箭头 / raindrop 蓝色雨滴两种风格，forceAll 可选全覆盖或保留交互语义',
    },
    background: {
        title: 'Background 背景',
        desc: '装饰背景壁纸 — dots 波点 / sprinkles 圆柱形彩色针糖两种图案，纯 CSS + 内联 SVG 实现，零图片资源',
    },
    upload: {
        title: 'Upload 上传',
        desc: '文件上传组件 — 奶油胶囊触发钮 / 虚线拖拽区 / text 行列表 / picture 行内缩略图 / picture-card 图片卡片，支持内置 XHR 真实上传、进度与取消、自定义触发区、onExceed 超限提示、内置大图预览',
    },
    avatar: {
        title: 'Avatar 头像',
        desc: '头像组件 — 圆形 / 方形，图片 / 图标 / 文字三种内容形态，文字超宽自动缩放，Avatar.Group 支持叠加展示与超出折叠为 +N',
    },
    rate: {
        title: 'Rate 评分',
        desc: '星级评分组件 — 支持 v-model 受控与 defaultValue 非受控、星星总数自定义、悬停预览、点击同星清空、方向键 / Home / End 键盘操作，选中时星星逐格弹跳并扩散光点',
    },
    badge: {
        title: 'Badge 徽标数',
        desc: '徽标数组件 — 包裹元素显示右上角数字角标，支持 overflowCount 封顶、showZero 零值展示、dot 小红点、small / medium 两档尺寸、12 色调色板、#count 插槽自定义内容，不传被包裹元素即独立使用',
    },
    countup: {
        title: 'CountUp 数字滚动',
        desc: '数字滚动组件 — 从起始值缓动计数到目标值，支持五种内置缓动与自定义缓动函数、小数位 / 千分位格式化、formatter 完全接管、isCounting 暂停续播、repeat 自动重播、前后缀插槽，结束可触发弹跳 + 光环 + 星芒的庆祝动效',
    },
    icon: {
        title: 'Icon 图标',
        desc: '图标集 — 731 个手绘 SVG 贴纸风图标，18 个分类，来自独立 npm 包 naive-icons-vue；每枚图标是独立组件，按名字具名导入，支持 size / color / strokeWidth / fill，与调色板 NAIVE_PALETTE 配合使用',
    },
    calendar: {
        title: 'Calendar 日历',
        desc: '月视图日历组件 — 受控选日期与受控翻月、跨天事项渲染成跨周连续条并支持 +N 折叠、5 种事项配色、起始时间开关、拖拽跨日期创建事项、行高与事项密度随宽度自适应，键盘方向键跨月翻页、Enter / 空格选中',
    },
    'no-data': {
        title: 'NoData 空状态',
        desc: '空状态组件 — 内置空纸箱与放大镜插画，default / search / simple 三种风格，small / medium / large 三档尺寸，虚线奶油边框，标题与说明支持字符串或 VNode，可自定义装饰图标与操作区',
    },
    chart: {
        title: 'Chart 统计图表',
        desc: '统计图表组件 — 19 种图形（柱状/折线/面积/饼/环/玫瑰/雷达/散点/气泡/圆弧/仪表盘/漏斗/词云/K线/时序/地图等），共用岛屿配色、图例筛选、悬浮与点击锁定提示、键盘浏览、数据明细与空态/加载态',
    },
};
