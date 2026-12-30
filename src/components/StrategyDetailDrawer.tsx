import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';
import {
  downloadStrategyDataset,
  formatKRWCompact,
  type QuantStrategy,
} from '../data/strategies';
import { BenchmarkChart, DrawdownChart, MonthlyHeatmap, WalkForwardBars } from './StrategyCharts';

interface StrategyDetailDrawerProps {
  strategy: QuantStrategy | null;
  onClose: () => void;
  onNotify: (message: string) => void;
  isCompared: boolean;
  onToggleCompare: (strategy: QuantStrategy) => void;
}

export function StrategyDetailDrawer({
  strategy,
  onClose,
  onNotify,
  isCompared,
  onToggleCompare,
}: StrategyDetailDrawerProps) {
  const [viewMode, setViewMode] = useState<'easy' | 'pro'>('easy');
  const [tradeFilter, setTradeFilter] = useState<'all' | 'win' | 'loss'>('all');

  useEffect(() => {
    if (!strategy) return;
    setViewMode('easy');
    setTradeFilter('all');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [strategy, onClose]);

  if (!strategy) return null;

  const filteredTrades = strategy.trades.filter((t) => {
    if (tradeFilter === 'win') return t.returnPct !== null && t.returnPct > 0;
    if (tradeFilter === 'loss') return t.returnPct !== null && t.returnPct < 0;
    return true;
  });

  const handleDownload = (fmt: 'CSV' | 'JSON' | 'Excel' | 'Parquet') => {
    const msg = downloadStrategyDataset(strategy, fmt);
    onNotify(msg);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#040507]/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-strategy-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-modal-enter flex h-full w-full max-w-[820px] flex-col border-l border-white/[0.1] bg-[#0B0E14] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex flex-col gap-4 border-b border-white/[0.08] px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#7E8CA1]">
                <span className="font-mono text-[#A1AEC2] tabular-nums">{strategy.code}</span>
                <span aria-hidden="true">·</span>
                <span>{strategy.market}</span>
                <span aria-hidden="true">·</span>
                <span>{strategy.category}</span>
                <span aria-hidden="true">·</span>
                <span>{strategy.rebalance}</span>
                <span aria-hidden="true">·</span>
                <span>업데이트 {strategy.updatedAt}</span>
              </div>
              <h2
                id="drawer-strategy-title"
                className="mt-1.5 text-[21px] font-bold tracking-tight text-[#F4F5F8]"
              >
                {strategy.name}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="상세 패널 닫기"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-white/[0.1] text-[#94A0B4] transition-colors hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Toggle & quick actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="상세 뷰 모드 전환"
              className="inline-flex items-center rounded-md border border-white/[0.1] bg-[#07080B] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'easy'}
                onClick={() => setViewMode('easy')}
                className={`rounded-[4px] px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  viewMode === 'easy'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#94A0B4] hover:text-white'
                }`}
              >
                Easy View (기본)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === 'pro'}
                onClick={() => setViewMode('pro')}
                className={`rounded-[4px] px-3.5 py-1.5 text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  viewMode === 'pro'
                    ? 'bg-[#2563EB] text-white'
                    : 'text-[#94A0B4] hover:text-white'
                }`}
              >
                상세 보기 (Pro View)
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleCompare(strategy)}
                className={`inline-flex h-8 items-center rounded-[4px] border px-3 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isCompared
                    ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-[#93C5FD]'
                    : 'border-white/[0.12] text-[#CBD5E1] hover:border-white/[0.25] hover:text-white'
                }`}
              >
                {isCompared ? '비교함에서 제외' : '비교함 담기'}
              </button>
              {(['CSV', 'JSON', 'Excel', 'Parquet'] as const).map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => handleDownload(fmt)}
                  className="inline-flex h-8 items-center gap-1 rounded-[4px] border border-white/[0.1] bg-[#07080B] px-2.5 font-mono text-[11.5px] text-[#E2E8F0] transition-colors hover:border-[#3B82F6] hover:text-white cursor-pointer"
                >
                  <Download className="h-3 w-3 text-[#60A5FA]" aria-hidden="true" />
                  {fmt}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {viewMode === 'easy' ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-6 border-b border-white/[0.08] pb-6 sm:grid-cols-3">
                <div>
                  <p className="text-[12px] text-[#8C99AE]">연평균 수익률</p>
                  <p className="mt-1.5 font-mono text-[26px] font-semibold text-[#34D399] tabular-nums">
                    +{strategy.cagr.toFixed(1)}%
                  </p>
                  <p className="mt-1 text-[12px] text-[#7E8CA1]">
                    지수 대비 +{(strategy.cagr - strategy.benchmarkCagr).toFixed(1)}%p
                  </p>
                </div>
                <div>
                  <p className="text-[12px] text-[#8C99AE]">최대 낙폭 (MDD)</p>
                  <p className="mt-1.5 font-mono text-[26px] font-semibold text-[#FB7185] tabular-nums">
                    {strategy.mdd.toFixed(1)}%
                  </p>
                  <p className="mt-1 text-[12px] text-[#7E8CA1]">
                    지수 {strategy.benchmarkMdd.toFixed(1)}%
                  </p>
                </div>
                <div>
                  <p className="text-[12px] text-[#8C99AE]">1,000만 원 투자 평가액</p>
                  <p className="mt-1.5 font-mono text-[26px] font-semibold text-[#F4F5F8] tabular-nums">
                    {formatKRWCompact(strategy.finalValue10M)}
                  </p>
                  <p className="mt-1 text-[12px] text-[#7E8CA1]">{strategy.periodLabel}</p>
                </div>
              </div>

              <div>
                <h3 className="text-[16px] font-semibold leading-snug text-[#F4F5F8]">
                  {strategy.easySummary.headline}
                </h3>
                <p className="mt-2.5 text-[14px] leading-[1.7] text-[#94A0B4]">
                  {strategy.easySummary.description}
                </p>
              </div>

              <div>
                <p className="mb-3 text-[13px] font-medium text-[#CBD5E1]">
                  누적 수익률 비교 (2020–2025, 기준선 100)
                </p>
                <BenchmarkChart
                  data={strategy.equityCurve}
                  strategyName={strategy.name}
                  benchmarkName={strategy.benchmarkName}
                  height={250}
                />
              </div>

              <div className="grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-[12.5px] font-semibold text-[#34D399]">강점</p>
                  <ul className="mt-2 space-y-1.5 text-[13px] leading-[1.6] text-[#CBD5E1]">
                    {strategy.easySummary.strengths.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#34D399]" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-[#FB7185]">주의할 점</p>
                  <ul className="mt-2 space-y-1.5 text-[13px] leading-[1.6] text-[#CBD5E1]">
                    {strategy.easySummary.cautions.map((pt) => (
                      <li key={pt} className="flex items-start gap-2">
                        <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#FB7185]" aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4 text-[12.5px] text-[#8C99AE]">
                <span>추천 대상 · <span className="text-[#CBD5E1]">{strategy.easySummary.bestFor}</span></span>
                <button
                  type="button"
                  onClick={() => setViewMode('pro')}
                  className="font-medium text-[#60A5FA] hover:text-[#93C5FD] cursor-pointer"
                >
                  Pro View 상세 통계 보기 →
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="grid grid-cols-2 gap-x-5 gap-y-4 border-b border-white/[0.08] pb-6 sm:grid-cols-4">
                {[
                  { label: 'CAGR', value: `+${strategy.cagr.toFixed(2)}%`, tone: 'text-[#34D399]' },
                  { label: 'Sharpe', value: strategy.sharpe.toFixed(2), tone: 'text-[#F4F5F8]' },
                  { label: 'Sortino', value: strategy.sortino.toFixed(2), tone: 'text-[#F4F5F8]' },
                  { label: 'Calmar', value: strategy.calmar.toFixed(2), tone: 'text-[#F4F5F8]' },
                  { label: 'MDD', value: `${strategy.mdd.toFixed(2)}%`, tone: 'text-[#FB7185]' },
                  { label: '변동성', value: `${strategy.volatility.toFixed(1)}%`, tone: 'text-[#CBD5E1]' },
                  { label: 'Alpha / Beta', value: `+${strategy.alpha.toFixed(1)}% / ${strategy.beta.toFixed(2)}`, tone: 'text-[#CBD5E1]' },
                  { label: '연 회전율', value: `${strategy.turnoverAnnual}%`, tone: 'text-[#CBD5E1]' },
                ].map((m) => (
                  <div key={m.label}>
                    <p className="text-[11.5px] text-[#7E8CA1]">{m.label}</p>
                    <p className={`mt-1 font-mono text-[16.5px] font-semibold tabular-nums ${m.tone}`}>
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="mb-3 text-[14.5px] font-semibold text-[#F4F5F8]">월별 수익률 히트맵 (2020–2025, %)</h3>
                <MonthlyHeatmap rows={strategy.monthlyHeatmap} />
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <h3 className="mb-3 text-[14.5px] font-semibold text-[#F4F5F8]">낙폭 곡선 (Drawdown)</h3>
                <DrawdownChart data={strategy.equityCurve} />
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <h3 className="mb-4 text-[14.5px] font-semibold text-[#F4F5F8]">워크포워드 구간 검증 (IS vs OOS)</h3>
                <WalkForwardBars folds={strategy.walkForward} />
              </div>

              <div className="border-t border-white/[0.08] pt-6">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[14.5px] font-semibold text-[#F4F5F8]">최근 체결 로그 샘플</h3>
                  <div className="flex items-center gap-1 rounded-[4px] border border-white/[0.08] bg-[#07080B] p-0.5">
                    {([
                      { key: 'all', label: '전체' },
                      { key: 'win', label: '수익' },
                      { key: 'loss', label: '손실' },
                    ] as const).map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setTradeFilter(tab.key)}
                        className={`rounded-[3px] px-2.5 py-1 text-[11.5px] cursor-pointer ${
                          tradeFilter === tab.key
                            ? 'bg-white/[0.12] text-white'
                            : 'text-[#8C99AE] hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[580px] border-collapse font-mono text-[12px] tabular-nums">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-left text-[#7E8CA1]">
                        <th className="py-2 pr-3 font-medium">체결일</th>
                        <th className="py-2 px-3 font-sans font-medium">종목</th>
                        <th className="py-2 px-3 font-sans font-medium">구분</th>
                        <th className="py-2 px-3 text-right font-medium">체결가</th>
                        <th className="py-2 px-3 text-right font-medium">수익률</th>
                        <th className="py-2 pl-3 font-sans font-medium">사유</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] text-[#CBD5E1]">
                      {filteredTrades.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-6 text-center font-sans text-[#7E8CA1]">
                            조건에 일치하는 체결 내역이 없습니다.
                          </td>
                        </tr>
                      ) : (
                        filteredTrades.map((t) => (
                          <tr key={t.id}>
                            <td className="py-2 pr-3 text-[#94A0B4]">{t.date}</td>
                            <td className="py-2 px-3 font-sans text-[#F4F5F8]">
                              {t.name} <span className="font-mono text-[11px] text-[#7E8CA1]">{t.ticker}</span>
                            </td>
                            <td className={`py-2 px-3 font-sans ${t.side === '매수' ? 'text-[#60A5FA]' : 'text-[#CBD5E1]'}`}>
                              {t.side}
                            </td>
                            <td className="py-2 px-3 text-right">{t.price.toLocaleString('ko-KR')}원</td>
                            <td
                              className={`py-2 px-3 text-right ${
                                t.returnPct === null
                                  ? 'text-[#64748B]'
                                  : t.returnPct >= 0
                                    ? 'text-[#34D399]'
                                    : 'text-[#FB7185]'
                              }`}
                            >
                              {t.returnPct === null ? '—' : `${t.returnPct > 0 ? '+' : ''}${t.returnPct.toFixed(1)}%`}
                            </td>
                            <td className="py-2 pl-3 font-sans text-[#8C99AE]">{t.note}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
