import { useState } from 'react';
import { ArrowDownToLine } from 'lucide-react';
import { formatKRWCompact, type QuantStrategy } from '../data/strategies';
import { BenchmarkChart, DrawdownChart, MonthlyHeatmap, WalkForwardBars } from './StrategyCharts';

interface ResultViewerSectionProps {
  strategies: QuantStrategy[];
  strategy: QuantStrategy;
  onSelectStrategy: (strategy: QuantStrategy) => void;
  viewMode: 'easy' | 'pro';
  onViewModeChange: (mode: 'easy' | 'pro') => void;
  onJumpToExport: () => void;
  onOpenFullPage: (strategy: QuantStrategy) => void;
}

export function ResultViewerSection({
  strategies,
  strategy,
  onSelectStrategy,
  viewMode,
  onViewModeChange,
  onJumpToExport,
  onOpenFullPage,
}: ResultViewerSectionProps) {
  const [tradeFilter, setTradeFilter] = useState<'all' | 'win' | 'loss'>('all');

  const filteredTrades = strategy.trades.filter((t) => {
    if (tradeFilter === 'win') return t.returnPct !== null && t.returnPct > 0;
    if (tradeFilter === 'loss') return t.returnPct !== null && t.returnPct < 0;
    return true;
  });

  const excessReturn = (strategy.cagr - strategy.benchmarkCagr).toFixed(1);

  return (
    <section id="disclosure" className="bg-[#0B0C0F] py-20 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#7B8FF5]">
              PROGRESSIVE DISCLOSURE
            </p>
            <h2 className="mt-2.5 text-[clamp(1.65rem,2.8vw,2.35rem)] font-bold leading-[1.2] tracking-tight text-[#F2F3F5]">
              입문자는 쉽게, 전문가는 끝까지 검증하도록
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#8A9099]">
              모든 전략 결과 페이지는 쉬운 평문 요약의 Easy View를 기본으로 제공합니다. &ldquo;상세 보기 (Pro View)&rdquo; 토글을 누르면 통계 지표, 월별 히트맵, 낙폭 곡선, 워크포워드·몬테카를로 검증과 원본 체결 로그가 즉시 열립니다.
            </p>
          </div>

          {/* Easy / Pro segmented toggle */}
          <div
            role="tablist"
            aria-label="결과 보기 모드 전환"
            className="inline-flex items-center gap-1 self-start rounded-[4px] border border-white/[0.09] bg-[#08090B] p-0.5 lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'easy'}
              onClick={() => onViewModeChange('easy')}
              className={`rounded-[3px] px-3.5 py-1.5 font-mono text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                viewMode === 'easy'
                  ? 'border border-white/30 bg-[#1B1E24] text-white'
                  : 'border border-transparent text-[#8A9099] hover:text-[#F2F3F5]'
              }`}
            >
              Easy View (기본)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'pro'}
              onClick={() => onViewModeChange('pro')}
              className={`rounded-[3px] px-3.5 py-1.5 font-mono text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                viewMode === 'pro'
                  ? 'border border-white/30 bg-[#1B1E24] text-white'
                  : 'border border-transparent text-[#8A9099] hover:text-[#F2F3F5]'
              }`}
            >
              Pro View (상세)
            </button>
          </div>
        </div>

        {/* Open strategy viewer section */}
        <div className="mt-12">
          {/* Header row */}
          <div className="flex flex-col gap-4 pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#7E848E]">
                <span className="tabular-nums text-[#7B8FF5]">{strategy.code}</span>
                <span aria-hidden="true">·</span>
                <span>{strategy.market}</span>
                <span aria-hidden="true">·</span>
                <span>{strategy.rebalance}</span>
                <span aria-hidden="true">·</span>
                <span>업데이트 {strategy.updatedAt}</span>
              </div>
              <h3 className="mt-1 text-[18px] font-bold tracking-tight text-[#F2F3F5]">
                {strategy.name}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="sr-only" htmlFor="strategy-switcher">
                미리볼 전략 선택
              </label>
              <select
                id="strategy-switcher"
                value={strategy.id}
                onChange={(e) => {
                  const found = strategies.find((s) => s.id === e.target.value);
                  if (found) onSelectStrategy(found);
                }}
                className="h-8 rounded-[4px] border border-white/[0.1] bg-[#121418] pl-3 pr-9 text-[12.5px] text-[#E5E7EB] focus:border-[#3A4FD1]/60 focus:outline-none cursor-pointer"
              >
                {strategies.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={onJumpToExport}
                className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-white/[0.12] bg-[#121418] px-3 text-[12px] font-medium text-[#D1D5DB] whitespace-nowrap shrink-0 transition-colors hover:border-white/[0.24] hover:text-white cursor-pointer"
              >
                <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
                데이터 내보내기
              </button>
              <button
                type="button"
                onClick={() => onOpenFullPage(strategy)}
                className="inline-flex h-8 items-center rounded-[4px] border border-white/25 bg-[#17191E] px-3 text-[12px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:border-white/55 hover:bg-[#22252D] hover:text-white cursor-pointer"
              >
                전체 결과 페이지 열기
              </button>
            </div>
          </div>

          {viewMode === 'easy' ? (
            <div className="pt-7">
              {/* Open hairline 3-column KPI strip */}
              <div className="grid grid-cols-1 gap-8 pb-8 md:grid-cols-3 md:gap-8">
                <div className="md:pr-6">
                  <p className="font-mono text-[10.5px] tracking-[0.03em] text-[#7E848E]">
                    CAGR · {strategy.benchmarkName} 대비
                  </p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <span className="h-5 w-[2.5px] rounded-[1px] bg-[#34D399]" aria-hidden="true" />
                    <p className="font-mono text-[28px] font-semibold leading-none text-[#34D399] tabular-nums">
                      +{strategy.cagr.toFixed(1)}%
                    </p>
                  </div>
                  <p className="mt-2 text-[12px] text-[#8A9099]">
                    같은 기간 {strategy.benchmarkName} 대비 연 +{excessReturn}%p 우위
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10.5px] tracking-[0.03em] text-[#7E848E]">
                    MAX DRAWDOWN · 최대 낙폭
                  </p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <span className="h-5 w-[2.5px] rounded-[1px] bg-[#E05252]" aria-hidden="true" />
                    <p className="font-mono text-[28px] font-semibold leading-none text-[#E05252] tabular-nums">
                      {strategy.mdd.toFixed(1)}%
                    </p>
                  </div>
                  <p className="mt-2 text-[12px] text-[#8A9099]">
                    지수 최대 낙폭 {strategy.benchmarkMdd.toFixed(1)}% 대비 방어력 확인
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[10.5px] tracking-[0.03em] text-[#7E848E]">
                    FINAL VALUE · 1,000만 원 기준
                  </p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <span className="h-5 w-[2.5px] rounded-[1px] bg-[#3A4FD1]" aria-hidden="true" />
                    <p className="font-mono text-[28px] font-semibold leading-none text-[#F2F3F5] tabular-nums">
                      {formatKRWCompact(strategy.finalValue10M)}
                    </p>
                  </div>
                  <p className="mt-2 text-[12px] text-[#8A9099]">
                    동일 기간 {strategy.benchmarkName} {formatKRWCompact(strategy.benchmarkFinalValue10M)}
                  </p>
                </div>
              </div>

              {/* Plain-language interpretation + chart split */}
              <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                  <div>
                    <h4 className="text-[15.5px] font-semibold leading-snug text-[#F2F3F5]">
                      {strategy.easySummary.headline}
                    </h4>
                    <p className="mt-2.5 text-[14px] leading-[1.7] text-[#8A9099]">
                      {strategy.easySummary.description}
                    </p>

                    <div className="mt-5 space-y-4">
                      <div>
                        <p className="font-mono text-[11px] font-semibold text-[#34D399]">강점</p>
                        <ul className="mt-2 space-y-1.5 text-[13px] leading-[1.6] text-[#D1D5DB]">
                          {strategy.easySummary.strengths.map((point) => (
                            <li key={point} className="flex items-start gap-2">
                              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#34D399]" aria-hidden="true" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="font-mono text-[11px] font-semibold text-[#E05252]">주의할 점</p>
                        <ul className="mt-2 space-y-1.5 text-[13px] leading-[1.6] text-[#D1D5DB]">
                          {strategy.easySummary.cautions.map((point) => (
                            <li key={point} className="flex items-start gap-2">
                              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#E05252]" aria-hidden="true" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 text-[12.5px] text-[#7E848E]">
                    추천 대상 · <span className="text-[#D1D5DB]">{strategy.easySummary.bestFor}</span>
                  </div>
                </div>

                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div>
                    <p className="mb-3 font-mono text-[11.5px] text-[#A1A6AF]">
                      누적 수익률 추이 (2020–2025, 기준선 100 · 마우스 오버로 수치 확인)
                    </p>
                    <BenchmarkChart
                      data={strategy.equityCurve}
                      strategyName={strategy.name}
                      benchmarkName={strategy.benchmarkName}
                      height={300}
                    />
                  </div>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 pt-2 text-[12px] text-[#7E848E]">
                    <span>수수료 0.015%, 증권거래세, 슬리피지 0.25% 보수적 반영 기준</span>
                    <button
                      type="button"
                      onClick={() => onViewModeChange('pro')}
                      className="font-semibold text-[#7B8FF5] transition-colors hover:text-[#9BA9F8] cursor-pointer"
                    >
                      Pro View 상세 검증 보기 →
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="pt-7 space-y-9">
              {/* Open Pro statistical grid */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-5">
                {[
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
                ].map((metric) => (
                  <div key={metric.label} className="py-2">
                    <p className="font-mono text-[10.5px] text-[#7E848E]">{metric.label}</p>
                    <p className={`mt-1.5 font-mono text-[18px] font-semibold tabular-nums ${metric.tone}`}>
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Monthly Returns Heatmap */}
              <div>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-mono text-[12px] font-semibold tracking-[0.03em] text-[#E5E7EB]">
                    월별 수익률 히트맵 (2020–2025, %)
                  </h4>
                  <span className="text-[11.5px] text-[#7E848E]">세후·슬리피지 반영 월간 복리 기준</span>
                </div>
                <MonthlyHeatmap rows={strategy.monthlyHeatmap} />
              </div>

              {/* Underwater Drawdown Curve */}
              <div className="pt-2">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-mono text-[12px] font-semibold tracking-[0.03em] text-[#E5E7EB]">
                    낙폭 곡선 (Drawdown Underwater Curve)
                  </h4>
                  <span className="font-mono text-[11.5px] text-[#E05252] tabular-nums">
                    최대 낙폭 {strategy.mdd.toFixed(1)}% · 벤치마크 {strategy.benchmarkMdd.toFixed(1)}%
                  </span>
                </div>
                <DrawdownChart data={strategy.equityCurve} />
              </div>

              {/* Walk-Forward & Monte Carlo */}
              <div className="grid grid-cols-1 gap-10 pt-2 lg:grid-cols-2">
                <div>
                  <h4 className="font-mono text-[12px] font-semibold tracking-[0.03em] text-[#E5E7EB]">
                    워크포워드 (Walk-Forward) 구간 검증
                  </h4>
                  <p className="mt-1 mb-4 text-[12.5px] text-[#7E848E]">
                    학습 구간(In-Sample)과 미학습 검증 구간(Out-of-Sample)의 샤프 지수 유지력을 비교합니다.
                  </p>
                  <WalkForwardBars folds={strategy.walkForward} />
                </div>

                <div>
                  <h4 className="font-mono text-[12px] font-semibold tracking-[0.03em] text-[#E5E7EB]">
                    몬테카를로 시뮬레이션 (10,000회 부트스트랩)
                  </h4>
                  <p className="mt-1 mb-5 text-[12.5px] text-[#7E848E]">
                    향후 5년 보유 기준 예상 연복리 수익률 백분위 분포입니다.
                  </p>

                  <div className="relative pt-6 pb-2">
                    <div className="h-2 w-full rounded-[2px] bg-white/[0.07]">
                      <div
                        className="absolute top-6 h-2 rounded-[2px] bg-[#9BA9F8]/35"
                        style={{ left: '12%', right: '10%' }}
                      />
                      <div
                        className="absolute top-6 h-2 rounded-[2px] bg-[#3A4FD1]/75"
                        style={{ left: '29%', right: '26%' }}
                      />
                      <div
                        className="absolute top-4.5 h-5 w-[2px] bg-[#F2F3F5]"
                        style={{ left: '50%' }}
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[#8A9099] tabular-nums">
                      <span>P5 +{strategy.monteCarlo.p5}%</span>
                      <span>P25 +{strategy.monteCarlo.p25}%</span>
                      <span className="font-semibold text-[#7B8FF5]">중앙값 +{strategy.monteCarlo.p50}%</span>
                      <span>P75 +{strategy.monteCarlo.p75}%</span>
                      <span>P95 +{strategy.monteCarlo.p95}%</span>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4 pt-2 text-[12.5px]">
                    <div>
                      <span className="text-[#7E848E]">5년 원금 손실 확률</span>
                      <p className="mt-1 font-mono text-[17px] font-semibold text-[#F2F3F5] tabular-nums">
                        {strategy.monteCarlo.probLoss.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <span className="text-[#7E848E]">과최적화 안정성</span>
                      <p className="mt-1 text-[13.5px] font-medium text-[#34D399]">
                        OOS 샤프 저하폭 12% 미만
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Raw trade log */}
              <div className="pt-2">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-mono text-[12px] font-semibold tracking-[0.03em] text-[#E5E7EB]">
                      원본 체결 로그 미리보기 (Raw Trade Log)
                    </h4>
                    <p className="mt-0.5 text-[12px] text-[#7E848E]">
                      실제 다운로드 파일에는 전체 백테스트 기간의 모든 리밸런싱 체결 원장이 포함됩니다.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 rounded-[4px] border border-white/[0.08] bg-[#08090B] p-0.5">
                    {([
                      { key: 'all', label: '전체' },
                      { key: 'win', label: '수익 청산' },
                      { key: 'loss', label: '손실 청산' },
                    ] as const).map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setTradeFilter(tab.key)}
                        className={`rounded-[3px] px-2.5 py-1 font-mono text-[11px] font-medium transition-colors cursor-pointer ${
                          tradeFilter === tab.key
                            ? 'border border-white/30 bg-[#1B1E24] text-white'
                            : 'border border-transparent text-[#8A9099] hover:text-[#F2F3F5]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[700px] border-collapse font-mono text-[12px] tabular-nums">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-left text-[10.5px] text-[#7E848E]">
                        <th className="py-2.5 pr-3 font-medium">체결일</th>
                        <th className="py-2.5 px-3 font-medium">종목코드</th>
                        <th className="py-2.5 px-3 font-sans font-medium">종목명</th>
                        <th className="py-2.5 px-3 font-sans font-medium">구분</th>
                        <th className="py-2.5 px-3 text-right font-medium">체결가</th>
                        <th className="py-2.5 px-3 text-right font-medium">목표 비중</th>
                        <th className="py-2.5 px-3 text-right font-medium">실현 수익률</th>
                        <th className="py-2.5 pl-3 font-sans font-medium">편입·이탈 사유</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05] text-[#D1D5DB]">
                      {filteredTrades.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-8 text-center font-sans text-[#7E848E]">
                            선택한 필터에 해당하는 샘플 거래 내역이 없습니다.
                          </td>
                        </tr>
                      ) : (
                        filteredTrades.map((t) => (
                          <tr key={t.id} className="hover:bg-white/[0.02]">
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
                              className={`py-2.5 px-3 text-right font-medium ${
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
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
