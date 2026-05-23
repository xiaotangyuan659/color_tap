import colorData from '../assets/colors_caption.json';

/** 单条传统色数据（来自 colors_caption.json） */
export interface ColorEntry {
  RGB: string;
  hex: string;
  name: string;
  caption: {
    poem: string;
    description: string;
  };
}

export const ALL_COLORS: ColorEntry[] = colorData as ColorEntry[];

/** 根据 RGB 估算传统五色体系分类 */
export function classifyHue(rgb: string): HueGroup {
  const [r, g, b] = rgb.split(',').map(Number);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  // 无彩色
  if (delta < 20) {
    if (r > 220) return 'white';
    if (r < 80) return 'black';
    return 'gray';
  }

  // 计算 HSV 色相角（0°=红，按逆时针：红→橙→黄→绿→青→蓝→紫→红）
  let h = 0;
  if (max === r) h = ((g - b) / delta) % 6;
  else if (max === g) h = (b - r) / delta + 2;
  else h = (r - g) / delta + 4;
  h = Math.round(h * 60);
  if (h < 0) h += 360;

  // 传统五色体系 + 扩展绿/紫
  if (h < 30 || h >= 330) return 'chi';    // 赤（红）
  if (h < 80) return 'huang';              // 黄
  if (h < 160) return 'lv';               // 绿
  if (h < 260) return 'qing';              // 青（蓝）
  if (h < 330) return 'zi';                // 紫
  return 'chi';
}

export type HueGroup = 'qing' | 'chi' | 'huang' | 'lv' | 'zi' | 'white' | 'black' | 'gray';

export const HUE_GROUPS: { id: HueGroup; label: string }[] = [
  { id: 'qing', label: '青' },
  { id: 'chi', label: '赤' },
  { id: 'huang', label: '黄' },
  { id: 'lv', label: '绿' },
  { id: 'zi', label: '紫' },
  { id: 'white', label: '白' },
  { id: 'black', label: '黑' },
  { id: 'gray', label: '灰' },
];

export const HUE_LABELS: Record<HueGroup, string> = {
  qing: '青',
  chi: '赤',
  huang: '黄',
  lv: '绿',
  zi: '紫',
  white: '白',
  black: '黑',
  gray: '灰',
};

/** 按色系分组的所有颜色（按需计算，缓存） */
let _grouped: Record<HueGroup, ColorEntry[]> | null = null;

export function getGroupedColors(): Record<HueGroup, ColorEntry[]> {
  if (_grouped) return _grouped;
  _grouped = {} as Record<HueGroup, ColorEntry[]>;
  for (const g of HUE_GROUPS) _grouped[g.id] = [];
  for (const color of ALL_COLORS) {
    const group = classifyHue(color.RGB);
    _grouped[group].push(color);
  }
  return _grouped;
}
