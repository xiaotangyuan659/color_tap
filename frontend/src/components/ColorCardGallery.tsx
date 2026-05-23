import { useState, useMemo, useEffect } from 'react';
import {
  ALL_COLORS,
  getGroupedColors,
  HUE_LABELS,
  type HueGroup,
  type ColorEntry,
} from '../data/colorEntries';
import { ColorCard } from './ColorCard';

const PAGE_SIZE = 24;

interface ColorCardGalleryProps {
  reduceMotion: boolean;
}

export function ColorCardGallery({ reduceMotion }: ColorCardGalleryProps) {
  const [keyword, setKeyword] = useState('');
  const [activeGroup, setActiveGroup] = useState<HueGroup | 'all'>('all');
  const [page, setPage] = useState(1);
  const [debouncedKeyword, setDebouncedKeyword] = useState('');

  // 防抖
  useEffect(() => {
    const t = setTimeout(() => setDebouncedKeyword(keyword), 280);
    return () => clearTimeout(t);
  }, [keyword]);

  // 切换分组时重置页码
  useEffect(() => setPage(1), [activeGroup, debouncedKeyword]);

  const grouped = useMemo(() => getGroupedColors(), []);

  const filtered = useMemo<ColorEntry[]>(() => {
    let pool: ColorEntry[];
    if (activeGroup === 'all') {
      pool = ALL_COLORS;
    } else {
      pool = grouped[activeGroup] ?? [];
    }

    if (!debouncedKeyword.trim()) return pool;

    const kw = debouncedKeyword.toLowerCase();
    return pool.filter(
      (c) =>
        c.name.toLowerCase().includes(kw) ||
        c.caption.poem.toLowerCase().includes(kw) ||
        c.caption.description.toLowerCase().includes(kw) ||
        c.hex.toLowerCase().includes(kw)
    );
  }, [activeGroup, debouncedKeyword, grouped]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const totalCount =
    activeGroup === 'all' ? ALL_COLORS.length : (grouped[activeGroup]?.length ?? 0);

  return (
    <div className="space-y-5">
      {/* 搜索栏 */}
      <div className="flex gap-3 flex-wrap items-center">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="搜索色名、诗句或典故…"
            className="w-full border border-jian-line/80 rounded-sm pl-9 pr-4 py-2.5 text-[13px] text-jian-ink bg-jian-paper/80 font-serif placeholder:text-jian-mist focus:outline-none focus:border-jian-gold/60 focus:ring-1 focus:ring-jian-gold/30 shadow-scroll-inner"
          />
          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-jian-mist text-sm pointer-events-none">
            🔍
          </span>
        </div>

        {/* 色系筛选标签 */}
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setActiveGroup('all')}
            className={`px-3 py-1.5 rounded-sm text-[11px] tracking-wider font-heading border transition-colors duration-200 ${
              activeGroup === 'all'
                ? 'bg-jian-cinnabar/12 text-jian-cinnabar-deep border-jian-cinnabar/40'
                : 'bg-jian-paper/70 text-jian-ink-soft border-jian-line/70 hover:border-jian-gold/40 hover:text-jian-ink'
            }`}
          >
            全部 ({ALL_COLORS.length})
          </button>
          {Object.entries(grouped).map(([id, items]) =>
            items.length === 0 ? null : (
              <button
                key={id}
                onClick={() => setActiveGroup(id as HueGroup)}
                className={`px-3 py-1.5 rounded-sm text-[11px] tracking-wider font-heading border transition-colors duration-200 ${
                  activeGroup === id
                    ? 'bg-jian-cinnabar/12 text-jian-cinnabar-deep border-jian-cinnabar/40'
                    : 'bg-jian-paper/70 text-jian-ink-soft border-jian-line/70 hover:border-jian-gold/40 hover:text-jian-ink'
                }`}
              >
                {HUE_LABELS[id as HueGroup] ?? id} ({items.length})
              </button>
            )
          )}
        </div>
      </div>

      {/* 结果计数 */}
      <p className="text-[11px] text-jian-mist font-sans tracking-wide">
        {debouncedKeyword
          ? `搜索「${debouncedKeyword}」共 ${filtered.length} 个结果`
          : activeGroup === 'all'
          ? `共 ${ALL_COLORS.length} 种传统色`
          : `「${HUE_LABELS[activeGroup as HueGroup]}」色系 ${filtered.length} 种`}
      </p>

      {/* 网格 */}
      {pageItems.length === 0 ? (
        <div className="text-center py-16 text-jian-mist font-serif text-sm tracking-wider">
          未找到匹配的颜色
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {pageItems.map((entry) => (
            <ColorCard key={entry.hex} entry={entry} reduceMotion={reduceMotion} />
          ))}
        </div>
      )}

      {/* 分页 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
            className="px-4 py-2 rounded-sm border border-jian-line/70 text-[12px] font-heading text-jian-ink-soft disabled:opacity-35 disabled:cursor-not-allowed hover:border-jian-gold/40 hover:text-jian-ink transition-colors"
          >
            上一页
          </button>
          <span className="px-3 py-2 text-[12px] font-sans text-jian-mist">
            第 {safePage} / {totalPages} 页
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
            className="px-4 py-2 rounded-sm border border-jian-line/70 text-[12px] font-heading text-jian-ink-soft disabled:opacity-35 disabled:cursor-not-allowed hover:border-jian-gold/40 hover:text-jian-ink transition-colors"
          >
            下一页
          </button>
        </div>
      )}
    </div>
  );
}
