import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Download } from 'lucide-react';
import { downloadStrategyDataset, type QuantStrategy } from '../data/strategies';

export type DownloadFormat = 'CSV' | 'Excel' | 'JSON' | 'Parquet';

export const EXPORT_FORMAT_INFO: {
  key: DownloadFormat;
  label: string;
  desc: string;
  size: string;
  badge: string;
}[] = [
  {
    key: 'CSV',
    label: 'CSV',
    desc: '시계열·체결 원장 범용 테이블',
    size: '140 KB',
    badge: '.csv',
  },
  {
    key: 'Excel',
    label: 'Excel 호환',
    desc: '한글 깨짐 방지 UTF-8 리포트',
    size: '185 KB',
    badge: '.csv (BOM)',
  },
  {
    key: 'JSON',
    label: 'JSON',
    desc: 'AI·LLM 파이프라인 & API 스키마',
    size: '210 KB',
    badge: '.json',
  },
  {
    key: 'Parquet',
    label: 'Parquet',
    desc: 'PyArrow·DuckDB 고속 컬럼형 로더',
    size: '42 KB',
    badge: '.py 스키마',
  },
];

interface FormatDownloadButtonProps {
  strategy: QuantStrategy;
  onNotify: (message: string) => void;
  variant?: 'solid' | 'outline';
  label?: string;
}

export function FormatDownloadButton({
  strategy,
  onNotify,
  variant = 'solid',
  label = '다운로드',
}: FormatDownloadButtonProps) {
  const [open, setOpen] = useState(false);
  const [downloadedFmt, setDownloadedFmt] = useState<DownloadFormat | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!open && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const menuWidth = 256;
      const estimatedHeight = 256;
      const left = Math.max(12, Math.min(window.innerWidth - menuWidth - 12, rect.right - menuWidth));
      const openAbove = window.innerHeight - rect.bottom < estimatedHeight + 12 && rect.top > estimatedHeight;
      const top = openAbove ? rect.top - estimatedHeight - 6 : rect.bottom + 6;
      setMenuPos({ top, left });
    }
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        btnRef.current &&
        !btnRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleClose = () => setOpen(false);

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleClose, true);
    window.addEventListener('resize', handleClose);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleClose, true);
      window.removeEventListener('resize', handleClose);
    };
  }, [open]);

  const handleSelectFormat = (e: React.MouseEvent, fmt: DownloadFormat) => {
    e.stopPropagation();
    const msg = downloadStrategyDataset(strategy, fmt);
    setDownloadedFmt(fmt);
    onNotify(msg);
    window.setTimeout(() => {
      setDownloadedFmt(null);
      setOpen(false);
    }, 350);
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={toggleMenu}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`inline-flex h-8 items-center gap-1.5 rounded-[4px] px-3 text-[12px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
          variant === 'solid'
            ? 'border border-white/25 bg-[#17191E] text-white hover:border-white/55 hover:bg-[#22252D] hover:text-white'
            : 'border border-white/[0.12] bg-[#121418] text-[#D1D5DB] hover:border-[#3A4FD1]/60 hover:text-[#7B8FF5]'
        }`}
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
        <ChevronDown
          className={`h-3 w-3 opacity-70 transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={`${strategy.name} 파일 다운로드 포맷`}
          style={{ top: menuPos.top, left: menuPos.left }}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-50 w-64 overflow-hidden rounded-[5px] border border-white/[0.12] bg-[#0F1114] shadow-2xl"
        >
          <div className="border-b border-white/[0.08] px-3.5 py-2.5">
            <p className="font-mono text-[10.5px] text-[#7E848E] tabular-nums">
              {strategy.code} · {strategy.equityCurve.length}개월 시계열
            </p>
            <p className="mt-0.5 text-[12px] font-semibold text-[#F2F3F5]">
              포맷 선택 즉시 내려받기
            </p>
          </div>
          <div className="divide-y divide-white/[0.06] py-1">
            {EXPORT_FORMAT_INFO.map((fmt) => {
              const justDone = downloadedFmt === fmt.key;
              return (
                <button
                  key={fmt.key}
                  type="button"
                  role="menuitem"
                  onClick={(e) => handleSelectFormat(e, fmt.key)}
                  className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-white/[0.05] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12.5px] font-semibold text-[#F2F3F5]">
                        {fmt.label}
                      </span>
                      <span className="font-mono text-[10.5px] text-[#7E848E] tabular-nums">
                        {fmt.badge}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11.5px] text-[#8A9099]">{fmt.desc}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] text-[#A1A6AF] tabular-nums">
                    <span>{fmt.size}</span>
                    {justDone ? (
                      <Check className="h-3.5 w-3.5 text-[#34D399]" />
                    ) : (
                      <Download className="h-3.5 w-3.5 text-[#7B8FF5]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
