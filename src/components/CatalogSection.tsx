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
    <section id="catalog" className="border-t border-white/[0.07] py-24 md:py-28">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#60A5FA]">전략 카탈로그</p>
            <h2 className="mt-2.5 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.2] tracking-tight text-[#F4F5F8]">
              매번 새로 돌릴 필요 없는 표준화 백테스트 데이터셋
            </h2>
            <p className="mt-3 text-[15.5px] leading-[1.65] text-[#94A0B4]">
              KOSPI·KOSDAQ 대표 팩터 조합을 사전 연산해 두었습니다. 아래 항목을 선택하면 바로 하단 결과 뷰어에서 쉬운 요약과 전문 통계 지표를 확인할 수 있습니다.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <button
              type="button"
              onClick={onOpenFullCatalog}
              className="inline-flex items-center gap-1 text-[13.5px] font-medium text-[#60A5FA] whitespace-nowrap transition-colors hover:text-[#93C5FD] cursor-pointer"
            >
              전체 카탈로그 페이지 열기
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="text-[12.5px] text-[#7E8CA1] tabular-nums whitespace-nowrap">
              전체 3,420건 중 대표 6건 미리보기
            </span>
          </div>
        </div>

        {/* Filter toolbar */}
        <div className="mt-10 flex flex-col gap-4 border-b border-white/[0.08] pb-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-md bg-[#0D1016] p-1 border border-white/[0.07]">
            {CATALOG_FILTERS.map((filter) => {
              const active = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => onFilterChange(filter)}
                  className={`rounded-[4px] px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#94A0B4] hover:text-[#F4F5F8]'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>

          <label className="relative flex w-full items-center lg:w-72">
            <Search
              className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="전략명, 코드, 팩터 검색"
              className="h-10 w-full rounded-md border border-white/[0.09] bg-[#0D1016] pl-9 pr-3 text-[13.5px] text-[#F4F5F8] placeholder:text-[#64748B] transition-colors focus:border-[#3B82F6] focus:outline-none"
            />
          </label>
        </div>

        {/* Data table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/[0.08] text-[12px] font-medium text-[#7E8CA1]">
                <th className="py-3.5 pr-4">전략명 및 유니버스</th>
                <th className="py-3.5 px-3 text-right">연복리 (CAGR)</th>
                <th className="py-3.5 px-3 text-right">샤프 지수</th>
                <th className="py-3.5 px-3 text-right">최대 낙폭 (MDD)</th>
                <th className="py-3.5 px-3 text-right">승률</th>
                <th className="py-3.5 px-3 text-right">제공 포맷</th>
                <th className="py-3.5 pl-4 text-right">상세</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[13.5px]">
              {strategies.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center text-[#8C99AE]">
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
                        isSelected ? 'bg-[#3B82F6]/[0.07]' : 'hover:bg-white/[0.025]'
                      }`}
                    >
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#F4F5F8] group-hover:text-white">
                            {item.name}
                          </span>
                          {isSelected && (
                            <span className="text-[11.5px] font-medium text-[#60A5FA] whitespace-nowrap">
                              · 선택됨
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-[#7E8CA1]">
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
                      <td className="py-4 px-3 text-right font-mono font-medium text-[#34D399] tabular-nums whitespace-nowrap">
                        +{item.cagr.toFixed(1)}%
                      </td>
                      <td className="py-4 px-3 text-right font-mono text-[#E2E8F0] tabular-nums whitespace-nowrap">
                        {item.sharpe.toFixed(2)}
                      </td>
                      <td className="py-4 px-3 text-right font-mono text-[#FB7185] tabular-nums whitespace-nowrap">
                        {item.mdd.toFixed(1)}%
                      </td>
                      <td className="py-4 px-3 text-right font-mono text-[#CBD5E1] tabular-nums whitespace-nowrap">
                        {item.winRate.toFixed(1)}%
                      </td>
                      <td className="py-4 px-3 text-right text-[12px] text-[#8C99AE] whitespace-nowrap">
                        CSV · JSON · XLSX · Parquet
                      </td>
                      <td className="py-4 pl-4 text-right">
                        <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#60A5FA] whitespace-nowrap group-hover:text-[#93C5FD]">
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
    </section>
  );
}
