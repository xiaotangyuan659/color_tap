import { useCallback, useId, useState, type KeyboardEvent } from 'react';
import type { ColorEntry } from '../data/colorEntries';

interface ColorCardProps {
  entry: ColorEntry;
  reduceMotion: boolean;
}

/** 紧凑版色卡：正面显示色块+色名+hex，背面显示诗句与典故 */
export function ColorCard({ entry, reduceMotion }: ColorCardProps) {
  const [flipped, setFlipped] = useState(false);
  const id = useId();
  const labelId = `${id}-label`;

  const toggle = useCallback(() => setFlipped((v) => !v), []);

  const onKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    },
    [toggle]
  );

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-labelledby={labelId}
      onClick={toggle}
      onKeyDown={onKeyDown}
      className="relative h-[200px] w-full cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-jian-cinnabar/50 focus-visible:ring-offset-1 focus-visible:ring-offset-jian-paper rounded-sm"
    >
      <span id={labelId} className="sr-only">
        {entry.name}，{flipped ? '背面详情' : '正面色样'}，按 Enter 或空格翻转
      </span>

      {reduceMotion ? (
        <div className="h-full rounded-sm border border-jian-line bg-jian-paper/95 p-3 shadow-scroll-inner overflow-hidden flex flex-col">
          {!flipped ? (
            <div className="flex flex-col flex-1 min-h-0">
              <div
                className="flex-1 min-h-[110px] rounded-[2px] shadow-scroll-inner mb-2"
                style={{ backgroundColor: entry.hex }}
              />
              <p className="text-center font-heading font-semibold text-jian-ink tracking-widest text-[13px]">
                {entry.name}
              </p>
              <p className="text-center text-[10px] text-jian-mist mt-0.5 font-sans tracking-wider">
                {entry.hex}
              </p>
            </div>
          ) : (
            <div className="flip-card-scroll flex-1 min-h-0 overflow-y-auto overscroll-contain text-left text-[12px] leading-[1.65] text-jian-ink-soft space-y-2 font-serif pr-1">
              <p className="font-heading font-semibold text-jian-ink border-b border-jian-gold/25 pb-1 text-[13px]">
                {entry.name}
              </p>
              <p className="text-[11px]">
                <span className="text-jian-cinnabar font-medium">诗：</span>
                {entry.caption.poem}
              </p>
              <p className="text-[11px] text-jian-ink-faint">
                {entry.caption.description}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div
          className="relative h-full w-full [perspective:800px]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div
            className="relative h-full w-full transition-transform duration-400 ease-out"
            style={{
              transformStyle: 'preserve-3d',
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* 正面 */}
            <div
              className="absolute inset-0 rounded-sm border border-jian-line bg-jian-paper/98 p-3 shadow-scroll-soft [backface-visibility:hidden] flex flex-col overflow-hidden"
              style={{ WebkitBackfaceVisibility: 'hidden' }}
            >
              <div
                className="flex-1 rounded-[2px] shadow-scroll-inner min-h-[110px]"
                style={{ backgroundColor: entry.hex }}
              />
              <p className="text-center font-heading font-semibold text-jian-ink tracking-widest text-[13px] mt-2">
                {entry.name}
              </p>
              <p className="text-center text-[10px] text-jian-mist mt-0.5 font-sans tracking-wider">
                {entry.hex}
              </p>
              <p className="text-center text-[9px] text-jian-mist/70 mt-1 font-sans">点击翻转</p>
            </div>
            {/* 背面 */}
            <div
              className="flip-card-scroll absolute inset-0 rounded-sm border border-jian-teal/30 bg-gradient-to-b from-jian-paper to-jian-paper-warm/85 p-3 shadow-scroll-inner [backface-visibility:hidden] [transform:rotateY(180deg)] overflow-y-auto overscroll-contain"
              style={{ WebkitBackfaceVisibility: 'hidden' }}
            >
              <p className="font-heading font-semibold text-jian-ink text-[13px] mb-2 border-b border-jian-gold/30 pb-1.5">
                {entry.name}
              </p>
              <p className="text-[11px] leading-[1.65] text-jian-ink-soft mb-2 font-serif">
                <span className="text-jian-cinnabar font-medium">诗</span> {entry.caption.poem}
              </p>
              <p className="text-[11px] leading-[1.65] text-jian-ink-faint font-serif">
                {entry.caption.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
