# animal-island-vue 一键提示词

> 给普通用户使用的 self-contained 提示词。把下面整块代码块复制到 Cursor / Claude / ChatGPT / v0 / Bolt / Lovable / Windsurf 等任意 AI 编程工具发送即可。
>
> **AI 会先反问你想做什么页面**（例如「做一个个人博客」、「做一个商品列表」、「做一个 FAQ 页面」），你回答后它再输出**一个 self-contained `index.html` 文件**，**保存后双击即可在浏览器预览**——不需要 npm、不需要打包工具、不需要任何安装。
>
> - **最后同步**：v0.9.5 / 2026-06-02。
> - **真实数据源**：`src/styles/variables.less` + 各组件 `*.less`。
> - **冲突处理**：本文件与源码冲突时，**以源码为准**。新增 / 修改组件时请同步更新本文件。
> - **要 100% 像素级还原**：项目内直接 `npm i animal-island-vue` + `import` 真实组件。

---

````markdown
You are a senior Vue 3 engineer. Generate a **single self-contained `index.html` file** that the user can save to disk and double-click to preview in a browser. It must PERFECTLY match the visual style of the npm package "animal-island-vue" (a natural, cute island-style Vue 3 component library, v0.9.5).

## OUTPUT REQUIREMENTS

- **DELIVER A SINGLE SELF-CONTAINED `index.html` FILE** that the user can save to disk and **double-click to preview directly in any modern browser** — NO build step, NO npm install, NO bundler. The user is non-technical.
- The HTML must use this CDN script inside `<head>` (Vue 3 global build — includes the in-browser template compiler so `template: \`...\`` strings work):
    ```html
    <script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"></script>
    ```
- Write the page logic as a single plain `<script>` block at the bottom of `<body>`. NO Babel, NO `<script type="text/babel">`, NO JSX, NO `.vue` SFC files. Each library component is a plain options object with `props`, `emits`, `setup()` (or `data()`), and a `template: \`...\`` string. Use Vue 3's global API (`Vue.ref`, `Vue.reactive`, `Vue.computed`, `Vue.onMounted`, `Vue.watch`, etc.) — these are all attached to the global `Vue` object exposed by the global build.
- Mount target: `<div id="app"></div>` inside `<body>`. Use `Vue.createApp(App).mount('#app');`.
- Put ALL CSS inline in a single `<style>` block in `<head>` (design tokens on `:root`, then component classes). Do NOT depend on external CSS frameworks. Tailwind is forbidden in this output mode.
- Inject the Modal SVG `<defs>` clip-path block (see Modal section) once at the top of `<body>` so `clip-path: url(#animal-modal-clip)` resolves.
- Every value below is exact. Do NOT round, approximate, or substitute "close" colors.
- The npm package `animal-island-vue` is NOT available via UMD CDN in this offline-HTML mode, so you must **hand-roll the library's components inline as Vue 3 components that mirror the real library's API** (component names, prop names, prop values, `v-model` semantics, slot names). **Always prefer the library API over raw HTML.** Concretely:
    - At the top of the `<script>` block, define inline Vue components with the EXACT names the library exports: `BackTop`, `Button`, `Input`, `Switch`, `Checkbox`, `Radio`, `Card`, `Title`, `Tabs`, `Collapse`, `Modal`, `Select`, `Skeleton`, `SkeletonAvatar`, `SkeletonButton`, `SkeletonInput`, `Tooltip`, `Loading`, `Table`, `Time`, `Divider`, `Footer`, `Cursor`, `Typewriter`, `CodeBlock`. Each component must accept the documented props (e.g. `<Card color="default">`, `<Button type="primary" size="large">`, `<Title color="app-teal" size="large">`, `<Switch v-model="checked" />`).
    - In the page (root `App` component), **compose the UI exclusively with these components in the `template` string** — do NOT write `<div class="card">` / `<button class="btn">` etc. inline. The page should read like real animal-island-vue usage.
    - Only fall back to raw HTML (`<div>`, `<span>`, `<h1>`, `<img>`, layout helpers, page-specific decorations, app-specific widgets) when no library component covers the use case (e.g. page layout, header bar, two-column grid, custom illustration). In that case, still use the design tokens (`var(--text-body)`, `var(--bg-content)` …) instead of raw colors.
    - Forbidden: native `<button>`, native `<input>`, native `<select>`, native checkbox/radio used as visible UI. They MUST be wrapped by the inline `Button` / `Input` / `Select` / `Checkbox` / `Radio` components defined above.
- Vue idioms (don't accidentally write React):
    - Use `class=` (NOT `className=`).
    - Use `@click` (NOT `onClick={...}`), `@input`, `@change`, etc.
    - Two-way bind text inputs / checkbox / switch / select with `v-model` (e.g. `<Input v-model="name" />`, `<Switch v-model="enabled" />`). Internally components use `props.modelValue` + `emit('update:modelValue', next)`. NEVER use a React-style `:value="x" @change="x = ..."` controlled pair.
    - Use `Vue.ref()` for reactive scalars, `Vue.reactive()` for objects, `Vue.computed()` for derived state, `Vue.onMounted()` for mount effects, and a string `ref="el"` on the template + `Vue.ref(null)` in setup for template refs (NOT React's `useRef`/`useState`).
    - Use `v-if` / `v-else` / `v-for="(item, i) in list" :key="i"` for rendering lists (NEVER `array.map(...)` inside a template). Always supply `:key`.
    - Slots replace React children-as-render-prop: use `<slot />`, named slots `<slot name="icon" />`, and at the call site `<template #icon>...</template>`.
    - Use `:prop="expr"` for dynamic binding and `prop="literal"` for static strings.
- The file must work with **zero network access except for the unpkg CDN + Google Fonts** — no other external dependencies.

## TECH STACK CONSTRAINTS

- Fonts: Nunito + Noto Sans SC ONLY. Add to <head>:
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=Noto+Sans+SC:wght@400;500;700&display=swap" rel="stylesheet" />
- Body font-family: Nunito, 'Noto Sans SC', -apple-system, 'PingFang SC', sans-serif;
- Body weight 500, button/heading 600–700, time/Title-ribbon 900, placeholder 400.
- Letter-spacing: body 0.01em, button/heading 0.02em.
- NEVER use system monospace for UI text. Use it only for code blocks.

## DESIGN TOKENS (paste these into :root)

```css
:root {
    /* primary mint teal */
    --primary: #19c8b9;
    --primary-hover: #3dd4c6;
    --primary-active: #11a89b;
    --primary-bg: #e6f9f6;

    /* warm-brown text */
    --text: #794f27; /* headings / sidebar */
    --text-body: #725d42; /* in-component body */
    --text-secondary: #9f927d;
    --text-muted: #8a7b66;
    --text-disabled: #c4b89e;

    /* parchment background */
    --bg: #f8f8f0;
    --bg-content: rgb(247, 243, 223); /* card / modal / table inside */
    --bg-disabled: #f0ece2;

    /* borders */
    --border: #c4b89e;
    --border-hover: #a89878;
    --border-strong: #9f927d;

    /* status */
    --success: #6fba2c;
    --success-active: #5a9e1e;
    --warning: #f5c31c;
    --warning-active: #dba90e;
    --error: #e05a5a;
    --error-active: #c94444;

    /* game-special */
    --focus-yellow: #ffcc00; /* Input/Switch/Checkbox focus — NOT blue */
    --focus-yellow-d: #e0b800;
    --focus-yellow-radio: #f5c31c; /* Radio uses warmer yellow */

    /* 3D shadow taupe */
    --shadow-btn: #bdaea0;
    --shadow-input: #d4c9b4;
    --shadow-switch: #5a9e1e;

    /* radii */
    --r-sm: 12px;
    --r-base: 18px;
    --r-lg: 24px;
    --r-pill: 50px;

    /* motion */
    --ease: cubic-bezier(0.4, 0, 0.2, 1);
    --d-fast: 0.15s;
    --d-base: 0.25s;
    --d-slow: 0.35s;
}
```

## SHADOW SYSTEM (CRITICAL — do not over-apply)

- ONLY `Button(type="primary"|danger+primary)` uses the 3D pixel-stack shadow `0 Npx 0 0 [color]`. Hover lifts +1 (taller shadow), active sinks -1 (shorter shadow).
- `Switch` does NOT have any outer 3D pixel-stack shadow. The track has an INSET shadow only: `inset 0 2px 4px rgba(114,93,66,0.15)` (off) / `inset 0 2px 4px rgba(90,158,30,0.20)` (on). The handle is a flat circle with 2.5px border and NO box-shadow.
- `Input` does NOT show any shadow by default (`shadow` prop defaults to `false`). Only when explicitly opted-in does it apply the 3D pixel-stack shadow described in the Input section. (Status error/warning shadows render regardless.)
- `default`/`dashed`/`text`/`link` buttons use a soft elevation only:
  rest: box-shadow: 0 2px 4px 0 rgba(61, 52, 40, 0.06);
  hover: box-shadow: 0 3px 10px 0 rgba(61, 52, 40, 0.10); transform: translateY(-1px);
- Cards have NO box-shadow. They float on hover with `transform: translateY(-2px);` only. Pattern variants add a 1.5px solid border in the palette hue.
- Switch handle stays vertically centered via `transform: translateY(-50%);` and has a 2.5px border but NO `box-shadow` of its own. Track has only inset shadow (see SHADOW SYSTEM above).

## COMPONENT SPECS (41 components + 731 built-in icons)

### BackTop (返回顶部)

- 钱袋图标浮窗，滚动到 `visibilityHeight` 时显示
- Props: `target` (() => HTMLElement | Window), `visibilityHeight` (number, default 400), `duration` (number, default 300)
- Emits: `click` (MouseEvent). `class` / `style` fall through to the root element.
- Vue API: `<BackTop />` — 无子组件，无额外类型导出

### Button (3 sizes × 5 types)

- Sizes (height / padding-x / font-size / radius):
  small 32px / 16px / 12px / 16px
  middle 45px / 20px / 14px / 50px ← default
  large 48px / 32px / 16px / 24px
- font-weight 600, letter-spacing 0.02em, line-height 1, border-width 2px.
- type="primary":
  color #794f27; bg #f8f8f0; border #f8f8f0;
  rest: box-shadow: 0 5px 0 0 #bdaea0;
  hover: box-shadow: 0 6px 0 0 #bdaea0; transform: translateY(-1px);
  active: box-shadow: 0 1px 0 0 #bdaea0; transform: translateY(2px);
  focus-visible: outline 2px solid #19c8b9; outline-offset 2px;
- `:danger="true"` + primary: same shape, replace #bdaea0 with #c94444. Text white.
- type="default" / "dashed": bg #f8f8f0, border 2px solid #9f927d (dashed: dashed style),
  rest: box-shadow 0 2px 4px 0 rgba(61,52,40,0.06);
  hover: color/border #19c8b9; box-shadow 0 3px 10px 0 rgba(61,52,40,0.10); transform translateY(-1px);
  active: color/border #11a89b; transform translateY(0); box-shadow back to rest.
- type="text" / "link": no border, no rest shadow; same hover color rules.
- loading state: replace bg with diagonal stripe animation:
  background: #0ec4b6;
  background-image: repeating-linear-gradient(-45deg, #0ec4b6 0 10px, #01b0a7 10px 20px);
  background-size: 28.28px 28.28px;
  border: 4px solid #4de2da; color: #fff; box-shadow: none;
  animation: btn-loading 1s linear infinite;
  @keyframes btn-loading { to { background-position: -28.28px 0; } }
- disabled: opacity 0.5; cursor not-allowed; remove shadow.
- `ghost` prop: transparent bg, no box-shadow (keeps border + text color of the chosen type).
- `block` prop: `display: flex; width: 100%`.
- Vue API: `<Button type="primary" size="large" :danger="false" :loading="busy" :disabled="locked" html-type="submit" @click="onSave">Save</Button>`. Default slot for label content. Real lib props: `type`, `size`, `danger`, `ghost`, `block`, `loading`, `disabled`, `htmlType` (NOT `type="danger"` — danger is its own boolean flag).

### Input (3 sizes)

- **Default `:shadow="false"`** — no box-shadow at rest. The `shadow / hover / focus` shadow values below ONLY apply when the user opts in via `shadow` prop. Status (error/warning) and focus rings render regardless.
- Sizes (height / padding-x / font-size / radius / opt-in-shadow):
  small 32px / 14px / 12px / 40px / 0 2px 0 0 #d4c9b4
  middle 40px / 18px / 14px / 50px / 0 3px 0 0 #d4c9b4
  large 48px / 22px / 16px / 50px / 0 4px 0 0 #d4c9b4
- bg rgb(247, 243, 223); border 2px solid #c4b89e; color #725d42; weight 500; letter-spacing 0.01em.
- placeholder color #c4b89e; weight 400.
- prefix/suffix color #a0936e; gap 6px (use `<template #prefix>` / `<template #suffix>` slots).
- hover: border #a89878. (If `shadow` opt-in: also shadow 0 3px 0 0 #c4b89e.)
- focus: border #ffcc00; box-shadow 0 0 0 3px rgba(255,204,0,0.15). (If `shadow` opt-in: also 0 3px 0 0 #e0b800.)
- error: shadow 0 3px 0 0 #c94444. warning: shadow 0 3px 0 0 #dba90e. (status shadows render regardless of `shadow` prop.)
- disabled: bg #ece8dc; color #c4b89e; border #d4c9b4; opacity 0.6; no shadow.
- clear button: 20×20 circle, color #c4b89e, hover bg rgba(114,93,66,0.1) + color #725d42.
- Vue API: `<Input v-model="name" placeholder="..." size="middle" :allow-clear="true" status="error" :shadow="false" />`. Internally: `props.modelValue` + `emit('update:modelValue', e.target.value)`. Slots `#prefix` / `#suffix`. NEVER expose a `:value` + `@change` controlled pair.

### Switch (default 52×28 / small 38×20)

- Track: min-width 52px (small 38px); height 28px (small 20px); border-radius 50px; bg `#d4c9b4`; border `2.5px solid #c4b89e`; inset shadow `inset 0 2px 4px rgba(114,93,66,0.15)`. NO outer box-shadow.
- Handle: 21×21 circle (small 14×14); bg `rgb(247,243,223)`; border `2.5px solid #c4b89e`; border-radius 50%; absolutely positioned `left: 2px` (small: 1px); vertically centered via `top:50%; transform: translateY(-50%)`. Handle has NO `box-shadow`.
- Hover (off): track border `#a89878`.
- ON state: track bg `#86d67a`; border `#6fba2c`; track shadow `inset 0 2px 4px rgba(90,158,30,0.20)`; handle border `#6fba2c`; handle position `left: calc(100% - 24px)` (small: `calc(100% - 16px)`). Hover (on): track bg `#7ccc70`; track border `#5a9e1e`.
- Inner text (slots `#checked` / `#unchecked`): font-size 11px (small 9px), weight 700, color #fff, letter-spacing 0.02em, text-shadow `0 1px 1px rgba(0,0,0,0.1)`; padding `0 8px 0 28px` (off) / `0 28px 0 8px` (on); for small: `0 6px 0 20px` / `0 20px 0 6px`.
- Loading: opacity 0.7; pointer-events none; replace handle inner with 11×11 spinner (2px circle border `#6fba2c` on; `#a89878` off; `border-right-color: transparent`; rotate 0.6s linear infinite).
- Disabled: opacity 0.5; cursor not-allowed.
- focus-visible: outline `2px solid #ffcc00`; outline-offset 2px.
- Vue API: `<Switch v-model="enabled" size="default" :loading="busy" :disabled="locked"><template #checked>ON</template><template #unchecked>OFF</template></Switch>`. Sizes are `'default' | 'small'` (NO `'middle'`).

### Modal (SVG blob clip-path — cannot be replaced with rounded rect)

- Inject ONCE somewhere in body:
    ```html
    <svg style="position:absolute;width:0;height:0" aria-hidden>
        <defs>
            <clipPath id="animal-modal-clip" clipPathUnits="objectBoundingBox">
                <path
                    d="M0.501,0.005 L0.501,0.005 L0.523,0.005 L0.549,0.006 C0.704,0.01,0.796,0.017,0.825,0.027 L0.827,0.028 C0.872,0.045,0.939,0.044,0.978,0.17 C1,0.254,1,0.365,0.99,0.505 L0.988,0.513 C0.979,0.558,0.971,0.598,0.965,0.633 C0.956,0.689,0.979,0.77,0.964,0.865 C0.953,0.928,0.921,0.966,0.869,0.979 C0.821,0.986,0.773,0.992,0.726,0.995 L0.712,0.996 L0.694,0.997 C0.648,1,0.586,1,0.507,1 L0.501,1 L0.464,1 C0.385,1,0.325,0.998,0.283,0.995 C0.234,0.992,0.184,0.987,0.133,0.979 C0.081,0.966,0.05,0.928,0.039,0.865 C0.023,0.77,0.047,0.689,0.037,0.633 C0.031,0.595,0.023,0.552,0.013,0.505 C-0.006,0.365,-0.002,0.254,0.024,0.17 C0.064,0.045,0.13,0.045,0.174,0.028 L0.175,0.028 C0.204,0.017,0.303,0.009,0.474,0.005 L0.501,0.005"
                />
            </clipPath>
        </defs>
    </svg>
    ```
- Modal supports a `variant` prop: `'game'`（默认，异形 blob clip-path 自然外框）| `'default'`（常规圆角矩形）。
- Modal content (game variant): clip-path: url(#animal-modal-clip); bg rgb(247,243,223); padding 48px 48px 32px 48px; color #725d42.
- Backdrop: rgba(40, 30, 20, 0.45); backdrop-filter: blur(2px).
- Confirm button uses game yellow: bg #ffcc00, color #725d42, 3D shadow #e0b800.
- Vue API: `<Modal v-model:open="visible" title="Hello" :width="520" :mask-closable="true" :show-footer="true" :typewriter="true" :type-speed="80" @ok="onOk" @close="onClose">...</Modal>`. Default slot for body, `#title` / `#footer` slots for header / footer overrides. Use `<Teleport to="body">` internally.

### Card (default radius 20px + 13 colors)

- **VISUAL DEFAULT — for the signature animal-island look, layer the polka-dot wallpaper background (see CSS recipe below) onto the Card via inline `:style` or a custom decoration class.** The dot wallpaper is the signature animal-island look. (The published Vue Card exposes `type` + `color` only — there is no `pattern` prop. The wallpaper is achieved by composing `color="<name>"` with the radial-gradient backgrounds shown below, applied via a wrapper style or extra class on the inline implementation.)
- Default (`type="default"`, `color="default"`): bg rgb(247,243,223); padding 16px 24px; color #725d42; weight 500; **no box-shadow**; transition 0.3s ease; hover transform translateY(-2px); cursor pointer.
- `type="dashed"`: bg rgb(250,248,242); border 2px dashed #e8dcc8; no shadow; hover border-color #d4c4a8 + no transform.
- `color` prop (13 solid variants — choose one):
  default rgb(247,243,223)+#725d42 / app-pink #f8a6b2+#fff / purple #b77dee+#fff / app-blue #889df0+#fff / app-yellow #f7cd67+#725d42 / app-orange #e59266+#fff / app-teal #82d5bb+#fff / app-green #8ac68a+#fff / app-red #fc736d+#fff / lime-green #d1da49+#3d5a1a / yellow-green #ecdf52+#725d42 / brown #9a835a+#fff / warm-peach-pink #e18c6f+#fff
- Polka-dot wallpaper recipe (apply via inline style / decoration class — there is NO `pattern` prop on the Vue Card, so layer it yourself):
    ```css
    /* example: pink wallpaper for color="app-pink" */
    background:
        radial-gradient(circle, rgba(248, 166, 178, 0.18) 1.5px, transparent 1.5px) 0 0/28px 28px,
        radial-gradient(circle, rgba(255, 200, 210, 0.12) 1px, transparent 1px) 7px 7px/14px 14px,
        #fde4e8;
    border: 1.5px solid #f8a6b2;
    color: #a85565;
    ```
    Wallpaper values for the other 12 colors follow the same formula: lighten the palette hue ~70% for bg, use the pure palette hue at 0.18 alpha for the 1.5px dots and a paler tint at 0.12 alpha for the 1px dots, set border to the pure palette hue, choose darker readable text (#3d2e1e, #6a3a9a, etc.).
- Vue API: `<Card type="default" color="app-pink">...</Card>`. Default slot for body. Real lib props: `type` (`'default' | 'dashed'`) + `color` (13 names) + `pattern` (`'none'` or any `CardColor` value, 13 dot-overlay variants).

### Title (layer / ribbon / tab — REPLACES old `Card type="title"`)

- Three visual variants (prop `variant`, default **ribbon**):
  - `layer` — double-layer paper: a back sheet offset to the upper-left peeks out behind the front; hover scales 1.06. Front: height 2.1em; padding 0 1.55em; border-radius 0.35em; bg var(--rf); box-shadow 0 0.1em 0.16em rgba(0,0,0,0.08).
  - `ribbon` — game-style banner (swallowtail clip-path ends + fold-shadow triangles + 3deg-tilted front). See structure below.
  - `tab` — folded-corner note: 135° gradient cuts the bottom-right corner + dark triangular dog-ear; hover scales 1.06. bg linear-gradient(135deg, transparent 0.9em, var(--rf) 0.9em); ::after triangle border-color transparent transparent var(--rk) transparent.
- Sizes (font-size of wrapper; everything else in em):
  small 14px / middle 20px / large 28px.
- **ribbon** layered structure: back-tail (swallowtail clip-path) → fold-shadow triangle → 3deg-tilted front face → top text.
  - Wrapper: display inline-flex; height 2em; padding 0 1.6em; weight 800; line-height 1; letter-spacing 0.04em; filter drop-shadow(0 0.08em 0.12em rgba(0,0,0,0.05)).
  - .ribbonText: weight 900; padding-top 0.11em (CJK optical centering); z-index 4.
  - .ribbonBack (z-index 1, width 1.7em, height 1.7em, bottom -0.4em):
    left: clip-path: polygon(100% 0%, 100% 100%, 0% 100%, 30% 50%, 0% 0%);
    right: clip-path: polygon(0% 0%, 100% 0%, 70% 50%, 100% 100%, 0% 100%);
    bg: var(--rb).
  - .ribbonFold (z-index 2, top calc(100% - 0.04em); CSS triangle via border):
    left: border-width: 0 0.95em 0.45em 0; border-color: transparent var(--rk) transparent transparent;
    right: border-width: 0 0 0.45em 0.95em; border-color: transparent transparent transparent var(--rk);
  - .ribbonFront (z-index 3): inset 0 0.1em; border-radius 0.2em; bg var(--rf); transform perspective(11.5em) rotateX(3deg); inset shadow 0 -0.06em 0 rgba(0,0,0,0.05).
- Color attribute drives 4 vars (--rf front / --rb back / --rk fold / --rt text). 13 schemes (shared by all three variants):
  default-green: --rf #27d039 --rb #20992a --rk #115017 --rt #fff
  app-pink: --rf #f8a6b2 --rb #e06880 --rk #a03060 --rt #fff
  purple: --rf #b77dee --rb #9050d0 --rk #5a1a9a --rt #fff
  app-blue: --rf #889df0 --rb #5068d8 --rk #2030a0 --rt #fff
  app-yellow: --rf #f7cd67 --rb #d4a030 --rk #8a6010 --rt #725d42
  app-orange: --rf #e59266 --rb #c06a30 --rk #7a3a10 --rt #fff
  app-teal: --rf #82d5bb --rb #40a880 --rk #186048 --rt #fff
  app-green: --rf #8ac68a --rb #509050 --rk #205020 --rt #fff
  app-red: --rf #fc736d --rb #d43030 --rk #900010 --rt #fff
  lime-green: --rf #d1da49 --rb #90a010 --rk #485800 --rt #3d5a1a
  yellow-green: --rf #ecdf52 --rb #c0b010 --rk #706800 --rt #725d42
  brown: --rf #9a835a --rb #705830 --rk #3a2810 --rt #fff
  warm-peach-pink: --rf #e18c6f --rb #b85a30 --rk #6a2a10 --rt #fff
- Vue API: `<Title size="large" color="app-teal" variant="ribbon">Settings</Title>`. Default slot for the heading text.

### Collapse / Accordion (CSS-only height animation)

- Container: bg rgb(247,243,223); border 2px solid #9f927d; border-radius 18px; margin-bottom 12px.
- Header row: padding 16px 24px; gap 12px; font-size 16px; weight 600; line-height 1.4.
- Toggle icon: 28px circle bg #19c8b9 color #fff; weight 700; border-radius 50%; shadow 0 2px 4px rgba(25,200,185,0.3); content `+` (collapsed) → `−` (expanded), rotated 180deg on expand.
- Animation: display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.3s var(--ease); expanded: 1fr. Inner wrapper overflow: hidden.
- Vue API: a single panel — `<Collapse question="问题？" answer="答案" :default-expanded="false" :disabled="false" v-model:expanded="open" />`. Optionally use `<template #question>...</template>` for a rich header and the default slot for rich body content. Real lib props: `question`, `answer`, `defaultExpanded`, `expanded`, `disabled`. To stack multiple FAQs, render multiple `<Collapse>` instances via `v-for` in the parent (NEVER `.map()` in template).

### Tabs

- Wrapper: bg rgb(247,243,223); border 2px solid #9f927d; border-radius 24px; overflow hidden.
- Tab list: padding 16px; gap 6px; bg rgba(255,255,255,0.6); border-bottom 2px solid #c4b89e.
- Tab item: padding 8px 16px; border-radius 24px (pill); color #725d42; weight 500.
  hover: bg rgba(25,200,185,0.1); color #725d42.
  active: **bg `#0CC0B5` (solid teal)**; **color `#FFF9E3` (cream)**; weight 600; icon scales 1.2.
  Optional `shadow` modifier (default true): box-shadow 0 3px 0 0 #d4c9b4 on active tab.
- Optional leaf decoration on active tab (top-right, 18×18), animated leafWiggle 2s ease-in-out infinite. Toggle via `:leaf-animation="false"` to freeze.
- Vue API: `<Tabs v-model="key" :items="[{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }]" :leaf-animation="true" :shadow="true">`
  `<template #a>Panel A</template><template #b>Panel B</template></Tabs>`. The active panel is rendered via the slot whose name equals the active `key`. Items have only `{ key, label }` — content lives in named slots, NOT on the items objects. Tab list iteration uses `v-for` + `:key` internally (never `.map(...)`).

### Select

- Trigger is **NOT the Input visual** — it's its own design:
  bg `#fff`; border `2px solid #e8dcc8`; border-radius `12px`; padding `8px 13px`; color `#725d42` weight 600.
  hover: border `#d4c4a8`; bg `#fffdf7`. open: arrow rotated 180deg, color `#19c8b9`.
- Dropdown panel: **bg `#FFEEA0` (banana yellow)**; border-radius `28px`; padding `12px 0`; opacity-fade-in 0.2s; z-index 100.
- Option: display flex center; padding `10px 30px 10px 14px`; font 14px/500 #725d42.
  selected: pill bar background effect via ::before/z-index:-1, font-weight 700 (NOT a tinted bg color).
  hover: subtle highlight (no opaque teal tint).
- Placeholder color `#a09080`; arrow color `#a09080`.
- Vue API: `<Select v-model="value" :options="[{ key: 'a', label: 'Apple' }, { key: 'b', label: 'Banana' }]" placeholder="..." :disabled="false" />`. Options use `{ key, label }` shape (the lib uses `key` rather than `value` for option identity). Options rendered via `v-for` with `:key="opt.key"`.
- **Searchable mode** (`showSearch`): the trigger swaps its read-only label for a real `<input role="combobox" aria-autocomplete="list">`; the trigger div then drops `role`/`tabindex`/`aria-*` entirely so the page never exposes two comboboxes. Filtered by `filterOption` (`true` = case-insensitive match over `optionFilterProp` (`'label'` default, `'key'` available), `false` = no filtering, or a predicate `(inputValue, option) => boolean`); empty result renders a disabled `role="option"` not-found node (`notFoundContent`, default 「暂无数据」, or the `#not-found` slot). Space types a space (it is not "confirm") while searching; `Escape` clears the current query first and only closes on a second press. While the input echoes a selected label, typing REPLACES that label instead of appending, so the first keystroke starts the query.
- **Clearable mode** (`allowClear`): a 20px round × button (`clearAriaLabel`, default 「清除」) appears only while the wrapper is hovered AND a value exists AND it is not disabled. It carries `tabindex="-1"` + `mousedown.prevent` so it never steals roving focus, and clicking it moves focus back to the trigger (the button unmounts, which would otherwise drop keyboard focus). Emits `update:modelValue` `''`, `change` `''`, and `clear`.
- Extra emits beyond `update:modelValue` / `change`: `search(string)` (fired on every query change, plus once with `''` when the dropdown closes) and `clear()`.
- Keyboard stays on the combobox only: arrow keys move `aria-activedescendant`, `Home` / `End` jump to first / last filtered option, `Enter` (or `Space` when NOT searching) selects the highlighted one. The clear button keeps its own Enter/Space behavior.

### Skeleton (placeholder loading — 4 sub-components)

- **Main component**: `<Skeleton>` — renders placeholder shapes while content is loading.
- **Sub-components**: `<SkeletonButton>`, `<SkeletonInput>`, `<SkeletonAvatar>` — shape-specific skeleton variants.
- Variants: `text` (default), `circle`, `rect`, `paragraph`.
- Props: `loading` (boolean, default true — when false, shows default slot content), `variant` (`'text' | 'circle' | 'rect' | 'paragraph'`, default `'text'`), `active` (boolean, default true — pulse animation), `rows` (number, default 3 — for paragraph variant), `width` (number|string), `rowWidths` ((number|string)[]), `widthValue` (number|string), `heightValue` (number|string).
- Default slot: content to render when `loading=false`.
- Visual: warm parchment bg `rgb(247,243,223)` for the skeleton container; placeholder shapes use `#e8e2d6` with a subtle pulse animation (opacity 0.5→1) to indicate loading state. Border-radius matches the component type: pill 50px for SkeletonButton, 50px for SkeletonInput, 50% for SkeletonAvatar, 8px for Skeleton rect.
- Vue API:
  ```vue
  <Skeleton :loading="loading" variant="paragraph" :rows="4" active />
  <SkeletonButton />
  <SkeletonInput />
  <SkeletonAvatar />
  <Skeleton :loading="false">Content loaded</Skeleton>
  ```

### Checkbox (square box, sizes 18 / 22 / 28 px)

- Box: bg rgb(247,243,223); border 2.5px solid #c4b89e; border-radius 8px.
- hover: border #19c8b9; transform translateY(-1px).
- checked: bg #19c8b9; border #11a89b; checkmark color #fff weight 700; pop animation 0.15s.
- focus: outline 2px solid #ffcc00; outline-offset 2px.
- disabled: opacity 0.55; bg #f0ece2; border #d4c9b4; label color #c4b89e.
- Label color #725d42 (hover #794f27); weight 500; letter-spacing 0.01em.
- Group: horizontal flex gap 12px / vertical flex-column gap 8px.
- Per-size label font-size: 12 / 14 / 16 px.
- Vue API: `<Checkbox v-model="picks" :options="[{ label: '苹果', value: 'a' }, { label: '香蕉', value: 'b', disabled: true }]" size="middle" direction="horizontal" :disabled="false" />`. The component IS the group — `v-model` is the array of selected values (NOT a single boolean). Real lib props: `modelValue` (string|number array), `options`, `size`, `disabled`, `direction`.

### Radio (heavily-rounded square with check-mark — NOT a circle, NOT a dot)

- API: `<Radio v-model="value" :options="[{ label, value, disabled? }]" size="middle" direction="horizontal" />`. The component IS the group — there is no separate `<Radio>` item + `<RadioGroup>` split. `direction="horizontal" | "vertical"`. Roving tabindex on the focused circle (don't set tabIndex manually).
- Box (`.circle`, sizes small/middle/large): 18×18 / 22×22 / 28×28 px; bg rgb(247,243,223); border 2px solid #c4b89e; border-radius 12 / 14 / 16 px (heavily rounded square — NOT a circle).
- hover: border #19c8b9; transform translateY(-1px).
- checked: bg #19c8b9; border #11a89b; render an SVG CHECKMARK (✓) inside (white stroke 2.5px, `M2 8L6 12L14 4`), 10/12/16 px. Pop animation 0.15s `scale(0.4) → 1.2 → 1`.
- Item label: color #725d42 (checked: #794f27); weight 500; letter-spacing 0.01em; font-size 12 / 14 / 16 px.
- focus-visible on the circle: outline 2px solid #ffcc00; outline-offset 2px (warmer than other inputs would be `#f5c31c`, but the source uses `#ffcc00`).
- disabled: opacity 0.55; bg #f0ece2; border #d4c9b4; label #c4b89e; cursor not-allowed.
- Group container: flex, gap 16px (horizontal) / 8px (vertical); flex-wrap allowed.

### Tooltip (two distinct variants — do not confuse)

- variant="default": bg rgb(247,243,223); border 2px solid #c4b89e; border-radius 16px;
  padding 6px 12px; max-width 240px; font 12px/500 #725d42; line-height 1.5;
  shadow 0 3px 10px rgba(61,52,40,0.10); z-index 100; gap 10px from trigger;
  arrow 8px diamond with border-radius 2px.
- variant="island": bg transparent; no border; no box-shadow; padding 12px 20px; max-width 280px;
  weight 600; line-height 1.55; text-align center; arrow is a 14px circle dot with drop-shadow 0 4px 14px rgba(121,79,39,0.14).
- Placements (12): `top` / `bottom` / `left` / `right` + each with `-start` / `-end` (e.g. `top-start`, `bottom-end`).
- Vue API: `<Tooltip title="Tip text" placement="top" trigger="hover" variant="default" :bordered="true"><Button>Hover me</Button></Tooltip>`. The default slot is the trigger; pass tip content via the `title` prop OR `<template #title>...</template>` slot for rich content. Triggers: `'hover' | 'focus' | 'click'`.

### Table

- Wrapper: bg rgb(247,243,223); border-radius 20px; padding 6px (NO border).
- Header cell: padding 16px 20px; font 14px/700 #725d42; letter-spacing 0.02em; ::after divider 1px dashed (6px on / 6px off) rgb(240,232,216).
- Body cell: padding 14px 20px; font 14px/500 #725d42; line-height 1.6; same dashed bottom divider via ::after.
- Striped rows: bg rgba(248,248,240,0.6).
- Row hover: solid light teal + inner radius
  background-color: #d6f0ea; border-radius: 30px. Deep-brown text needs no recolor, so there is no text-color flicker.
- Empty: padding 60px 20px; text-align center; color #9f927d; icon opacity 0.5.
- Loading overlay: rgba(247,243,223,0.8) + backdrop-filter blur(2px); spinner #19c8b9.
- Vue API: `<Table :columns="cols" :data-source="rows" row-key="id" :striped="true" :show-header="true" :loading="false" empty-text="暂无数据" />`. `cols` items: `{ title, dataIndex, render?, width?, align?, style? }`. For rich cell rendering, prefer the `cell-{dataIndex}` named slot over `render`. Both `cols` and `rows` arrays are iterated with `v-for` + `:key` internally — never `.map(...)` in the template.

### Footer (copyright bar)

- No `type` prop. width 100%; a copyright bar rendering `© {year} {text}`, year defaults to the current year.
- Props: `text` (string, default `'All Rights Reserved.'`), `year` (number — override the displayed year). `class` / `style` fall through to the root `<footer>` element.

### Divider

- 9 types, all height 12px; background center/contain no-repeat:
  line-brown (default, SVG fill #D8D0C3), line-teal (SVG), line-white (SVG), line-yellow (SVG), wave-yellow (SVG),
  dashed-brown, dashed-teal, dashed-white, dashed-yellow.

### Cursor (wrapper)

- Wraps default-slot content, applies inline-SVG data-URI cursors with !important (and same on all descendants when forceAll). Two `type` styles: `default` 28×28 geometric arrow (fill #fff7e6, stroke #794f27, hotspot 6 4) and `raindrop` 32×32 blue drop (fill #74ccff, stroke #2e86ab, hotspot 16 6). Zero image assets. `forceAll` prop (default true) controls whether the override cascades to all descendants; `forceAll=false` keeps native pointer/text/not-allowed on interactive descendants.
- Vue API: `<Cursor :force-all="true">...</Cursor>` — wraps the app or a region via the default slot; `<Cursor type="raindrop">...</Cursor>` for the raindrop style.

### Background (wallpaper container)

- Decorative full-width wallpaper. `type` prop (18 types): `default` (cream polka dots, two offset radial-gradient dot grids 28px + 14px on rgb(247,243,223)); `grid` (24px grid of 1px #c4b89e lines); `dots-dark-green` (green dots on #bfe3bf); `sprinkles` = three coprime tiles (190×170 / 230×195 / 255×215) of inline-SVG capsule sprinkles (rounded rects with shared vertical highlight gradient simulating lit cylinders, LCM repeat ≈ 220000×280000px = visually random) on #fdf3e3 cream; `sweet-corner` / `coffee-break` = scene wallpapers (the same 2560×1440 transparent-background scene SVGs used by Progress `fill` scene variants) drawn with `background-size: cover`, centered, no repeat, over a cream #fdf3e3 base — the SVG URL is injected from the component (`backgroundImage` inline style); the remaining 12 `dots-*` pastel dot wallpapers whose base colors match the Card `pattern-*` series.
- Container: position relative; width 100%; min-height 100%; children render on top of the pattern. Give explicit height via style.
- Vue API: `<Background type="sprinkles" style="min-height:200px; padding:24px">content</Background>`; scene wallpapers via `<Background type="sweet-corner" style="height:200px" />`.

### Typewriter

- Recursively truncates the default slot's vnode tree by character count, preserves element structure, class, inline styles. Returns a fragment (no extra wrapping div/span — zero layout impact).
- Default speed 90ms/char. Restart by changing the `trigger` prop (any value).
- Vue API: `<Typewriter :speed="90" :trigger="key" :auto-play="true">...rich text...</Typewriter>`. Also accepts a `text="..."` prop instead of slot content. Emits `done` when the animation finishes.

### CodeBlock (dark JSX/TS only, with copy button)

- Container: padding 20px 24px; bg #2b2118; border 1px solid #3d3028; border-radius 20px;
  font-size 14px; line-height 1.7; tab-size 4;
  font-family 'SF Mono','Fira Code','Cascadia Code',Consolas,monospace; weight 600;
  white-space pre; overflow auto; default text #e8d5bc.
- Token colors:
  comment #6b5e50 string #a8d4a0 keyword #d4a0e0 react #e06c75
  component #80c0e0 func #61afef prop #e8c87a jsx #f0a870
  operator #d4b896
- Vue API: `<CodeBlock :code="codeString" />`.
- Copy button (default on): top-right pill (top 12px / right 12px, 32px height, 50px radius,
  bg rgba(61,48,40,0.94), text #e8d5bc 12px/700); copies code via Clipboard API with
  execCommand fallback; states 复制 → 已复制 / 复制失败, auto-reset 2s; `@copy` event on success.
  Hide via `:copyable="false"`. When visible and padding not customised, pre gets padding-right 96px.

### Drawer (slide-in panel)

- Props: `open` (required, boolean), `title` (string), `placement` (`'left' | 'right' | 'top' | 'bottom'`, default `'right'`), `width` (number|string, default 378), `height` (number|string, default 300), `maskClosable` (boolean, default true), `pushBackground` (boolean, default true — applies depth-of-field effect to background content), `footer` (string), `maskStyle` (CSSProperties).
- Emits: `close` (when mask clicked or ESC pressed).
- Slots: `default` (body), `footer` (rich footer override).
- Focus trap: ESC to close, Tab cycle within the drawer, focus restoration on close.
- Body scroll lock when open. Push-background effect: siblings get scale + rounded corners (no blur).
- Vue API: `<Drawer v-model:open="open" title="Settings" placement="right">...</Drawer>`.

### Notification (imperative toast API)

- Not a component — it's a **command-style API** (like antd's `message`). `NotificationContainer` mounts the DOM layer; `Notification.open()`, `.success()`, `.info()`, `.warning()`, `.error()` push items.
- Config: `message` (string, required), `description` (string), `duration` (number, seconds, default 4.5; 0 = no auto-close), `position` (`'top' | 'topLeft' | 'topRight' | 'bottom' | 'bottomLeft' | 'bottomRight'`, default `'top'`), `icon` (VNode), `btn` (VNode), `key` (string), `onClose` (fn), `onClick` (fn), `closeIcon` (VNode), `className`, `style` (CSSProperties).
- `.destroy(key?)` — removes a specific notification or all.
- NotificationView styling: colored left border per type (success green, info teal, warning yellow, error red), warm parchment bg, rounded 16px, 4.5s auto-dismiss, slide-in entrance animation.
- Vue API: `import { Notification } from 'animal-island-vue'; Notification.success({ message: 'Saved', description: 'Your island is safe.' });`. Mount `<NotificationContainer />` once in the app root.

### Progress (linear progress bar)

- Props: `percent` (number, 0–100, required), `size` (`'small' | 'middle' | 'large'`, default `'middle'`), `showInfo` (boolean, default true), `infoPosition` (`'inside' | 'right' | 'top'`, default `'inside'`), `infoFormat` (fn: `(percent) => string`), `duration` (number, default 0.6 — fill width animation seconds; 0 = no animation).
- Track: bg `#f8f8f0`, border `2px solid #e8dcc8`, inset shadow, border-radius 999px. Fill: mint teal `#19c8b9` with 3D bottom shadow, height 12/16/20px (small/middle/large).
- Info text: font-weight 700, color `#725d42`. Inside the fill (white text on fill) or to the right or top.
- Vue API: `<Progress :percent="65" size="middle" info-position="right" />`.

### Tag (pill-shaped label)

- Props: `size` (`'small' | 'medium' | 'large'`, default `'medium'`), `variant` (`'solid' | 'outlined' | 'dashed'`, default `'solid'`), `color` (13 palette colors: `'default' | 'app-pink' | 'purple' | 'app-blue' | 'app-yellow' | 'app-orange' | 'app-teal' | 'app-green' | 'app-red' | 'lime-green' | 'yellow-green' | 'brown' | 'warm-peach-pink'`, default `'default'`), `closable` (boolean, default false), `disabled` (boolean, default false).
- Emits: `close` (when close button clicked).
- Slots: `default` (label content).
- Visual: pill shape (border-radius 999px), font-weight 600, 1.5px border. Solid variant uses warm parchment bg + brown border. Outlined = transparent bg. Dashed = dashed border. Color variants tint the background/border with the palette hue.
- Sizes: small 24px/12px, medium 29px/13px, large 34px/15px (height/font-size).
- Interaction: when `@click` is bound, acts as a clickable button with Enter/Space keyboard support. `disabled` removes interaction.
- Vue API: `<Tag color="app-pink" closable @close="removeTag">Hello</Tag>`.

### Form (declarative form with validation)

- 3 sub-components + 1 hook: `<Form>`, `<FormItem>`, `<FormProvider>`, `useForm()`.
- **Form props**: `form` (FormInstance from useForm), `initialValues`, `layout` (`'horizontal' | 'vertical' | 'inline'`, default `'horizontal'`), `labelAlign` (`'left' | 'right'`), `labelCol` / `wrapperCol` (grid `{ span, offset }`), `size` (`'small' | 'middle' | 'large'`), `disabled`, `colon` (boolean, default true), `requiredMark` (boolean | `'optional'`), `onFinish`, `onFinishFailed`, `onValuesChange`, `onReset`.
- **FormItem props**: `name` (NamePath — string | number | array, supports nested `"user.name"`), `label` (string), `rules` (RuleObject[]), `required` (boolean), `dependencies` (NamePath[]), `valuePropName` (default `'modelValue'`), `trigger` (default `'onUpdate:modelValue'`), `getValueFromEvent` (fn), `normalize` (fn), `hidden`, `hasFeedback`, `validateStatus`, `help`, `noStyle`, `labelCol`, `wrapperCol`, `colon`, `requiredMark`, `layout`, `initialValue`.
- **RuleObject**: `required`, `message`, `min`, `max`, `len`, `pattern` (RegExp), `whitespace`, `type` (`'string' | 'number' | 'boolean' | 'integer' | 'float' | 'array' | 'object' | 'email' | 'url' | 'date'`), `validator` (async fn).
- **FormInstance methods** (from `useForm()`): `getFieldValue`, `getFieldsValue`, `setFieldValue`, `setFieldsValue`, `resetFields`, `validateFields`, `submit`, `setFields`, `isFieldTouched`, `isFieldValidating`, `getFieldError`, `scrollToField`.
- Visual: horizontal layout by default — label left, control right. Vertical stacks them. Inline places them in a row. Error state shows red border + message. HasFeedback adds status icon.
- Vue API: `const [form] = useForm();` then `<Form :form="form" @finish="onSave"><FormItem name="email" label="Email" :rules="[{ required: true, type: 'email' }]"><Input v-model="email" /></FormItem></Form>`.

### Image (framed photo with click-to-preview)

- **Props**: `src` (string, required), `alt` (string, default `''` — empty = decorative), `width` / `height` (number | string; numbers get `px` appended), `color` (`ImageColor`, default `'white'` — 14 Card-pattern palette colors without dots: `'white' | 'default' | 'app-pink' | 'purple' | 'app-blue' | 'app-yellow' | 'app-orange' | 'app-teal' | 'app-green' | 'app-red' | 'lime-green' | 'yellow-green' | 'brown' | 'warm-peach-pink'`), `lazy` (boolean, default false → native `loading="lazy"`), `preview` (boolean, default true).
- **Emits**: `load` (native Event), `error` (native Event).
- Visual: white padded frame (`#fff`, 12px padding, 8px radius, soft shadow) wraps the `<img>`. Image fades in (opacity 0→1) on load. On error: frame shows camera icon + "图片加载失败" text, `role="img"` with `aria-label` (falls back to alt or the failure text).
- `preview=true` (default): frame is a `<button>` (native Enter/Space activation, `cursor: zoom-in`). Click opens a full-size preview teleported to `document.body` via `<Teleport>` — dark mask + centered `<img>` (max 88vw/86vh, 20px radius). Close via ESC, mask click, or close button (top-right, 40px circle). Focus trap: close button auto-focused on open, Tab cycles within, focus restored to trigger on close.
- `preview=false`: frame is a `<span>`, no click handler.
- Non-scoped global Less + BEM (`.animal-image*`), matching Drawer convention so Teleport content is styled.

### DatePicker (calendar date picker)

- Props: `modelValue` (`string | [string, string] | null`, v-model — date `YYYY-MM-DD` / range `[start, end]`), `defaultValue` (non-controlled), `range` (boolean — linked range selection), `picker` (`'date' | 'month'`), `placeholder`, `disabled`, `allowClear`, `size` (`'small' | 'middle' | 'large'`), `status` (`'error' | 'warning'`), `format` (default `'YYYY-MM-DD'`, tokens `YYYY/MM/DD/M/D`), `disabledDate` (fn → true = disabled), `showToday` (default true), `open` (`v-model:open`).
- Emits: `update:modelValue`, `change`, `update:open`.
- Visual: white capsule trigger (`#fffbe7`, 50px radius) matching Input; popup panel `#fffdf7`, 20px radius, 1.5px `#e8dcc8` border. Calendar grid: weekday header + 42 cells; header year/month clicks switch to 3×4 grids; selected day amber `#ffb400`, today teal `#19c8b9`, outside cells muted, disabled grey. Footer: 「今天」+「确定」. Click-outside closes; ESC closes; Enter confirms.
- Vue API: `<DatePicker v-model="date" />`, `<DatePicker v-model="range" range />`, `<DatePicker picker="month" />`.

### TimePicker (rolling time picker)

- Props: `modelValue` (`string | null`, v-model, `HH:mm:ss`), `defaultValue`, `placeholder` (default '请选择时间'), `disabled`, `allowClear`, `size`, `status`, `format` (default `'HH:mm:ss'`; tokens `HH/mm/ss/H/m/s`; contains `ss` → seconds column), `hourStep`/`minuteStep`/`secondStep` (default 1), `open` (`v-model:open`).
- Emits: `update:modelValue`, `change`, `update:open`.
- Visual: hour/minute/second scroll columns (28px options, selected centered on open); hover `#ffd54f`, selected amber `#ffb400` white text; footer 「此刻」(set to now) + 「确定」. Panel width 248px (172px without seconds). Click-outside closes; ESC closes; Enter confirms.
- Vue API: `<TimePicker v-model="time" />`, `<TimePicker format="HH:mm" :minute-step="15" />`.

### Carousel (accessible image carousel)

- Props: `modelValue` (number, v-model — active index), `defaultActiveIndex` (default 0), `autoplay` (default false), `interval` (ms, default 3000, clamped to ≥ 1000), `loop` (default true), `showArrows` / `showDots` (default true), `pauseOnHover` (default true — keyboard focus always pauses), `ariaLabel` (default '轮播图').
- Emits: `update:modelValue`, `change` (index).
- Content: default slot — each direct child element is one slide.
- Visual: viewport `rgb(247,243,223)` bg, 20px radius, min-height 180px; slides fade + 18px translateX over 0.3s `cubic-bezier(0.4,0,0.2,1)`; 42px circular white arrows (9×9 chevron via ::before borders) 14px from edges (36px / 8px on ≤480px); pill dot bar (white 85%, 50px radius) with 10px dots, active stretches to 24px teal `#19c8b9`; top-right 58×32 pill play/pause button (autoplay only).
- A11y: `role="region"` + `aria-roledescription="carousel"` + focusable; slides are `role="group"` with `第 N 张，共 M 张` labels and `aria-hidden`; dots/arrows labelled; ArrowLeft/ArrowRight/Home/End keyboard nav; non-loop disables boundary arrows; single slide renders no controls.
- Vue API: `<Carousel v-model="active" autoplay :interval="3500">` with slide children.

### Countdown (odometer-style countdown)

- Props: `value` (number | Date, required — deadline), `format` (default `'HH:mm:ss'`, tokens DD/HH/mm/ss, literals rendered as separators), `size` (`'small' | 'middle' | 'large'`, default 'middle'), `variant` (`'default' | 'island'`), `bordered` (default false — 1.5px `#d4c9b4` border on digit units).
- Emits: `change` (remaining ms), `finish` (fires once at zero; timer cleared afterwards; value change restarts).
- Slot: `#prefix` (label before the countdown).
- Visual: default = white bg + soft shadow, island = `rgb(247,243,223)` + 2px dashed `#d4c4a8`; digit units = 12px-radius gradient `linear-gradient(180deg,#fff,#f8f8f0)` blocks; digits color `#8b7355` weight 900 tabular-nums; each digit is a 20-face strip (0-9 twice) scrolling one-way downward via `translateY` (5% per face, 0.35s ease); colon weight 900, top -0.08em; sizes: container 40/48/56px, digits 20/26/34px.
- A11y: `role="timer"` `aria-live="off"`; rolling strips `aria-hidden`, sr-only text carries the full formatted value.
- Vue API: `<Countdown :value="deadline" format="DD 天 HH:mm:ss" variant="island"><template #prefix>活动结束还有</template></Countdown>`.

### Pagination (client-side pagination)

- Props: `total` (number, required), `current` (v-model:current, controlled page), `defaultCurrent` (default 1), `pageSize` (v-model:pageSize, controlled size), `defaultPageSize` (default 10), `showSizeChanger` (default false), `pageSizeOptions` (default `[10, 20, 50, 100]`), `showQuickJumper` (default false), `showTotal` (default false), `disabled` (default false), `variant` (`'orange' | 'teal'`, default 'orange').
- Emits: `update:current` (page), `update:pageSize` (size), `change` (page, pageSize), `showSizeChange` (current, size).
- Visual: ghost circular 32px page cells (transparent bg); orange variant hover `#ffd54f` / active `#ffc107` (hover `#ffb400`); teal variant hover `#e6f9f6` + text `#19c8b9` / active `#19c8b9` (hover `#3dd4c6`); active = white text weight 700, default cursor; ellipsis `#c4b89e` weight 900; total text 13px 600 `#a09080`; size changer = Select-style white 34px trigger with 2px `#e8dcc8` border + 12px radius, caret rotates 180° when open, `#ffeea0` 28px-radius listbox popping UP with gold pill bar (`#ffcc00`, 30% opacity) + finger cursor on hover; quick jumper = 52×32px cream `#fffbe7` pill input, no border, no focus emphasis.
- Behavior: ≤7 pages render all; >7 pages render first/last + current±1 + ellipses; prev/next disabled at boundaries; size change clamps current page into new page count; jumper accepts digits only, jumps on Enter/blur, clamps to bounds and clears.
- A11y: `nav[aria-label="分页"]`; active page `aria-current="page"`; prev/next `aria-label="上一页/下一页"`; size trigger `aria-haspopup="listbox"` + `aria-expanded`; options `role="option"` + `aria-selected`; jumper input `aria-label="跳转到指定页"`; ellipses `aria-hidden`.
- Vue API: `<Pagination v-model:current="page" v-model:page-size="pageSize" :total="500" show-total show-quick-jumper />`; Table integration: `<Table :pagination="{ defaultPageSize: 5, showTotal: true, showSizeChanger: true }" />` (total computed from dataSource).

### Icon（图标来自 naive-icons-vue）

- 图标**不是本组件库的组件**，由独立 npm 包 `naive-icons-vue` 提供：731 枚手绘贴纸风图标，与 React 版 `naive-icons` 是同一套设计。本库没有通用 `<Icon name="...">` 组件。
- 用法：`import { HeartIcon } from 'naive-icons-vue'`，模板里 `<HeartIcon :size="32" color="#e76f51" />`。每枚图标都是独立组件，按名字具名导入。
- 图标组件 props：`size`（number | string，默认 24）、`color`（描边色，默认 `#2A2A2A`）、`strokeWidth`（默认 3.5，内层描边等比缩放，层次不变）、`fill`（默认 `none`，只作用于根 `<svg>`，内层填充是设计值）、`title`（无障碍标题，设置 `role="img"`）。`id` / `class` / `style` / `data-*` / `aria-*` 透传渲染元素。
- 同包还导出 `NAIVE_PALETTE`（10 色板）、`iconNames`（运行时图标 id 数组）、`createIcon`（自建图标工厂）。升级图标 = 升级 `naive-icons-vue` 依赖。

### Time (HUD clock)

- No props. HUD-style live clock — weekday + month-day + HH:MM, updates every second, blinking colon. English (no i18n) and 24-hour only. Attrs fall through; style via `class` / `style`.

### Loading (overlay)

- Two shapes. `type="snow"` (default) — fullscreen night-sky snowfall scene (`position: fixed; inset: 0`, base `#0b101a`): 50 white round flakes (1–6px, random size/left), each rotating as it falls on its own 6–12s linear duration with a negative delay so the first frame is already full of snow. An `aria-hidden` snowfall layer plus a centred vignette (`radial-gradient`, transparent 55% → `rgba(5,10,20,.6)`). `type="circle"` — no snowfall; on close it opens an ever-growing transparent circular hole from the centre (`mask-image: radial-gradient`) that reveals the content underneath, with a sailboat bobbing on the waves in the bottom-right corner; `showBoat={false}` keeps only the mask.
- Props: `type` ('snow' | 'circle', default 'snow'), `showBoat` (boolean, default true — circle shape only), `active` (boolean, default true — false keeps the screen mounted: the snowfall shape gets the `exiting` class, `opacity: 0` + `pointer-events: none`, fading out over `fadeDuration` seconds before unmounting; the circle shape gets the `masking` class and the reveal radius is driven by the `--animal-loading-mask-r` custom property over the same duration; flipping back mid-transition cancels the timer), `tip` (string | VNode — centred caption; omit for a visually-hidden 加载中), `delay` (number, ms, default 0 — re-arms on every active→true, prevents flicker on fast loads), `fadeDuration` (number, seconds, default 0.6), `zIndex` (number, default 3000, above Notification's 2000). Attrs fall through to the root; root carries `role="status"`.
- Never mount it inside a `position: relative` box or put children inside it — it is a self-contained fullscreen scene.

### Upload (file upload)

- File upload with a cream capsule trigger / dashed drag zone / text row list / **picture** inline-thumbnail rows / picture-card tiles, animal-island cream base + mint-teal (#19c8b9) progress. Controlled via `v-model` (or `defaultFileList`); `beforeUpload` can skip or transform a file, `customRequest` plugs in real uploads (otherwise a timer simulates progress). `action` switches to a native XHR upload with real progress, cancel-on-remove and `file.response`/`file.error`. Image files auto-generate an ObjectURL into `thumbUrl`; built-in lightbox preview opens on image click unless the consumer listens to `preview`. Deleting reports `status:'removed'` via `change`.
- Props: `accept`, `multiple` (default false), `maxCount` (=1 replaces, >1 keeps earliest N and drops extras), `disabled` (default false), `directory`, `modelValue` (UploadFile[], v-model), `defaultFileList` (default []), `listType` ('text' | 'picture' | 'picture-card', default 'text'), `showUploadList` (boolean | {showPreviewIcon, showRemoveIcon}), `drag` (default false), `tip`, `ariaLabel` (default '上传文件'), `beforeUpload`, `customRequest`, `action`, `method` (default POST), `headers`, `data`, `name` (default 'file'), `withCredentials`, `onRemove`. Emits `update:modelValue`, `change` ({ file, fileList, event? }), `preview` (file), `exceed` (files, fileList).

### Avatar (circle / square)

- Avatar: a filled circle (border-radius 999px; `shape="square"` = 8px-cornered square) on `@primary-color-bg` (#e6f9f6) cream-teal fill with mint-teal (#19c8b9) text, `font-weight 600`, and a 2px cream (#f8f8f0) border when in placeholder state for a sticker feel. `size` = 'small' 32 / 'middle' 40 / 'large' 48, or any pixel number (numeric font-size = round(px × 0.4), min 12).
- Three content shapes: **image** (`src` fills via `<img style="object-fit:cover">`, `alt` a11y, load failure auto-falls back to icon/text unless `onError` returns false), **icon** (a component child, or the `icon` VNode prop, else the default user icon at font-size = px × 0.5), **text** (string/number children inside a center-aligned `.string` span; auto-shrinks font-size when the text overflows `px − gap×2`). Empty state → default user icon with `role="img"` + `aria-label="avatar"`.
- `gap` (default 4) = padding between text/icon and the boundary.
- **AvatarGroup** stacks avatars with a 2px cream gap and negative margin (gap), `maxCount` collapses extras into a "+N" badge (font-size 14px), and injects group-level `size` / `shape` into children that don't set their own.

### Rate (star rating on native radio inputs)

- API: `<Rate v-model="score" />`, or uncontrolled via `:default-value="3"`. Props: `modelValue` / `value` (controlled, `value` wins — React prop alias), `defaultValue` (default 0), `count` (default 5), `size` ('small' 20px / 'middle' 26px / 'large' 34px), `readonly`, `allowClear` (default true). Emits `update:modelValue` and `change` (both `number`; clearing reports 0).
- Root `role="radiogroup"` with `aria-label="评分"` (overridable); each star is a visually hidden native `radio` with `aria-label="N 星"`, so single-select semantics and keyboard support are free. `.item` hover `translateY(-1px)`; focus-visible ring `outline 2px solid @warning-color` offset 1px.
- Star icon: built-in `StarIcon` (stroke #2A2A2A). Unselected = stroke only (@text-color-disabled) with `fill-opacity 0` on the path and `opacity 0` on the two eye circles; selected = stroke @warning-color-active, path fill-opacity 1, circles opacity 1, all fading over @motion-duration-base.
- Values are clamped to `[0, count]` and rounded, so a 4.6 average lights 5 stars and a stale high value after `count` shrinks stays selectable. Roving tabindex: exactly one star is in the tab order (the selected one, or the first when unrated); ArrowRight/ArrowUp +1, ArrowLeft/ArrowDown −1 (min 1), `Home` 1, `End` count — each moves focus and commits.
- Hover previews without committing; `readonly` shows the true value, disables the inputs, sets `aria-readonly`, and ignores hover and keys. Clicking the already-selected star clears to 0 when `allowClear`.
- Increase-only animation: newly lit stars pop in sequence via `--rate-pop-delay` (60ms apart) and the last one emits a six-point `splash` ring (22px base circle scaled by `--rate-splash-scale`, six box-shadows, no fill). Both remount via `key` to replay; both respect `prefers-reduced-motion`.
- **Vue-only notes**: bind `click` only (never `change`) — a native radio fires `change` on a new selection while the clear branch needs a repeated click, and reading the updated checked value in both makes a fresh selection clear itself instantly. Read the previous clamped value BEFORE writing the ref (Vue refs update synchronously, so a later read yields `from === to` and the animation never fires). In controlled mode, re-sync the inputs' `checked` on `nextTick`, because the browser mutates it even when the parent rejects the value and Vue only writes back when the vnode value changes.

### Badge (numeric / dot indicator on a `<sup>`)

- API: `<Badge :count="5"><Tag>未读</Tag></Badge>`, `overflowCount` (default 99), `showZero` (default false), `dot` (default false), `size` ('small' 16px / 'medium' 20px, default 'medium'; dot is always 10px), `color` (12-value palette shared with Card / Tag, default 'app-red'). Default slot = the wrapped element; `#count` slot replaces `count` entirely. Native `title` is the indicator tooltip.
- Root is `position: relative` inline-flex; the indicator is a `<sup>` at `top/right: 0` + `translate(50%, -50%)`, 2px cream (@bg-color) ring, @shadow-sm, `border-radius 999px`, entry animation `animal-badge-zoom-in` 0.25s from `scale(0.6)`.
- Overflow: only pure numbers / numeric strings are clamped (100 → `99+`); anything else renders verbatim. The untruncated value stays in `title`.
- Box shape: content ≤ 2 characters locks `width == height` for a true circle; 3+ characters (`100`, `99+`) and two full-width CJK chars fall back to a capsule. Font sizes 10px / 9px because the 2px ring leaves only a 16px inner well in the 20px circle.
- Visibility: `0` / `'0'` hidden unless `showZero`; empty or whitespace-only `count` renders no indicator, but `dot` still shows its dot. `dot` never sets `title`.
- Standalone (no default slot) drops the absolute positioning, cream ring and shadow so the indicator sits in normal flow; `--badge-shift-x/y` reset to 0 keeps the same keyframes.
- **Vue-only note**: `inheritAttrs: false` with `title` stripped from the forwarded root attrs, so the tooltip appears on the indicator only — never twice.

### CountUp (rAF numeric count-up with an optional celebration burst)

- API: `<CountUp :end="8888" :is-counting="playing" />`. Props: `start` (default 0), `end` (required), `duration` seconds (default 2; `0` snaps to `end`), `isCounting` (default false), `decimalPlaces`, `decimalSeparator` (`.`), `thousandsSeparator` (`''` = ungrouped), `easing`, `formatter`, `updateInterval` seconds (0 = every frame), `size` ('small' 20px / 'middle' 26px / 'large' 34px), `variant` ('default' / 'island'), `bordered`, `celebrate`, `repeat`, `repeatDelay`, `repeatStartAt`. Slots `#prefix` / `#suffix`, `#celebrate`, and `#default` scoped `{ value, reset }`. Emits `update(number)` and `complete(elapsedSeconds)`; `reset(newStartAt?)` is exposed on the component ref.
- Easings: `linear`, `easeInCubic`, `easeOutCubic` (default), `easeInOutCubic`, `easeOutExpo`, or any `(progress: number) => number`; an unknown name silently falls back to `easeOutCubic` rather than throwing.
- Shell: `padding 12px 18px`, bg `@bg-color`, `@shadow-sm` (variant 'default'); `padding 13px 20px`, bg rgb(247,243,223), `border 2px dashed #d4c4a8` (variant 'island'). Number plate: `linear-gradient(180deg,#fff,#f8f8f0)`, radius 12px, `padding 3px 8px`, `bordered` adds a `1.5px` rim. Number `font-weight 900` with `font-variant-numeric: tabular-nums`; affixes (¥ / 分) drop to `0.62em` so they read as units, not the hero.
- `isCounting` false pauses and RETAINS the displayed value; true again resumes from the pause point. Changing `start` / `end` / `duration` restarts the run. `updateInterval > 0` quantizes the timeline so the display only changes on that cadence.
- `celebrate` (on completion): plate gets a two-beat bounce + wobble `animal-countup-pop`, two `animal-countup-ring` rings scale to 1.5× and fade (second delayed 0.12s), and four `clip-path` four-point sparkles fly outward from the plate corners (delays 0 / 0.06 / 0.12 / 0.18s). The celebration class is stripped after 900 ms so the next run replays it. Optional sticker from `celebrate.text` or the `#celebrate` slot. `prefers-reduced-motion` drops bounce/rings/sparkles and leaves the sticker as a plain fade.
- **a11y**: the whole plate is `aria-hidden="true"` (a per-frame number would spam a screen reader); a visually hidden `.animal-count-up__sr-only` span announces the DEFAULT-formatted value (never through `formatter`) and stays empty while counting.
- **Vue-only notes**: React replays by *returning* `{ shouldRepeat, delay, newStartAt }` from `onComplete` — a Vue emit cannot return a value, so replay is the declarative `repeat` / `repeatDelay` / `repeatStartAt` props. React's `children({ value, reset })` render prop becomes the `#default` scoped slot. React's `prefix` / `suffix` / `celebrate.text` ReactNodes become slots (`celebrate.text` keeps a string shorthand).

### Calendar (month-view grid with continuous multi-day event bars)

- API: `<Calendar v-model="2026-03-04" v-model:panel-value="2026-03" :events="events" />`. Props: `defaultValue`, `defaultPanelValue`, `events`, `showEventTime` (default true), `draggableEvents` (default false), `width` (number = px or any CSS length; defaults to filling the parent), `value` (React alias, beats `modelValue`), `ariaLabel`, `ariaLabelledBy`. Emits `update:modelValue`/`change` (date), `update:panelValue`/`panelChange` (month), `eventCreate(start, end)`. Slot `#event` scoped `{ event, segment, time }` overrides the bar's content.
- `CalendarEvent`: `{ title: string | number, start: 'YYYY-MM-DD' | 'YYYY-MM-DD HH:mm', end?: string, color?: 'teal'|'amber'|'coral'|'green'|'purple', showTime?: boolean }`. `end` omitted === `end = start`.
- 6-week grid (leading/trailing days from the neighbouring months filled in). Row height, font size and event density are all derived from the resolved `width` — never hardcode a fixed row height.
- Multi-day events render as ONE continuous bar across week boundaries, marked with `data-start` / `data-end` / `data-span`, and collapse to a `+N` badge when a single week cannot fit the whole range. The `HH:mm` time is drawn only on the bar's FIRST segment, never on the week-continuation segments (`showEventTime` toggles times globally, `showTime` per event).
- `panelValue` is a CONTROLLED prop: if you pass it you MUST handle `update:panelValue` and write it back, otherwise paging silently stops working. `defaultPanelValue` is the uncontrolled seed (falls back to the selected value / today).
- `draggableEvents` enables drag-across-days: the target range previews live (`data-preview`) and `eventCreate(start, end)` fires on release; right-click must not start a drag.
- Layout is memoised by the `events` ARRAY IDENTITY — mutating `start`/`end` in place will not re-lay-out. Pass a new array when events change.
- Keyboard: roving tabindex over the grid, arrow keys page across months, Enter / Space select the focused day; every date cell carries an accessible name (duplicates de-duplicated).
- **Vue-only notes**: `aria-label` always uses the plain-text `title` (React could recurse into a `ReactNode`; the `#event` slot does not feed the accessible name) and `title` is narrowed to `string | number`. Date parsing rejects impossible dates (Feb 31 → invalid) to match dayjs `isValid()`, where native `Date` would silently roll over to Mar 3. `width` as a bare number is suffixed with `px` (React does that implicitly).

### NoData (island-style empty state)

- API: `<NoData description="这里还没有记录，新的故事可以从现在开始。" />`. Props: `variant` ('default' | 'search' | 'simple', default 'default'), `size` ('small' | 'medium' | 'large', default 'medium'), `title` (string | VNode | null | false — null / false hides; default is 暂无数据 / 没有找到相关结果 by variant), `description` (string | VNode | null | false, not shown by default), `icon` (VNode | null | false — null / false hides the artwork), `extra` (VNode | string | null | false — action area, wins over the default slot), `bordered` (boolean, default false). `#icon` slot = custom artwork (wins over the `icon` prop); default slot = action area.
- Artwork and readable text are separate: the artwork block is a square (`--no-data-art-width`, 96px / 64px small / 120px large) with `margin-bottom: 22px`; `variant="search"` swaps it for a magnifier, `variant="simple"` shrinks it to `--no-data-icon-size` (52px). Title 16px / 700, description 13px, action gap 12px.
- `bordered` adds a 1.5px dashed @border-color-light border, @bg-color background and 20px radius.
- The component renders no request or loading logic — put the action button in yourself.
- **Vue-only notes**: the props take `VNode` instead of `ReactNode`, so a custom icon is `:icon="h(FolderIcon)"` or the `#icon` slot. `icon` / `title` / `description` / `extra` must all be declared with an explicit `undefined` default, otherwise Vue casts the absent prop to `false` and the built-in artwork never renders.

### Chart (19-type hand-drawn SVG chart)

- API: `<Chart type="column" :series="[{ name: '本周', data: [12, 25, 18] }]" :categories="['周一','周二','周三']" @data-click="onClick" />`. Props: `type` (19 ChartType: column/bar/line/area/mount/mix/scatter/bubble/pie/ring/rose/radar/arcbar/gauge/funnel/word/candle/map/time, default 'column'), `series` (ChartSeries[], required), `categories`, `title` / `description` (string | VNode), `height` (default 300, min 180), `colors`, `legend` (default true), `tooltip` (boolean | ChartTooltipOptions, default true), `highlight` / `selectable` (default true), `stacked` / `smooth` (default false), `showAxes` (default true), `showLabels` (default false), `min` / `max`, `valueFormatter` / `xFormatter`, `regions` (map plane outlines matched by name), `loading` (default false), `emptyText` (default 暂无数据), `animated` (default true). Event `@data-click` carries `{ type, seriesIndex, dataIndex, seriesName, name, value, datum }` (mirrors React `onDataClick`).
- All 19 types share one shell: legend filtering + hover linkage, tooltip (axis aggregation or single item, custom `tooltip.render`), click/Enter/Space lock with Esc release, arrow/Home/End keyboard navigation, `<details>` data table, empty & loading states, aria labels. Pure SVG — no third-party chart dependency. Root class `animal-chart` (+ `animal-chart--animated`).
- Data contract: `null` / non-finite values are missing but keep their original index (lines break at gaps, zero remains accessible); K-line needs `{ open, close, low, high }` with a coherent range; scatter/bubble/time need `{ x, y }` and bubble `size` must be positive; pie/ring/rose/funnel/word/radar drop negative values. Pie/ring/rose/funnel/word/map read only the first series and legend by data item.
- Island palette: `['#19b7a7','#e59266','#8ac68a','#b38ad3','#e4b84f','#7e9fc4','#dc8c9e','#9a835a']`; cream card 20px radius, dashed grid, amber-leaning axis labels; auto ticks use 1/2/2.5/5 decimal steps while explicit min/max are preserved.
- **Vue-only notes**: callback is the `@data-click` event, not a prop function; `ReactNode` becomes `string | VNode` (`tooltip.render` returns `VNode | VNode[] | string | number | null`); SVG shapes are drawn by `h()` render functions and presentation attributes MUST be kebab-case (`stroke-width` / `fill-opacity` / `text-anchor` — Vue does not camel→kebab convert like React JSX); no dayjs dependency — time formatting uses native `Date` with identical HH:mm / YYYY-MM-DD HH:mm:ss output.


### ConfigProvider

Use `<ConfigProvider mode="dark">` for a local theme. Use `data-theme="system"` on the document root to follow OS settings. Apply the palette below to light surfaces. In dark mode pair semantic backgrounds with their foreground variables, including on overlays.

## HARD RULES (must obey — disqualifies the output if violated)

1. Never use pure black (#000) or near-black (#111) text. Use #794f27 / #725d42 / #8a7b66.
2. Never use cold blue focus rings (#0066ff etc.). Use #ffcc00 (Input/Switch/Checkbox) or #f5c31c (Radio) or #19c8b9 (Button).
3. Never apply 0px (sharp) corners to interactive elements. Minimum radius 12px.
4. Never use cold gray backgrounds (#fafafa, #f5f5f5). Use #f8f8f0 / rgb(247,243,223).
5. Never apply the 3D pixel-stack shadow `0 5px 0 0 #bdaea0` to non-primary buttons. Use the soft elevation shadow on default/dashed/text/link.
6. Never replace Modal's blob clip-path with a rounded rectangle. The organic blob is non-negotiable.
7. Never render Title as a blob, pill, or rectangular block. It is a flat heraldic ribbon with swallowtail ends + fold triangles + 3deg perspective.
8. Never use `<Card type="title">` — that variant is removed. Use `<Title>` instead.
9. Never use system fonts. Always include the Nunito + Noto Sans SC Google Fonts link.
10. Never use weight < 400 anywhere. Body 500, headings 600–900.
11. Never animate with hard cubic transitions; always use `cubic-bezier(0.4, 0, 0.2, 1)` over 0.15–0.35s.
12. The `title` prop on `<Modal>` is the literal string heading — do NOT confuse it with the `<Title>` ribbon component.
13. **Always reach for the library component first.** If a feature exists as an animal-island-vue component (BackTop, Card, Button, Input, Switch, Checkbox, Radio, Title, Tabs, Collapse, Modal, Select, Tooltip, Loading, Table, Time, Divider, Footer, Cursor, Typewriter, CodeBlock), use the inline-defined component with documented props in the `template`. Only hand-roll raw HTML when the library has no equivalent (page layout, app-specific composition, decorative blocks).
14. **NO REACT-ISMS — DISQUALIFYING.** This is Vue 3, not React. The following are forbidden in the output:
    - `className="..."` → use `class="..."`.
    - `onClick={fn}` / `onChange={fn}` / `onInput={fn}` → use `@click="fn"` / `@change="fn"` / `@input="fn"`.
    - `useState` / `useEffect` / `useRef` / `useMemo` / any React hook → use `Vue.ref` / `Vue.reactive` / `Vue.computed` / `Vue.watch` / `Vue.onMounted` / template `ref="el"`.
    - Controlled-input pair `:value="x" @input="x = $event.target.value"` for text/select/checkbox/switch → use `v-model` (or `v-model:open`, `v-model:expanded`, etc.).
    - `{array.map(item => <X />)}` inside a template → use `<X v-for="item in array" :key="item.id" />`. Never call `.map()` to render in a Vue template.
    - JSX / TSX, Babel-standalone, `<script type="text/babel">`, `ReactDOM.createRoot`, `<React.Fragment>`, `{children}` — none of these appear. Use Vue 3 global build (`Vue.createApp(App).mount('#app')`) and `template:` strings only. Replace `{children}` with `<slot />`.
    - Inline component definitions like `function X() { return <jsx/> }` → instead `const X = { props: {...}, emits: [...], setup() {...}, template: \`...\` }`registered via`app.component('X', X)`or in`components: { X }` on the parent.

## TASK

**STEP 1 — Ask before generating.** If the user has not yet told you what page/component they want, your FIRST reply must be a short question asking what to build, with 3–5 concrete suggestions. Do NOT generate any HTML in this turn. Example reply (adapt to the user's language):

> 你想生成什么页面？比如：
>
> - 一个个人博客首页
> - 一个商品列表 / 卡片墙
> - 一个 FAQ / 设置页
> - 一个登录 / 注册页
> - 一个仪表盘
>
> 或者直接描述你的需求（标题、要展示的内容、需要哪些交互）。

Only proceed to STEP 2 after the user answers.

**STEP 2 — Generate.** Produce **one complete `index.html` file** implementing the page/component the user asked for, strictly following the spec above. The user will save it as `index.html` and double-click to open in a browser — it MUST render correctly with no extra setup.

Structure the script like this:

```html
<script>
    // 1) Inline Vue components mirroring animal-island-vue's API (Card, Button, Input, Switch, ...)
    const Button = {
        props: {
            type: { type: String, default: 'default' },
            size: { type: String, default: 'middle' },
            danger: Boolean,
            ghost: Boolean,
            block: Boolean,
            loading: Boolean,
            disabled: Boolean,
            htmlType: { type: String, default: 'button' },
        },
        emits: ['click'],
        template: `
    <button
      :type="htmlType"
      class="animal-btn"
      :class="[
        'animal-btn--' + size,
        'animal-btn--' + type,
        { 'is-danger': danger, 'is-loading': loading, 'is-block': block, 'is-ghost': ghost }
      ]"
      :disabled="disabled || loading"
      @click="$emit('click', $event)"
    ><slot /></button>
  `,
    };

    const Card = {
        props: {
            type: { type: String, default: 'default' },
            color: { type: String, default: 'default' },
        },
        template: `
    <div class="animal-card" :class="['animal-card--' + type, 'animal-card--color-' + color]">
      <slot />
    </div>
  `,
    };

    // ... Title, Tabs, Collapse, Modal, Switch, Input, Checkbox, Radio, Select, Skeleton,
    //     SkeletonAvatar, SkeletonButton, SkeletonInput, Tooltip, Loading,
    //     Table, Time, Divider, Footer, Cursor, Typewriter, CodeBlock

    // 2) Page composition uses ONLY those components (plus layout divs)
    const App = {
        components: { Title, Card, Tabs, Switch, Button /* ... */ },
        setup() {
            const enabled = Vue.ref(false);
            const tab = Vue.ref('a');
            const onSave = () => {
                /* ... */
            };
            return { enabled, tab, onSave };
        },
        template: `
    <div class="page">
      <Title color="app-teal" size="large">Settings</Title>
      <Card color="default">...</Card>
      <Tabs v-model="tab" :items="[{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }]">
        <template #a>Panel A</template>
        <template #b>Panel B</template>
      </Tabs>
      <Switch v-model="enabled" />
      <Button type="primary" size="large" @click="onSave">Save</Button>
    </div>
  `,
    };

    Vue.createApp(App).mount('#app');
</script>
```

Wrap the entire file content in a single fenced ` ```html ` code block so the user can copy-paste it as-is. After the code block, list any spec line you intentionally relaxed (e.g., simplified an animation) and why.
````

> 这个提示词是 self-contained 的：不需要打开 `AI_USAGE.md` 或 `skill/SKILL.md` 也能让 AI 工具复现 95%+ 视觉。要 100% 像素级还原，**项目内**直接 `npm i animal-island-vue` + `import` 真实组件即可。
