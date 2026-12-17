/**
 * 轻量日期格式化：原生 Date 实现 dayjs 核心 token 子集，替代 React 版的 dayjs。
 * Vue 侧不引入 dayjs 依赖（Chart/time.ts 已有同样约定）；输出与 dayjs .format() 对齐，
 * 保证 React 的 weekdayFormat / dateFormat token 直接在 Vue 端可用。
 */

export type TimeLocale = 'en' | 'zh-cn';

const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAYS_EN_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_EN_MIN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

// dayjs zh-cn locale：dddd=星期日 / ddd=周日（与 React 测试一致）
const WEEKDAYS_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const WEEKDAYS_ZH_SHORT = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const WEEKDAYS_ZH_MIN = ['日', '一', '二', '三', '四', '五', '六'];

const MONTHS_EN = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];
const MONTHS_EN_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const pad = (value: number, size = 2) => String(value).padStart(size, '0');

/** 日期默认格式：中文习惯「6月8日」，英文「Jun 8」 */
export const getDefaultDateFormat = (locale: TimeLocale) => (locale === 'zh-cn' ? 'M月D日' : 'MMM D');

/**
 * 按 dayjs 核心 token 输出本地时间；未在集合内的字符（含中文「年/月/日」与标点）原样保留。
 * 支持：YYYY YY MMMM MMM MM M DD D dddd ddd dd d HH H mm m ss s。
 * 未知 token（如 Q / w / Do）不在 React demo 用例内，按需扩充。
 */
export function formatDate(date: Date, pattern: string, locale: TimeLocale = 'en'): string {
    const zh = locale === 'zh-cn';
    const day = date.getDay();
    const month = date.getMonth();
    const year = date.getFullYear();

    const tokens: Record<string, string> = {
        YYYY: String(year),
        YY: pad(year % 100),
        MMMM: zh ? `${month + 1}月` : MONTHS_EN[month],
        MMM: zh ? `${month + 1}月` : MONTHS_EN_SHORT[month],
        MM: pad(month + 1),
        M: String(month + 1),
        DD: pad(date.getDate()),
        D: String(date.getDate()),
        dddd: zh ? WEEKDAYS_ZH[day] : WEEKDAYS_EN[day],
        ddd: zh ? WEEKDAYS_ZH_SHORT[day] : WEEKDAYS_EN_SHORT[day],
        dd: zh ? WEEKDAYS_ZH_MIN[day] : WEEKDAYS_EN_MIN[day],
        HH: pad(date.getHours()),
        H: String(date.getHours()),
        mm: pad(date.getMinutes()),
        m: String(date.getMinutes()),
        ss: pad(date.getSeconds()),
        s: String(date.getSeconds()),
    };

    // 长 token 优先匹配（dddd 先于 ddd/dd/d，MMMM 先于 MMM/MM/M），避免被短 token 截断。
    const keys = Object.keys(tokens).sort((a, b) => b.length - a.length);
    let output = '';
    let i = 0;
    while (i < pattern.length) {
        const token = keys.find((key) => pattern.startsWith(key, i));
        if (token) {
            output += tokens[token];
            i += token.length;
        } else {
            output += pattern[i];
            i += 1;
        }
    }
    return output;
}
