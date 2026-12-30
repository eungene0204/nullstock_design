import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Check, Download } from 'lucide-react';
import {
  downloadStrategyDataset,
  formatKRWCompact,
  type QuantStrategy,
} from '../data/strategies';
import { BenchmarkChart, DrawdownChart, MonthlyHeatmap, WalkForwardBars } from '../components/StrategyCharts';
import {
  EXPORT_FORMAT_INFO,
  FormatDownloadButton,
  type DownloadFormat,
} from '../components/FormatDownloadMenu';

interface StrategyDetailPageProps {
  strategy: QuantStrategy;
  allStrategies: QuantStrategy[];
  onBackToCatalog: () => void;
  onSelectStrategy: (strategy: QuantStrategy) => void;
  onNotify: (message: string) => void;
  isCompared: boolean;
  onToggleCompare: (strategy: QuantStrategy) => void;
}

export function StrategyDetailPage({
  strategy,
  allStrategies,
  onBackToCatalog,
  onSelectStrategy,
  onNotify,
  isCompared,
  onToggleCompare,
}: StrategyDetailPageProps) {
  const [viewMode, setViewMode] = useState<'easy' | 'pro'>('pro');
  const [tradeFilter, setTradeFilter] = useState<'all' | 'win' | 'loss'>('all');
  const [downloadedFmt, setDownloadedFmt] = useState<DownloadFormat | null>(null);

  useEffect(() => {
    setTradeFilter('all');
    setDownloadedFmt(null);
  }, [strategy.id]);

  const filteredTrades = useMemo(
    () =>
      strategy.trades.filter((t) => {
        if (tradeFilter === 'win') return t.returnPct !== null && t.returnPct > 0;
        if (tradeFilter === 'loss') return t.returnPct !== null && t.returnPct < 0;
        return true;
      }),
    [strategy.trades, tradeFilter]
  );

  const relatedStrategies = useMemo(() => {
    const others = allStrategies.filter((s) => s.id !== strategy.id);
    const sameCategory = others.filter((s) => s.category === strategy.category);
    const rest = others.filter((s) => s.category !== strategy.category);
    return [...sameCategory, ...rest].slice(0, 3);
  }, [allStrategies, strategy]);

  const handleDownload = (fmt: DownloadFormat) => {
    const msg = downloadStrategyDataset(strategy, fmt);
    setDownloadedFmt(fmt);
    onNotify(msg);
    window.setTimeout(() => {
      setDownloadedFmt((prev) => (prev === fmt ? null : prev));
    }, 1800);
  };

  const excessReturn = (strategy.cagr - strategy.benchmarkCagr).toFixed(1);

  const kpiCells = [
    {
      label: 'CAGR · 연복리',
      value: `+${strategy.cagr.toFixed(1)}%`,
      sub: `지수 대비 +${excessReturn}%p`,
      color: 'text-[#34D399]',
      bar: 'bg-[#34D399]',
    },
    {
      label: 'SHARPE RATIO',
      value: strategy.sharpe.toFixed(2),
      sub: `Sortino ${strategy.sortino.toFixed(2)}`,
      color: 'text-[#7B8FF5]',
      bar: 'bg-[#3A4FD1]',
    },
    {
      label: 'MAX DRAWDOWN',
      value: `${strategy.mdd.toFixed(1)}%`,
      sub: `${strategy.benchmarkName} ${strategy.benchmarkMdd.toFixed(1)}%`,
      color: 'text-[#E05252]',
      bar: 'bg-[#E05252]',
    },
    {
      label: 'WIN RATE',
      value: `${strategy.winRate.toFixed(1)}%`,
      sub: `연 회전율 ${strategy.turnoverAnnual}%`,
      color: 'text-[#F2F3F5]',
      bar: 'bg-[#9BA9F8]',
    },
    {
      label: 'CALMAR · ALPHA',
      value: strategy.calmar.toFixed(2),
      sub: `Alpha +${strategy.alpha.toFixed(1)}%`,
      color: 'text-[#F2F3F5]',
      bar: 'bg-[#8A9099]',
    },
    {
      label: '1,000만 평가액',
      value: formatKRWCompact(strategy.finalValue10M),
      sub: `지수 ${formatKRWCompact(strategy.benchmarkFinalValue10M)}`,
      color: 'text-[#F2F3F5]',
      bar: 'bg-[#3A4FD1]',
    },
  ];

  const statRows = [
    { label: 'CAGR (연복리)', value: `+${strategy.cagr.toFixed(2)}%`, tone: 'text-[#34D399]' },
    { label: 'Sharpe Ratio', value: strategy.sharpe.toFixed(2), tone: 'text-[#7B8FF5]' },
    { label: 'Sortino Ratio', value: strategy.sortino.toFixed(2), tone: 'text-[#F2F3F5]' },
    { label: 'Calmar Ratio', value: strategy.calmar.toFixed(2), tone: 'text-[#F2F3F5]' },
    { label: 'MDD (최대 낙폭)', value: `${strategy.mdd.toFixed(2)}%`, tone: 'text-[#E05252]' },
    { label: '연 변동성 (Vol)', value: `${strategy.volatility.toFixed(1)}%`, tone: 'text-[#D1D5DB]' },
    { label: '연 Alpha (vs 지수)', value: `+${strategy.alpha.toFixed(1)}%`, tone: 'text-[#34D399]' },
    { label: 'Beta (시장 민감도)', value: strategy.beta.toFixed(2), tone: 'text-[#D1D5DB]' },
    { label: 'Profit Factor', value: strategy.profitFactor.toFixed(2), tone: 'text-[#F2F3F5]' },
    { label: '연간 회전율', value: `${strategy.turnoverAnnual}%`, tone: 'text-[#D1D5DB]' },
  ];

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F2F3F5]">
      {/* Open Header Band */}
      <div className="bg-[#0B0C0F]">
        <div className="mx-auto max-w-[1440px] px-5 py-6 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackToCatalog}
              className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium text-[#8A9099] transition-colors hover:text-[#7B8FF5] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              백테스트 결과 데이터 목록으로
            </button>

            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#7E848E] tabular-nums">
              <span className="font-semibold text-[#7B8FF5]">{strategy.code}</span>
              <span aria-hidden="true">·</span>
              <span>{strategy.market}</span>
              <span aria-hidden="true">·</span>
              <span>{strategy.universeSize.toLocaleString('ko-KR')}종목</span>
              <span aria-hidden="true">·</span>
              <span>{strategy.periodLabel}</span>
              <span aria-hidden="true">·</span>
              <span>갱신 {strategy.updatedAt}</span>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="font-mono text-[11px] font-medium tracking-[0.03em] text-[#8A9099]">
                {strategy.category} · {strategy.rebalance} · {strategy.benchmarkName}
              </p>
              <h1 className="mt-1.5 text-[clamp(1.6rem,2.5vw,2.15rem)] font-bold leading-[1.2] tracking-tight text-[#F2F3F5]">
                {strategy.name}
              </h1>
              <p className="mt-1 font-mono text-[11.5px] text-[#686E78]">{strategy.englishName}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onToggleCompare(strategy)}
                className={`inline-flex h-8 items-center rounded-[4px] border px-3 text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  isCompared
                    ? 'border-white/35 bg-[#1B1E24] text-white'
                    : 'border-white/[0.12] bg-transparent text-[#D1D5DB] hover:border-white/[0.28] hover:text-white'
                }`}
              >
                {isCompared ? '비교함 담김 ✓' : '비교함 담기'}
              </button>

              <FormatDownloadButton
                strategy={strategy}
                onNotify={onNotify}
                variant="solid"
                label="파일 다운로드"
              />
            </div>
          </div>

          {/* Open 6-Column KPI Bar */}
          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
            {kpiCells.map((cell) => (
              <div key={cell.label}>
                <p className="font-mono text-[10px] tracking-[0.04em] text-[#7E848E]">
                  {cell.label}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className={`h-4 w-[2.5px] shrink-0 rounded-[1px] ${cell.bar}`} aria-hidden="true" />
                  <p className={`font-mono text-[20px] font-semibold leading-none tabular-nums ${cell.color}`}>
                    {cell.value}
                  </p>
                </div>
                <p className="mt-1.5 font-mono text-[10.5px] text-[#686E78] tabular-nums">
                  {cell.sub}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Seamless Unboxed Report Canvas */}
      <div className="mx-auto max-w-[1440px] px-5 py-7 md:px-8">
        {/* Clean Underline View Switcher */}
        <div
          role="tablist"
          aria-label="결과 보고서 보기 모드"
          className="flex items-center gap-7"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'easy'}
            onClick={() => setViewMode('easy')}
            className={`relative pb-3 font-mono text-[12.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              viewMode === 'easy' ? 'text-[#7B8FF5]' : 'text-[#7E848E] hover:text-[#E5E7EB]'
            }`}
          >
            Easy View · 핵심 요약
            {viewMode === 'easy' && (
              <span className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-[#3A4FD1]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'pro'}
            onClick={() => setViewMode('pro')}
            className={`relative pb-3 font-mono text-[12.5px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              viewMode === 'pro' ? 'text-[#7B8FF5]' : 'text-[#7E848E] hover:text-[#E5E7EB]'
            }`}
          >
            Pro View · 상세 검증 리포트
            {viewMode === 'pro' && (
              <span className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-[#3A4FD1]" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="mt-8 space-y-12">
          {viewMode === 'easy' ? (
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-mono text-[11.5px] font-semibold tracking-[0.04em] text-[#E5E7EB]">
                    EQUITY CURVE · 누적 수익률 (기준선 100)
                  </h2>
                  <span className="font-mono text-[10.5px] text-[#7E848E]">
                    세금·수수료·슬리피지 0.25% 반영
                  </span>
                </div>
                <BenchmarkChart
                  data={strategy.equityCurve}
                  strategyName={strategy.name}
                  benchmarkName={strategy.benchmarkName}
                  height={330}
                />
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between gap-6 lg:pl-4">
                <div className="space-y-6">
                  <div>
                    <p className="font-mono text-[11px] font-semibold tracking-[0.04em] text-[#7E848E]">
                      EXECUTIVE SUMMARY · 핵심 요약
                    </p>
                    <h2 className="mt-2.5 text-[17px] font-semibold leading-[1.4] text-[#F2F3F5]">
                      {strategy.easySummary.headline}
                    </h2>
                    <p className="mt-2.5 text-[14px] leading-[1.7] text-[#8A9099]">
                      {strategy.easySummary.description}
                    </p>
                  </div>

                  <div className="pt-1">
                    <p className="font-mono text-[11px] font-semibold text-[#34D399]">강점</p>
                    <ul className="mt-2.5 space-y-2 text-[13.5px] leading-[1.6] text-[#D1D5DB]">
                      {strategy.easySummary.strengths.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-1">
                    <p className="font-mono text-[11px] font-semibold text-[#E05252]">유의 사항</p>
                    <ul className="mt-2.5 space-y-2 text-[13.5px] leading-[1.6] text-[#D1D5DB]">
                      {strategy.easySummary.cautions.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 text-[12px]">
                  <span className="truncate pr-2 text-[#7E848E]">
                    적합 · <span className="text-[#D1D5DB]">{strategy.easySummary.bestFor}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setViewMode('pro')}
                    className="shrink-0 font-mono text-[11px] font-semibold text-[#7B8FF5] hover:text-[#9BA9F8] cursor-pointer"
                  >
                    Pro View →
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Row 1: Equity & Drawdown + Statistical Matrix */}
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] font-semibold tracking-[0.04em] text-[#E5E7EB]">
                      EQUITY &amp; UNDERWATER DRAWDOWN
                    </span>
                    <span className="font-mono text-[11px] text-[#E05252] tabular-nums">
                      MDD {strategy.mdd.toFixed(1)}% · 벤치마크 {strategy.benchmarkMdd.toFixed(1)}%
                    </span>
                  </div>
                  <div className="space-y-6">
                    <BenchmarkChart
                      data={strategy.equityCurve}
                      strategyName={strategy.name}
                      benchmarkName={strategy.benchmarkName}
                      height={260}
                    />
                    <div className="pt-2">
                      <div className="mb-1.5 flex items-center justify-between font-mono text-[10.5px] text-[#7E848E]">
                        <span>DRAWDOWN (%)</span>
                        <span className="text-[#E05252] tabular-nums">고점 대비 최대 낙폭</span>
                      </div>
                      <DrawdownChart data={strategy.equityCurve} />
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 lg:pl-4">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[11.5px] font-semibold tracking-[0.04em] text-[#E5E7EB]">
                      STATISTICAL TEAR-SHEET
                    </span>
                    <span className="font-mono text-[10.5px] text-[#686E78]">10 METRICS</span>
                  </div>
                  <div className="divide-y divide-white/[0.06]">
                    {statRows.map((m) => (
                      <div
                        key={m.label}
                        className="flex items-center justify-between py-2.5 text-[12.5px] transition-colors hover:bg-white/[0.02]"
                      >
                        <span className="text-[#8A9099]">{m.label}</span>
                        <span className={`font-mono font-semibold tabular-nums ${m.tone}`}>
                          {m.value}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-4 text-[11.5px]">
                    <div>
                      <p className="font-mono text-[10px] text-[#686E78]">BIAS CONTROL</p>
                      <p className="mt-1 text-[#D1D5DB]">상장폐지 포함</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] text-[#686E78]">COST MODEL</p>
                      <p className="mt-1 text-[#D1D5DB]">세금·25bps 반영</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Monthly Heatmap + Walk-Forward & Monte Carlo */}
              <div className="grid grid-cols-1 gap-10 pt-2 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11.5px] font-semibold tracking-[0.04em] text-[#E5E7EB]">
                      MONTHLY RETURNS HEATMAP (2020–2025, %)
                    </span>
                    <span className="font-mono text-[10.5px] text-[#686E78]">세후·슬리피지 반영</span>
                  </div>
                  <MonthlyHeatmap rows={strategy.monthlyHeatmap} />
                </div>

                <div className="lg:col-span-5 flex flex-col gap-9 lg:pl-4">
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-mono text-[11.5px] font-semibold tracking-[0.04em] text-[#E5E7EB]">
                        WALK-FORWARD VALIDATION
                      </span>
                      <span className="font-mono text-[10.5px] text-[#7B8FF5]">IS vs OOS</span>
                    </div>
                    <WalkForwardBars folds={strategy.walkForward} />
                  </div>

                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="font-mono text-[11.5px] font-semibold tracking-[0.04em] text-[#E5E7EB]">
                        MONTE CARLO (10,000 RUNS)
                      </span>
                      <span className="font-mono text-[10.5px] text-[#7E848E]">5Y CAGR</span>
                    </div>
                    <div className="relative pt-4 pb-2">
                      <div className="h-2 w-full rounded-[2px] bg-white/[0.07]">
                        <div
                          className="absolute top-4 h-2 rounded-[2px] bg-[#9BA9F8]/35"
                          style={{ left: '12%', right: '10%' }}
                        />
                        <div
                          className="absolute top-4 h-2 rounded-[2px] bg-[#3A4FD1]/75"
                          style={{ left: '29%', right: '26%' }}
                        />
                        <div
                          className="absolute top-2.5 h-5 w-[2px] bg-[#F2F3F5]"
                          style={{ left: '50%' }}
                        />
                      </div>
                      <div className="mt-2.5 flex items-center justify-between font-mono text-[10.5px] text-[#8A9099] tabular-nums">
                        <span>P5 +{strategy.monteCarlo.p5}%</span>
                        <span>P25 +{strategy.monteCarlo.p25}%</span>
                        <span className="font-semibold text-[#7B8FF5]">중앙 +{strategy.monteCarlo.p50}%</span>
                        <span>P75 +{strategy.monteCarlo.p75}%</span>
                        <span>P95 +{strategy.monteCarlo.p95}%</span>
                      </div>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-4 text-[12px]">
                      <div>
                        <span className="text-[#7E848E]">5년 원금 손실 확률</span>
                        <p className="mt-0.5 font-mono text-[16px] font-semibold text-[#F2F3F5] tabular-nums">
                          {strategy.monteCarlo.probLoss.toFixed(1)}%
                        </p>
                      </div>
                      <div>
                        <span className="text-[#7E848E]">과최적화 안정성</span>
                        <p className="mt-0.5 text-[13px] font-medium text-[#34D399]">
                          OOS 샤프 저하 12% 미만
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 3: Raw Trade Log */}
              <div className="pt-2">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[11.5px] font-semibold tracking-[0.04em] text-[#E5E7EB]">
                      RAW TRADE LOG · 원본 체결 로그 샘플
                    </span>
                    <span className="ml-3 hidden text-[11.5px] text-[#686E78] sm:inline">
                      다운로드 파일에는 전체 기간 체결 원장이 포함됩니다
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    {([
                      { key: 'all', label: '전체' },
                      { key: 'win', label: '수익 청산' },
                      { key: 'loss', label: '손실 청산' },
                    ] as const).map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setTradeFilter(tab.key)}
                        className={`relative pb-1 font-mono text-[11.5px] font-medium transition-colors cursor-pointer ${
                          tradeFilter === tab.key
                            ? 'text-[#7B8FF5]'
                            : 'text-[#8A9099] hover:text-[#F2F3F5]'
                        }`}
                      >
                        {tab.label}
                        {tradeFilter === tab.key && (
                          <span className="absolute inset-x-0 -bottom-[4px] h-[1.5px] bg-[#3A4FD1]" aria-hidden="true" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[740px] border-collapse font-mono text-[12px] tabular-nums">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-left text-[10.5px] text-[#7E848E]">
                        <th className="py-2.5 pr-3 font-medium">체결일</th>
                        <th className="py-2.5 px-3 font-medium">종목코드</th>
                        <th className="py-2.5 px-3 font-sans font-medium">종목명</th>
                        <th className="py-2.5 px-3 font-sans font-medium">구분</th>
                        <th className="py-2.5 px-3 text-right font-medium">체결가</th>
                        <th className="py-2.5 px-3 text-right font-medium">비중</th>
                        <th className="py-2.5 px-3 text-right font-medium">실현 수익률</th>
                        <th className="py-2.5 pl-3 font-sans font-medium">편입·이탈 사유</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] text-[#D1D5DB]">
                      {filteredTrades.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-8 text-center font-sans text-[#7E848E]">
                            선택한 조건에 해당하는 체결 내역이 없습니다.
                          </td>
                        </tr>
                      ) : (
                        filteredTrades.map((t) => (
                          <tr key={t.id} className="hover:bg-white/[0.025]">
                            <td className="py-2.5 pr-3 text-[#8A9099]">{t.date}</td>
                            <td className="py-2.5 px-3 text-[#8A9099]">{t.ticker}</td>
                            <td className="py-2.5 px-3 font-sans font-medium text-[#F2F3F5]">{t.name}</td>
                            <td
                              className={`py-2.5 px-3 font-sans font-medium ${
                                t.side === '매수' ? 'text-[#7B8FF5]' : 'text-[#A1A6AF]'
                              }`}
                            >
                              {t.side}
                            </td>
                            <td className="py-2.5 px-3 text-right">{t.price.toLocaleString('ko-KR')}원</td>
                            <td className="py-2.5 px-3 text-right">{t.weight}</td>
                            <td
                              className={`py-2.5 px-3 text-right font-semibold ${
                                t.returnPct === null
                                  ? 'text-[#686E78]'
                                  : t.returnPct >= 0
                                    ? 'text-[#34D399]'
                                    : 'text-[#E05252]'
                              }`}
                            >
                              {t.returnPct === null
                                ? '—'
                                : `${t.returnPct > 0 ? '+' : ''}${t.returnPct.toFixed(1)}%`}
                            </td>
                            <td className="py-2.5 pl-3 font-sans text-[#8A9099]">{t.note}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Open 4-Format Download Strip */}
          <div className="pt-4">
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-semibold text-[#F2F3F5]">
                  결과 데이터 즉시 다운로드
                </h2>
                <p className="mt-1 text-[13px] text-[#7E848E]">
                  수익률 시계열 {strategy.equityCurve.length}개월, 월별 히트맵, 체결 원장이 포함된 검증 파일을 즉시 내려받으세요.
                </p>
              </div>
              <span className="font-mono text-[11.5px] text-[#7E848E] tabular-nums">
                누적 {strategy.downloads.toLocaleString('ko-KR')}회 다운로드
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {EXPORT_FORMAT_INFO.map((fmt) => {
                const isDone = downloadedFmt === fmt.key;
                return (
                  <button
                    key={fmt.key}
                    type="button"
                    onClick={() => handleDownload(fmt.key)}
                    className="group flex flex-col items-start rounded-[4px] py-4 px-3 -mx-3 sm:mx-0 text-left transition-colors duration-150 cursor-pointer hover:bg-white/[0.03]"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-mono text-[14px] font-semibold text-[#F2F3F5] group-hover:text-[#7B8FF5] transition-colors">
                        {fmt.label}
                      </span>
                      {isDone ? (
                        <Check className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                      ) : (
                        <Download
                          className="h-4 w-4 text-[#7B8FF5] transition-transform duration-150 group-hover:translate-y-[1px]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-1.5 text-[12.5px] text-[#8A9099]">{fmt.desc}</p>
                    <p className="mt-2.5 font-mono text-[11px] text-[#686E78] tabular-nums">
                      {isDone ? '다운로드 완료' : `${fmt.size} · ${fmt.badge}`}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Open Related Strategies List */}
          <div className="pt-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-mono text-[11.5px] font-semibold tracking-[0.04em] text-[#E5E7EB]">
                다른 백테스트 결과 보기
              </h2>
              <button
                type="button"
                onClick={onBackToCatalog}
                className="font-mono text-[11.5px] font-semibold text-[#7B8FF5] hover:text-[#9BA9F8] cursor-pointer"
              >
                전체 목록으로 →
              </button>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {relatedStrategies.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectStrategy(item)}
                  className="group flex w-full flex-col gap-2 py-4 text-left transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between cursor-pointer"
                >
                  <div>
                    <p className="text-[14px] font-semibold text-[#E5E7EB] group-hover:text-white">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#7E848E]">
                      <span className="font-mono text-[#A1A6AF]">{item.code}</span> · {item.market} · {item.category} · {item.rebalance}
                    </p>
                  </div>
                  <div className="flex items-center gap-5 font-mono text-[12px] tabular-nums">
                    <span className="font-semibold text-[#34D399]">+{item.cagr.toFixed(1)}%</span>
                    <span className="text-[#D1D5DB]">Sharpe {item.sharpe.toFixed(2)}</span>
                    <span className="text-[#E05252]">{item.mdd.toFixed(1)}%</span>
                    <ArrowUpRight className="h-4 w-4 text-[#7B8FF5]" aria-hidden="true" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
