import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { QuantStrategy } from '../data/strategies';
import { CompareEquityChart } from './StrategySparkline';

interface CompareModalProps {
  open: boolean;
  strategies: QuantStrategy[];
  onClose: () => void;
  onRemove: (id: string) => void;
  onOpenDetail: (strategy: QuantStrategy) => void;
}

export function CompareModal({
  open,
  strategies,
  onClose,
  onRemove,
  onOpenDetail,
}: CompareModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || strategies.length === 0) return null;

  const rows: {
    label: string;
    render: (s: QuantStrategy) => string;
    tone?: (s: QuantStrategy) => string;
  }[] = [
    { label: '시장 · 유니버스', render: (s) => `${s.market} (${s.universeSize}종목)` },
    { label: '팩터 · 주기', render: (s) => `${s.category} · ${s.rebalance}` },
    { label: '백테스트 기간', render: (s) => s.periodLabel },
    {
      label: '연복리 (CAGR)',
      render: (s) => `+${s.cagr.toFixed(1)}%`,
      tone: () => 'text-[#34D399] font-semibold',
    },
    { label: 'Sharpe Ratio', render: (s) => s.sharpe.toFixed(2) },
    { label: 'Sortino Ratio', render: (s) => s.sortino.toFixed(2) },
    { label: 'Calmar Ratio', render: (s) => s.calmar.toFixed(2) },
    {
      label: '최대 낙폭 (MDD)',
      render: (s) => `${s.mdd.toFixed(1)}%`,
      tone: () => 'text-[#FB7185] font-semibold',
    },
    { label: '연 변동성 (Vol)', render: (s) => `${s.volatility.toFixed(1)}%` },
    { label: '연 Alpha / Beta', render: (s) => `+${s.alpha.toFixed(1)}% / ${s.beta.toFixed(2)}` },
    { label: '승률', render: (s) => `${s.winRate.toFixed(1)}%` },
    { label: '연간 회전율', render: (s) => `${s.turnoverAnnual}%` },
    { label: '다운로드 수', render: (s) => `${s.downloads.toLocaleString('ko-KR')}회` },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#040507]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-enter flex max-h-[90vh] w-full max-w-[980px] flex-col overflow-hidden rounded-lg border border-white/[0.12] bg-[#0D1016]">
        <div className="flex items-start justify-between border-b border-white/[0.08] px-6 py-5">
          <div>
            <p className="text-[12px] font-medium text-[#60A5FA]">전략 나란히 비교</p>
            <h2 id="compare-modal-title" className="mt-1 text-[20px] font-bold tracking-tight text-[#F4F5F8]">
              선택된 데이터셋 성과 비교 ({strategies.length}건)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="비교 창 닫기"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#8C99AE] transition-colors hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-8">
          <div>
            <p className="mb-3 text-[13px] font-medium text-[#CBD5E1]">
              누적 수익률 추이 비교 (2020–2025, 기준선 100)
            </p>
            <CompareEquityChart strategies={strategies} />
          </div>

          <div className="overflow-x-auto border-t border-white/[0.08] pt-6">
            <table className="w-full min-w-[640px] border-collapse text-[13px]">
              <thead>
                <tr className="border-b border-white/[0.08] text-left">
                  <th className="w-40 py-3 pr-4 text-[12px] font-medium text-[#7E8CA1]">비교 항목</th>
                  {strategies.map((s) => (
                    <th key={s.id} className="px-4 py-3 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-[11.5px] font-normal text-[#7E8CA1]">
                            {s.code}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenDetail(s);
                            }}
                            className="mt-0.5 text-left text-[13.5px] font-semibold text-[#F4F5F8] transition-colors hover:text-[#60A5FA] cursor-pointer"
                          >
                            {s.name}
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(s.id)}
                          aria-label={`${s.name} 비교에서 제외`}
                          className="shrink-0 text-[#64748B] transition-colors hover:text-[#FB7185] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] font-mono tabular-nums">
                {rows.map((row) => (
                  <tr key={row.label} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4 font-sans text-[12.5px] text-[#8C99AE]">{row.label}</td>
                    {strategies.map((s) => (
                      <td
                        key={s.id}
                        className={`px-4 py-3 text-[#E2E8F0] ${row.tone ? row.tone(s) : ''}`}
                      >
                        {row.render(s)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
