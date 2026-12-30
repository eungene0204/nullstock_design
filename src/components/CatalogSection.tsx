import { ArrowUpRight, Search } from 'lucide-react';
import {
  CATALOG_FILTERS,
  type CatalogFilter,
  type QuantStrategy,
} from '../data/strategies';

interface CatalogSectionProps {
  strategies: QuantStrategy[];
  activeFilter: CatalogFilter;
  onFilterChange: (filter: CatalogFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedId: string;
  onSelectStrategy: (strategy: QuantStrategy) => void;
  onOpenFullCatalog: () => void;
}

export function CatalogSection({
  strategies,
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  selectedId,
  onSelectStrategy,
  onOpenFullCatalog,
}: CatalogSectionProps) {
  return (
    <section id="catalog" className="bg-[#08090B] py-20 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#7B8FF5]">
              BACKTEST RESULT DATA
            </p>
            <h2 className="mt-2.5 text-[clamp(1.65rem,2.8vw,2.35rem)] font-bold leading-[1.2] tracking-tight text-[#F2F3F5]">
              수천 개의 전략, 미리 검증해 두었습니다. 편하게 가져다 쓰세요.
            </h2>
            <p className="mt-3 text-[15px] leading-[1.65] text-[#8A9099]">
              KOSPI·KOSDAQ의 대표적인 전략들을 꼼꼼히 백테스트해 준비했습니다. 직접 돌려볼 필요 없이 원하는 데이터를 골라 바로 확인하고 내려받으세요.
            </p>
          </div>
          <div className="flex flex-col items-start gap-1.5 md:items-end">
            <button
              type="button"
              onClick={onOpenFullCatalog}
              className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#7B8FF5] whitespace-nowrap transition-colors hover:text-[#9BA9F8] cursor-pointer"
            >
              전체 백테스트 결과 데이터 보기
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="font-mono text-[11.5px] text-[#686E78] tabular-nums whitespace-nowrap">
              3,420건 중 대표 6건 미리보기
            </span>
          </div>
        </div>

        {/* Open hairline table section */}
        <div className="mt-10">
          {/* Filter toolbar */}
          <div className="flex flex-col gap-4 pb-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-5">
              {CATALOG_FILTERS.map((filter) => {
                const active = activeFilter === filter;
                return (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => onFilterChange(filter)}
                    className={`relative pb-1 font-mono text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'text-[#7B8FF5]'
                        : 'text-[#8A9099] hover:text-[#F2F3F5]'
                    }`}
                  >
                    {filter}
                    {active && (
                      <span
                        className="absolute inset-x-0 -bottom-[4px] h-[1.5px] bg-[#3A4FD1]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <label className="relative flex w-full items-center lg:w-64">
              <Search
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#686E78]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="전략명, 코드, 팩터 검색"
                className="h-8 w-full border-b border-white/[0.12] bg-transparent pl-8 pr-2 text-[12.5px] text-[#F2F3F5] placeholder:text-[#686E78] transition-colors focus:border-[#3A4FD1] focus:outline-none"
              />
            </label>
          </div>

          {/* Data table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/[0.08] font-mono text-[10.5px] tracking-[0.03em] text-[#7E848E]">
                  <th className="py-3 pr-4 font-medium">전략명 및 유니버스</th>
                  <th className="py-3 px-3 text-right font-medium">CAGR</th>
                  <th className="py-3 px-3 text-right font-medium">SHARPE</th>
                  <th className="py-3 px-3 text-right font-medium">MDD</th>
                  <th className="py-3 px-3 text-right font-medium">WIN RATE</th>
                  <th className="py-3 px-3 text-right font-medium">FORMAT</th>
                  <th className="py-3 pl-3 text-right font-medium">상세</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-[13px]">
                {strategies.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-14 text-center text-[#8A9099]">
                      검색 조건에 일치하는 전략이 없습니다. 필터를 초기화하거나 자동 파이프라인으로 신규 전략을 요청해 보세요.
                    </td>
                  </tr>
                ) : (
                  strategies.map((item) => {
                    const isSelected = item.id === selectedId;
                    return (
                      <tr
                        key={item.id}
                        onClick={() => onSelectStrategy(item)}
                        className={`group cursor-pointer transition-colors duration-150 ${
                          isSelected ? 'bg-[#3A4FD1]/[0.06]' : 'hover:bg-white/[0.025]'
                        }`}
                      >
                        <td className="py-3.5 pr-4">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-[#F2F3F5] group-hover:text-white">
                              {item.name}
                            </span>
                            {isSelected && (
                              <span className="font-mono text-[11px] font-medium text-[#7B8FF5] whitespace-nowrap">
                                · 선택됨
                              </span>
                            )}
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[#7E848E]">
                            <span className="font-mono tabular-nums">{item.code}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.market}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.rebalance}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.periodLabel}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#34D399] tabular-nums whitespace-nowrap">
                          +{item.cagr.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-[#E5E7EB] tabular-nums whitespace-nowrap">
                          {item.sharpe.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-[#E05252] tabular-nums whitespace-nowrap">
                          {item.mdd.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-[#A1A6AF] tabular-nums whitespace-nowrap">
                          {item.winRate.toFixed(1)}%
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono text-[11px] text-[#8A9099] whitespace-nowrap">
                          CSV · JSON · XLSX · Parquet
                        </td>
                        <td className="py-3.5 pl-3 text-right">
                          <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#7B8FF5] whitespace-nowrap group-hover:text-[#9BA9F8]">
                            결과 보기
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
