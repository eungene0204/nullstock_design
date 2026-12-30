import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { buildExportSnippet, type QuantStrategy } from '../data/strategies';

type ExportFormat = 'CSV' | 'JSON' | 'Excel' | 'Parquet';

interface ExportSectionProps {
  strategy: QuantStrategy;
  onNotify: (message: string) => void;
}

const FORMAT_META: Record<
  ExportFormat,
  { label: string; subtitle: string; useCase: string; ext: string; mime: string }
> = {
  CSV: {
    label: 'CSV',
    subtitle: 'UTF-8 범용 시계열·체결 테이블',
    useCase: '리서치 노트, 구글 시트, 간단한 통계 분석',
    ext: 'csv',
    mime: 'text/csv;charset=utf-8',
  },
  JSON: {
    label: 'JSON',
    subtitle: '구조화된 요약 지표 및 메타 스키마',
    useCase: 'AI·LLM RAG 파이프라인, 웹 서비스·봇 연동',
    ext: 'json',
    mime: 'application/json;charset=utf-8',
  },
  Excel: {
    label: 'Excel',
    subtitle: '4개 시트 리포트 구조 (요약·히트맵·추이·체결)',
    useCase: '사내 보고서, 콘텐츠 제작, 투자위원회 공유',
    ext: 'csv',
    mime: 'text/csv;charset=utf-8',
  },
  Parquet: {
    label: 'Parquet',
    subtitle: 'Columnar 압축 포맷 (Snappy · PyArrow/DuckDB)',
    useCase: '대규모 멀티전략 연구, 기관 시스템 파이프라인',
    ext: 'py',
    mime: 'text/plain;charset=utf-8',
  },
};

const BIAS_CONTROLS = [
  {
    title: '생존 편향 제거 (Survivorship-Free)',
    desc: '2010년 이후 상장폐지·합병·인적분할된 KOSPI·KOSDAQ 종목을 당시 시점 그대로 유니버스에 포함합니다.',
  },
  {
    title: '미래 참조 차단 (Point-in-Time)',
    desc: '재무제표는 결산 기준일이 아닌 DART 실제 공시 완료일 익일부터만 팩터 계산에 반영합니다.',
  },
  {
    title: '현실적 거래 비용 반영',
    desc: '매매 수수료, 연도별 증권거래세, 거래대금 기반 보수적 슬리피지(기본 25bps)를 일괄 차감합니다.',
  },
  {
    title: '수정주가 및 권리락 보정',
    desc: '액면분할·무상증자·배당락·유상증자 권리락을 반영한 총수익 지수 기준으로 수익률을 산출합니다.',
  },
];

export function ExportSection({ strategy, onNotify }: ExportSectionProps) {
  const [format, setFormat] = useState<ExportFormat>('Parquet');
  const [copied, setCopied] = useState(false);

  const snippet = buildExportSnippet(strategy, format);
  const meta = FORMAT_META[format];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      onNotify(`${format} 미리보기 스키마를 클립보드에 복사했습니다.`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('브라우저 권한으로 인해 자동 복사에 실패했습니다.');
    }
  };

  const handleDownload = () => {
    let content = snippet;
    let filename = `${strategy.code.toLowerCase()}_${format.toLowerCase()}.${meta.ext}`;

    if (format === 'CSV' || format === 'Excel') {
      const bom = '\uFEFF';
      const header = 'date,strategy_code,portfolio_nav,benchmark_nav,drawdown_pct';
      const rows = strategy.equityCurve
        .map(
          (pt) =>
            `${pt.date},${strategy.code},${pt.strategy.toFixed(2)},${pt.benchmark.toFixed(2)},${pt.drawdown.toFixed(2)}`
        )
        .join('\n');
      content = `${bom}${header}\n${rows}\n`;
      if (format === 'Excel') {
        filename = `${strategy.code.toLowerCase()}_excel_ready.csv`;
      }
    } else if (format === 'JSON') {
      content = JSON.stringify(
        {
          dataset_id: strategy.code,
          name: strategy.name,
          market: strategy.market,
          period: strategy.periodLabel,
          metrics: {
            cagr: strategy.cagr,
            sharpe: strategy.sharpe,
            sortino: strategy.sortino,
            calmar: strategy.calmar,
            mdd: strategy.mdd,
            winRate: strategy.winRate,
          },
          equity_curve: strategy.equityCurve,
          trades: strategy.trades,
        },
        null,
        2
      );
    } else {
      filename = `${strategy.code.toLowerCase()}_parquet_loader.py`;
    }

    const blob = new Blob([content], { type: meta.mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    onNotify(
      format === 'Parquet'
        ? `${strategy.code} Parquet 로더 스크립트 및 스키마를 내려받았습니다.`
        : `${strategy.code} 샘플 ${format} 파일을 내려받았습니다.`
    );
  };

  return (
    <section id="export" className="border-t border-white/[0.07] bg-[#0A0C11] py-24 md:py-28">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="max-w-2xl">
          <p className="text-[13px] font-medium text-[#60A5FA]">다중 포맷 내보내기 · 편향 통제 인프라</p>
          <h2 className="mt-2.5 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.2] tracking-tight text-[#F4F5F8]">
            리서치부터 AI 파이프라인까지, 필요한 포맷으로 바로 내려받으세요
          </h2>
          <p className="mt-3 text-[15.5px] leading-[1.65] text-[#94A0B4]">
            현재 선택된 <span className="text-[#E2E8F0] font-medium">{strategy.name}</span> 데이터셋의 실제 출력 구조를 포맷별로 미리 확인하고 샘플 파일을 즉시 내려받을 수 있습니다.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Interactive multi-format preview */}
          <div className="lg:col-span-7 flex flex-col overflow-hidden rounded-lg border border-white/[0.08] bg-[#0D1016]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-5 py-3.5">
              <div className="flex items-center gap-1" role="tablist" aria-label="내보내기 포맷 선택">
                {(['CSV', 'JSON', 'Excel', 'Parquet'] as ExportFormat[]).map((fmt) => {
                  const active = format === fmt;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFormat(fmt)}
                      className={`rounded-[4px] px-3 py-1.5 font-mono text-[12.5px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#2563EB] text-white'
                          : 'text-[#8C99AE] hover:text-[#F4F5F8]'
                      }`}
                    >
                      {fmt}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-white/[0.1] px-2.5 text-[12px] text-[#CBD5E1] transition-colors hover:border-white/[0.24] hover:text-white cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[#34D399]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? '복사됨' : '복사'}
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex h-8 items-center gap-1.5 rounded-[4px] bg-white px-3 text-[12px] font-semibold text-[#07080B] transition-colors hover:bg-[#E2E8F0] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  샘플 다운로드
                </button>
              </div>
            </div>

            <div className="border-b border-white/[0.06] bg-[#080A0E] px-5 py-3 text-[12.5px] text-[#94A0B4]">
              <span className="font-medium text-[#E2E8F0]">{meta.subtitle}</span>
              <span className="mx-2 text-[#475569]" aria-hidden="true">·</span>
              <span>추천 활용: {meta.useCase}</span>
            </div>

            <pre className="flex-1 overflow-x-auto bg-[#07080B] p-5 font-mono text-[12.5px] leading-[1.7] text-[#CBD5E1]">
              <code>{snippet}</code>
            </pre>
          </div>

          {/* Right column: layered architecture visual + bias-control spec */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="relative overflow-hidden rounded-lg border border-white/[0.08] bg-[#07080B] aspect-[16/9]">
              <img
                src="/src/assets/images/dataset_layer_architecture_1798610040365.jpg"
                alt="NullStock 편향 통제 데이터셋 레이어 구조"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07080B]/85 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="font-mono text-[11.5px] text-[#CBD5E1] tabular-nums">
                  Point-in-Time · 2010–2025 KRX 정합성 검증 엔진
                </p>
              </div>
            </div>

            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {BIAS_CONTROLS.map((item) => (
                <div key={item.title} className="py-3.5">
                  <h3 className="text-[14px] font-semibold text-[#F4F5F8]">{item.title}</h3>
                  <p className="mt-1 text-[13px] leading-[1.58] text-[#8C99AE]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
