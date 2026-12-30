import { useState } from 'react';
import { ArrowDown } from 'lucide-react';

interface WhyBacktestSectionProps {
  onScrollToCatalog: () => void;
}

type ProofTab = 'bias' | 'drawdown';

const REASONS = [
  {
    index: '01',
    title: '하락장의 깊이를 미리 알아야 버틸 수 있습니다',
    description:
      '과거 코스피(-35.6%)와 코스닥(-42.8%)은 수차례 급락과 긴 횡보를 거쳤습니다. 최대 낙폭과 회복 기간을 숫자로 확인하지 않으면 공포가 가장 큰 바닥에서 원칙을 포기하게 됩니다.',
  },
  {
    index: '02',
    title: '그럴듯한 이야기와 재현되는 규칙은 다릅니다',
    description:
      '상승장에서는 어떤 종목 선정 이유도 맞아 보입니다. 동일한 재무·수급·추세 규칙을 10년 이상 수천 종목에 반복 검증해야 우연이 아닌 실제 우위가 있는지 드러납니다.',
  },
  {
    index: '03',
    title: '편향 없는 백테스트가 착시를 걸러냅니다',
    description:
      '상장폐지 종목 누락, 공시일 전 미래 데이터 참조, 슬리피지 미반영은 수익률을 실제보다 크게 부풀립니다. 검증 여부가 아니라 편향 통제 여부가 성패를 가릅니다.',
  },
  {
    index: '04',
    title: '거래 비용 차감 후 남는 진짜 수익을 계산합니다',
    description:
      '이론상 연 20%를 기록한 전략도 잦은 리밸런싱과 거래세·슬리피지를 반영하면 손실로 뒤집힐 수 있습니다. 자금을 넣기 전에 순수 기대값을 먼저 확인해야 합니다.',
  },
];

const BIAS_SERIES = {
  naive: [100, 128, 162, 148, 204, 268, 342, 418],
  controlled: [100, 114, 129, 108, 138, 162, 189, 224],
  years: ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025'],
};

const RECOVERY_BARS = [
  { loss: '-10%', gainNeeded: '+11.1%', widthPct: 11.1 },
  { loss: '-20%', gainNeeded: '+25.0%', widthPct: 25 },
  { loss: '-30%', gainNeeded: '+42.9%', widthPct: 42.9 },
  { loss: '-40%', gainNeeded: '+66.7%', widthPct: 66.7 },
  { loss: '-50%', gainNeeded: '+100.0%', widthPct: 100 },
];

export function WhyBacktestSection({ onScrollToCatalog }: WhyBacktestSectionProps) {
  const [tab, setTab] = useState<ProofTab>('bias');

  const w = 480;
  const h = 232;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const innerW = w - padL - padR;
  const innerH = h - padT - padB;
  const maxVal = 450;
  const minVal = 80;

  const xPos = (i: number) => padL + (i / (BIAS_SERIES.years.length - 1)) * innerW;
  const yPos = (v: number) => padT + (1 - (v - minVal) / (maxVal - minVal)) * innerH;

  const naivePath = BIAS_SERIES.naive
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(v).toFixed(1)}`)
    .join(' ');
  const controlledPath = BIAS_SERIES.controlled
    .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(v).toFixed(1)}`)
    .join(' ');

  return (
    <section id="why-backtest" className="bg-[#0B0C0F] py-20 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="max-w-3xl">
          <p className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#7B8FF5]">
            WHY BACKTEST
          </p>
          <h2 className="mt-2.5 text-[clamp(1.65rem,2.8vw,2.35rem)] font-bold leading-[1.22] tracking-tight text-[#F2F3F5]">
            감으로 투자하지 마세요. 검증된 수천 개의 백테스트 데이터로 시작하세요.
          </h2>
          <p className="mt-3 text-[15px] leading-[1.68] text-[#8A9099]">
            실제 자금이 투입되기 전, 과거 시장의 극단적 구간과 거래 비용을 통과하지 못한 아이디어는 가설에 불과합니다.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Left: Open visual proof column */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
                <div
                  role="tablist"
                  aria-label="백테스트 검증 예시 선택"
                  className="inline-flex items-center gap-5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'bias'}
                    onClick={() => setTab('bias')}
                    className={`relative pb-1 font-mono text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      tab === 'bias'
                        ? 'text-[#7B8FF5]'
                        : 'text-[#8A9099] hover:text-[#F2F3F5]'
                    }`}
                  >
                    편향 착시 비교
                    {tab === 'bias' && (
                      <span className="absolute inset-x-0 -bottom-[4px] h-[1.5px] bg-[#3A4FD1]" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === 'drawdown'}
                    onClick={() => setTab('drawdown')}
                    className={`relative pb-1 font-mono text-[12px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      tab === 'drawdown'
                        ? 'text-[#7B8FF5]'
                        : 'text-[#8A9099] hover:text-[#F2F3F5]'
                    }`}
                  >
                    손실 회복 배율
                    {tab === 'drawdown' && (
                      <span className="absolute inset-x-0 -bottom-[4px] h-[1.5px] bg-[#3A4FD1]" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {tab === 'bias' ? (
                <div className="mt-5">
                  <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px]">
                    <span className="flex items-center gap-2 text-[#8A9099]">
                      <span className="inline-block h-[2px] w-4 border-t border-dashed border-[#E05252]" aria-hidden="true" />
                      편향 미제거 예시 (연 +22.6%)
                    </span>
                    <span className="flex items-center gap-2 text-[#E5E7EB]">
                      <span className="inline-block h-[2px] w-4 bg-[#3A4FD1]" aria-hidden="true" />
                      편향 통제 실제치 (연 +12.2%)
                    </span>
                  </div>

                  <svg
                    viewBox={`0 0 ${w} ${h}`}
                    className="h-auto w-full select-none"
                    role="img"
                    aria-label="편향 미제거 백테스트와 편향 통제 백테스트의 누적 수익률 차이 예시"
                  >
                    {[100, 200, 300, 400].map((tick) => (
                      <g key={tick}>
                        <line
                          x1={padL}
                          y1={yPos(tick)}
                          x2={w - padR}
                          y2={yPos(tick)}
                          stroke="rgba(255,255,255,0.06)"
                          strokeWidth="1"
                        />
                        <text
                          x={padL - 8}
                          y={yPos(tick) + 4}
                          textAnchor="end"
                          className="fill-[#686E78] font-mono text-[10.5px] tabular-nums"
                        >
                          {tick}
                        </text>
                      </g>
                    ))}
                    {BIAS_SERIES.years.map((yr, i) => (
                      <text
                        key={yr}
                        x={xPos(i)}
                        y={h - 8}
                        textAnchor="middle"
                        className="fill-[#686E78] font-mono text-[10px] tabular-nums"
                      >
                        {yr}
                      </text>
                    ))}
                    <path
                      d={naivePath}
                      fill="none"
                      stroke="#E05252"
                      strokeWidth="1.7"
                      strokeDasharray="4 4"
                    />
                    <path d={controlledPath} fill="none" stroke="#5B70E6" strokeWidth="2.1" />
                    <circle cx={xPos(7)} cy={yPos(418)} r="3.2" fill="#E05252" />
                    <circle cx={xPos(7)} cy={yPos(224)} r="3.8" fill="#5B70E6" />
                  </svg>

                  <p className="mt-4 text-[12.5px] leading-[1.6] text-[#8A9099]">
                    상장폐지 종목 누락과 거래 비용 미반영만으로도 7년 누적 성과가{' '}
                    <span className="font-mono font-semibold text-[#F2F3F5] tabular-nums">1.87배</span> 과대 평가될 수 있습니다.
                  </p>
                </div>
              ) : (
                <div className="mt-5">
                  <p className="mb-4 text-[12.5px] text-[#8A9099]">
                    원금을 회복하기 위해 필요한 수익률은 하락폭보다 가파르게 커집니다.
                  </p>
                  <div className="space-y-3.5">
                    {RECOVERY_BARS.map((row) => (
                      <div key={row.loss} className="space-y-1.5">
                        <div className="flex items-center justify-between font-mono text-[12px] tabular-nums">
                          <span className="text-[#E05252]">{row.loss} 손실 시</span>
                          <span className="font-semibold text-[#F2F3F5]">
                            원금 회복 {row.gainNeeded} 필요
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-[2px] bg-white/[0.06]">
                          <div
                            className="h-full bg-[#9BA9F8]"
                            style={{ width: `${row.widthPct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="mt-5 text-[12.5px] leading-[1.6] text-[#8A9099]">
                    최대 낙폭을 사전에 측정해{' '}
                    <span className="font-mono font-semibold text-[#F2F3F5] tabular-nums">-50%</span> 손실을 피하는 것만으로도 장기 복리 기울기가 크게 달라집니다.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-6 pt-2 font-mono text-[11px] text-[#686E78] tabular-nums">
              SIMULATION · 수수료·세금·슬리피지 반영 필수
            </div>
          </div>

          {/* Right: 4 open editorial rows */}
          <div className="lg:col-span-7 flex flex-col justify-between lg:pl-6">
            <div className="space-y-1">
              {REASONS.map((item) => (
                <div
                  key={item.index}
                  className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[44px_1fr] sm:gap-3"
                >
                  <span className="font-mono text-[12.5px] font-semibold text-white tabular-nums">
                    {item.index}
                  </span>
                  <div>
                    <h3 className="text-[15.5px] font-semibold tracking-tight text-[#F2F3F5]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#8A9099]">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[12.5px] text-[#7E848E]">
                수주간 걸리는 데이터 정제와 편향 제거 작업을 NullStock 2.0이 미리 마쳤습니다.
              </p>
              <button
                type="button"
                onClick={onScrollToCatalog}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#7B8FF5] whitespace-nowrap transition-colors hover:text-[#9BA9F8] cursor-pointer"
              >
                검증된 데이터 확인하기
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
