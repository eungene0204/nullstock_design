import { useState } from 'react';
import type { EquityPoint, QuantStrategy } from '../data/strategies';

interface MiniSparklineProps {
  data: EquityPoint[];
  width?: number;
  height?: number;
  color?: string;
}

export function MiniSparkline({
  data,
  width = 104,
  height = 30,
  color = '#3B82F6',
}: MiniSparklineProps) {
  const pad = 2;
  const values = data.map((d) => d.strategy);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(1, max - min);

  const path = values
    .map((v, i) => {
      const x = pad + (i / (values.length - 1)) * (width - pad * 2);
      const y = pad + (1 - (v - min) / range) * (height - pad * 2);
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <path d={path} fill="none" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

const COMPARE_COLORS = ['#3B82F6', '#10B981', '#F59E0B'];

interface CompareEquityChartProps {
  strategies: QuantStrategy[];
}

export function CompareEquityChart({ strategies }: CompareEquityChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (strategies.length === 0) return null;

  const width = 760;
  const height = 270;
  const padLeft = 48;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 32;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const len = strategies[0].equityCurve.length;
  const allVals = strategies.flatMap((s) => s.equityCurve.map((p) => p.strategy));
  const minVal = Math.floor(Math.min(...allVals) * 0.94);
  const maxVal = Math.ceil(Math.max(...allVals) * 1.04);
  const range = Math.max(1, maxVal - minVal);

  const xPos = (i: number) => padLeft + (i / (len - 1)) * innerW;
  const yPos = (v: number) => padTop + (1 - (v - minVal) / range) * innerH;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(minVal + t * range));
  const activeIdx = hoverIdx !== null ? hoverIdx : len - 1;
  const activeDate = strategies[0].equityCurve[activeIdx]?.date ?? '';

  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-[12px]">
        <div className="flex flex-wrap items-center gap-4">
          {strategies.map((s, idx) => (
            <div key={s.id} className="flex items-center gap-2 text-[#CBD5E1]">
              <span
                className="inline-block h-[2px] w-4"
                style={{ backgroundColor: COMPARE_COLORS[idx % COMPARE_COLORS.length] }}
                aria-hidden="true"
              />
              <span className="truncate max-w-[200px]">{s.name}</span>
              <span className="font-mono text-[#F4F5F8] tabular-nums">
                +{(s.equityCurve[activeIdx].strategy - 100).toFixed(1)}%
              </span>
            </div>
          ))}
        </div>
        <span className="font-mono text-[#7E8CA1] tabular-nums">기준 {activeDate}</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full select-none"
        role="img"
        aria-label="선택된 전략 누적 수익률 비교 차트"
        onMouseLeave={() => setHoverIdx(null)}
      >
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

        {[0, 14, 28, 42, 56, len - 1].map((idx) => (
          <text
            key={idx}
            x={xPos(idx)}
            y={height - 8}
            textAnchor={idx === 0 ? 'start' : idx === len - 1 ? 'end' : 'middle'}
            className="fill-[#64748B] font-mono text-[10.5px] tabular-nums"
          >
            {strategies[0].equityCurve[idx].date}
          </text>
        ))}

        {strategies.map((s, idx) => {
          const color = COMPARE_COLORS[idx % COMPARE_COLORS.length];
          const path = s.equityCurve
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(p.strategy).toFixed(1)}`)
            .join(' ');
          return (
            <g key={s.id}>
              <path d={path} fill="none" stroke={color} strokeWidth="2" />
              <circle
                cx={xPos(activeIdx)}
                cy={yPos(s.equityCurve[activeIdx].strategy)}
                r="3.8"
                fill={color}
                stroke="#0D1016"
                strokeWidth="1.5"
              />
            </g>
          );
        })}

        <line
          x1={xPos(activeIdx)}
          y1={padTop}
          x2={xPos(activeIdx)}
          y2={padTop + innerH}
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1"
          strokeDasharray="2 3"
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
            setHoverIdx(Math.round(ratio * (len - 1)));
          }}
        />
      </svg>
    </div>
  );
}
