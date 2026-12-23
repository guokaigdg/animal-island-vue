// OKLCH lightness steps keep the seed hue. Reduce chroma until the result fits sRGB.
function linear(channel: number) {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function rgb(hex: string) {
    if (!/^#([\da-f]{3}|[\da-f]{6})$/i.test(hex)) throw new TypeError('Expected #RGB or #RRGGBB, received ' + hex);
    const digits = hex.length === 4 ? hex.slice(1).replace(/./g, '$&$&') : hex.slice(1);
    return [0, 2, 4].map((i) => linear(parseInt(digits.slice(i, i + 2), 16)));
}

function encode(channels: number[]) {
    return (
        '#' +
        channels
            .map((c) => {
                const channel = c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055;
                return Math.round(Math.min(1, Math.max(0, channel)) * 255)
                    .toString(16)
                    .padStart(2, '0');
            })
            .join('')
    );
}

function toLch(hex: string) {
    const [r, g, b] = rgb(hex);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return { chroma: Math.hypot(a, y), hue: Math.atan2(y, a) };
}

function tone({ chroma, hue }: ReturnType<typeof toLch>, lightness: number) {
    let low = 0,
        high = chroma;
    for (let i = 0; ; i++) {
        const c = i === 0 ? high : (low + high) / 2;
        const a = c * Math.cos(hue),
            b = c * Math.sin(hue);
        const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
        const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
        const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
        const channels = [
            4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
        ];
        const fits = channels.every((v) => v >= 0 && v <= 1);
        if ((i === 0 && fits) || i === 12) return encode(channels);
        if (fits) low = c;
        else high = c;
    }
}

export function generatePalette(hex: string) {
    const seed = toLch(hex);
    return [0.97, 0.91, 0.84, 0.78, 0.7, 0.61, 0.52, 0.43, 0.34, 0.25].map((lightness) => tone(seed, lightness));
}

export function contrastRatio(foreground: string, background: string) {
    const luminance = (hex: string) => {
        const [r, g, b] = rgb(hex);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05;
    };
    const a = luminance(foreground),
        b = luminance(background);
    return Math.max(a, b) / Math.min(a, b);
}

export function onColor(background: string) {
    if (contrastRatio('#201b14', background) >= 4.5) return '#201b14';
    return contrastRatio('#fff', background) >= 4.5 ? '#fff' : '#000';
}
