import { useState } from 'react';
import type { EquityPoint, MonthlyReturnRow, WalkForwardFold } from '../data/strategies';

interface BenchmarkChartProps {
  data: EquityPoint[];
  strategyName: string;
  benchmarkName: string;
  height?: number;
}

export function BenchmarkChart({
  data,
  strategyName,
  benchmarkName,
  height = 280,
}: BenchmarkChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const width = 760;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 34;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const allVals = data.flatMap((d) => [d.strategy, d.benchmark]);
  const minVal = Math.floor(Math.min(...allVals) * 0.94);
  const maxVal = Math.ceil(Math.max(...allVals) * 1.04);
  const range = Math.max(1, maxVal - minVal);

  const xPos = (i: number) => padLeft + (i / (data.length - 1)) * innerW;
  const yPos = (v: number) => padTop + (1 - (v - minVal) / range) * innerH;

  const stratPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(d.strategy).toFixed(1)}`)
    .join(' ');
  const benchPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(d.benchmark).toFixed(1)}`)
    .join(' ');
  const areaPath = `${stratPath} L ${xPos(data.length - 1).toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${padLeft} ${(padTop + innerH).toFixed(1)} Z`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(minVal + t * range));
  const xTickIndices = [0, 14, 28, 42, 56, data.length - 1];

  const activePoint = hoverIdx !== null ? data[hoverIdx] : data[data.length - 1];
  const activeIdx = hoverIdx !== null ? hoverIdx : data.length - 1;

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-4 text-[12.5px]">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex items-center gap-2 text-[#E2E8F0]">
            <span className="inline-block h-[2px] w-4 bg-[#3B82F6]" aria-hidden="true" />
            <span className="truncate max-w-[260px]">{strategyName}</span>
          </div>
          <div className="flex items-center gap-2 text-[#8C99AE]">
            <span className="inline-block h-[2px] w-4 border-t border-dashed border-[#64748B]" aria-hidden="true" />
            <span>{benchmarkName}</span>
          </div>
        </div>
        <div className="flex items-center gap-4 font-mono text-[12px] tabular-nums text-[#94A0B4]">
          <span>기준 {activePoint.date}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#F4F5F8]">
            전략 {activePoint.strategy >= 100 ? '+' : ''}
            {(activePoint.strategy - 100).toFixed(1)}%
          </span>
          <span aria-hidden="true">·</span>
          <span>
            지수 {activePoint.benchmark >= 100 ? '+' : ''}
            {(activePoint.benchmark - 100).toFixed(1)}%
          </span>
        </div>
      </div>

      <div className="relative w-full">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-auto w-full select-none overflow-visible"
          role="img"
          aria-label={`${strategyName}와 ${benchmarkName} 누적 수익률 비교 차트`}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="stratAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => {
            const y = yPos(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-[#64748B] font-mono text-[10.5px] tabular-nums"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {xTickIndices.map((idx) => (
            <text
              key={idx}
              x={xPos(idx)}
              y={height - 8}
              textAnchor={idx === 0 ? 'start' : idx === data.length - 1 ? 'end' : 'middle'}
              className="fill-[#64748B] font-mono text-[10.5px] tabular-nums"
            >
              {data[idx].date}
            </text>
          ))}

          <path d={areaPath} fill="url(#stratAreaFill)" />
          <path
            d={benchPath}
            fill="none"
            stroke="#64748B"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <path d={stratPath} fill="none" stroke="#3B82F6" strokeWidth="2.2" />

          <line
            x1={xPos(activeIdx)}
            y1={padTop}
            x2={xPos(activeIdx)}
            y2={padTop + innerH}
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
          <circle
            cx={xPos(activeIdx)}
            cy={yPos(activePoint.benchmark)}
            r="3.2"
            fill="#64748B"
            stroke="#0D1016"
            strokeWidth="1.5"
          />
          <circle
            cx={xPos(activeIdx)}
            cy={yPos(activePoint.strategy)}
            r="4.2"
            fill="#3B82F6"
            stroke="#0D1016"
            strokeWidth="2"
          />

          <rect
            x={padLeft}
            y={padTop}
            width={innerW}
            height={innerH}
            fill="transparent"
            className="cursor-crosshair"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
              setHoverIdx(Math.round(ratio * (data.length - 1)));
            }}
          />
        </svg>
      </div>
    </div>
  );
}

interface DrawdownChartProps {
  data: EquityPoint[];
}

export function DrawdownChart({ data }: DrawdownChartProps) {
  const width = 760;
  const height = 165;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 14;
  const padBottom = 26;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const minDD = Math.min(-10, Math.floor(Math.min(...data.map((d) => d.drawdown)) * 1.15));
  const xPos = (i: number) => padLeft + (i / (data.length - 1)) * innerW;
  const yPos = (v: number) => padTop + (v / minDD) * innerH;

  const linePath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(d.drawdown).toFixed(1)}`)
    .join(' ');
  const fillPath = `${linePath} L ${xPos(data.length - 1).toFixed(1)} ${padTop} L ${padLeft} ${padTop} Z`;

  const ticks = [0, Math.round(minDD / 2), minDD];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full select-none"
      role="img"
      aria-label="최대 낙폭 언더워터 커브"
    >
      <defs>
        <linearGradient id="ddFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.28" />
        </linearGradient>
      </defs>

      {ticks.map((tick) => {
        const y = yPos(tick);
        return (
          <g key={tick}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
            <text
              x={padLeft - 8}
              y={y + 4}
              textAnchor="end"
              className="fill-[#64748B] font-mono text-[10.5px] tabular-nums"
            >
              {tick}%
            </text>
          </g>
        );
      })}

      <path d={fillPath} fill="url(#ddFill)" />
      <path d={linePath} fill="none" stroke="#F43F5E" strokeWidth="1.5" />

      {[0, 24, 48, data.length - 1].map((idx) => (
        <text
          key={idx}
          x={xPos(idx)}
          y={height - 6}
          textAnchor={idx === 0 ? 'start' : idx === data.length - 1 ? 'end' : 'middle'}
          className="fill-[#64748B] font-mono text-[10.5px] tabular-nums"
        >
          {data[idx].date}
        </text>
      ))}
    </svg>
  );
}

interface MonthlyHeatmapProps {
  rows: MonthlyReturnRow[];
}

const MONTH_LABELS = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];

function cellTone(val: number | null): string {
  if (val === null) return 'bg-white/[0.02] text-[#64748B]';
  if (val >= 5) return 'bg-[#10B981]/28 text-[#A7F3D0]';
  if (val >= 2) return 'bg-[#10B981]/16 text-[#D1FAE5]';
  if (val > 0) return 'bg-[#10B981]/8 text-[#CBD5E1]';
  if (val === 0) return 'bg-white/[0.03] text-[#94A0B4]';
  if (val > -2.5) return 'bg-[#F43F5E]/10 text-[#FECDD3]';
  if (val > -5) return 'bg-[#F43F5E]/20 text-[#FECDD3]';
  return 'bg-[#F43F5E]/32 text-white';
}

export function MonthlyHeatmap({ rows }: MonthlyHeatmapProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] border-separate border-spacing-[3px] font-mono text-[11.5px] tabular-nums">
        <thead>
          <tr className="text-[#7E8CA1]">
            <th className="py-1.5 pr-2 text-left font-medium">연도</th>
            {MONTH_LABELS.map((m) => (
              <th key={m} className="py-1.5 text-center font-medium">
                {m}
              </th>
            ))}
            <th className="py-1.5 pl-2 text-right font-medium text-[#CBD5E1]">연간 누적</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.year}>
              <td className="py-1.5 pr-2 font-medium text-[#CBD5E1]">{row.year}</td>
              {row.months.map((val, idx) => (
                <td
                  key={idx}
                  className={`rounded-[3px] px-1 py-2 text-center transition-opacity ${cellTone(val)}`}
                >
                  {val === null ? '—' : `${val > 0 ? '+' : ''}${val.toFixed(1)}`}
                </td>
              ))}
              <td
                className={`py-1.5 pl-2 text-right font-semibold ${
                  row.ytd >= 0 ? 'text-[#34D399]' : 'text-[#FB7185]'
                }`}
              >
                {row.ytd >= 0 ? '+' : ''}
                {row.ytd.toFixed(1)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface WalkForwardBarsProps {
  folds: WalkForwardFold[];
}

export function WalkForwardBars({ folds }: WalkForwardBarsProps) {
  const maxSharpe = 2.0;
  return (
    <div className="space-y-3.5">
      {folds.map((fold) => (
        <div key={fold.period} className="space-y-1.5">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-mono text-[#CBD5E1] tabular-nums">{fold.period}</span>
            <span className="font-mono text-[11.5px] text-[#8C99AE] tabular-nums">
              IS {fold.inSampleSharpe.toFixed(2)} · OOS{' '}
              <span className="text-[#60A5FA] font-medium">{fold.outSampleSharpe.toFixed(2)}</span>
            </span>
          </div>
          <div className="space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-white/[0.06]">
              <div
                className="h-full bg-[#475569]"
                style={{ width: `${Math.min(100, (fold.inSampleSharpe / maxSharpe) * 100)}%` }}
              />
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-white/[0.06]">
              <div
                className="h-full bg-[#3B82F6]"
                style={{ width: `${Math.min(100, (fold.outSampleSharpe / maxSharpe) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      ))}
      <div className="flex items-center gap-5 pt-1 text-[11.5px] text-[#8C99AE]">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-[1px] bg-[#475569]" aria-hidden="true" />
          In-Sample 샤프
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-[1px] bg-[#3B82F6]" aria-hidden="true" />
          Out-of-Sample 검증 샤프
        </span>
      </div>
    </div>
  );
}
