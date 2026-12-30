import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  REBALANCE_OPTIONS,
  type FactorCategory,
  type MarketScope,
  type QuantStrategy,
  type RebalanceOption,
} from '../data/strategies';
import { MiniSparkline } from '../components/StrategySparkline';
import { StrategyDetailDrawer } from '../components/StrategyDetailDrawer';
import { CompareModal } from '../components/CompareModal';

interface CatalogPageProps {
  strategies: QuantStrategy[];
  onGoHome: () => void;
  onOpenRequest: (prefill?: string) => void;
  onNotify: (message: string) => void;
}

type SortKey = 'downloads' | 'cagr' | 'sharpe' | 'mdd' | 'updatedAt';
type ViewLayout = 'table' | 'grid';

const MARKET_OPTIONS: ('전체' | MarketScope)[] = ['전체', 'KOSPI', 'KOSDAQ', 'KOSPI+KOSDAQ'];
const FACTOR_OPTIONS: ('전체' | FactorCategory)[] = ['전체', '밸류', '모멘텀', '퀄리티', '멀티팩터'];
const SHARPE_OPTIONS = [
  { label: '전체', value: 0 },
  { label: '1.1 이상', value: 1.1 },
  { label: '1.25 이상', value: 1.25 },
  { label: '1.4 이상', value: 1.4 },
];
const MDD_OPTIONS = [
  { label: '전체', value: -100 },
  { label: '-20% 이내', value: -20 },
  { label: '-16% 이내', value: -16 },
];

export function CatalogPage({
  strategies,
  onGoHome,
  onOpenRequest,
  onNotify,
}: CatalogPageProps) {
  const [search, setSearch] = useState('');
  const [market, setMarket] = useState<'전체' | MarketScope>('전체');
  const [factor, setFactor] = useState<'전체' | FactorCategory>('전체');
  const [rebalance, setRebalance] = useState<RebalanceOption>('전체');
  const [minSharpe, setMinSharpe] = useState(0);
  const [maxMdd, setMaxMdd] = useState(-100);
  const [sortKey, setSortKey] = useState<SortKey>('downloads');
  const [layout, setLayout] = useState<ViewLayout>('table');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [activeStrategy, setActiveStrategy] = useState<QuantStrategy | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const hasActiveFilter =
    search.trim() !== '' ||
    market !== '전체' ||
    factor !== '전체' ||
    rebalance !== '전체' ||
    minSharpe > 0 ||
    maxMdd > -100;

  const resetFilters = () => {
    setSearch('');
    setMarket('전체');
    setFactor('전체');
    setRebalance('전체');
    setMinSharpe(0);
    setMaxMdd(-100);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = strategies.filter((s) => {
      if (market !== '전체') {
        if (market === 'KOSPI' && s.market !== 'KOSPI' && s.market !== 'KOSPI+KOSDAQ') return false;
        if (market === 'KOSDAQ' && s.market !== 'KOSDAQ' && s.market !== 'KOSPI+KOSDAQ') return false;
        if (market === 'KOSPI+KOSDAQ' && s.market !== 'KOSPI+KOSDAQ') return false;
      }
      if (factor !== '전체' && s.category !== factor) return false;
      if (rebalance !== '전체' && s.rebalance !== rebalance) return false;
      if (s.sharpe < minSharpe) return false;
      if (s.mdd < maxMdd) return false;
      if (q) {
        const hay = `${s.name} ${s.englishName} ${s.code} ${s.market} ${s.category} ${s.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortKey === 'cagr') return b.cagr - a.cagr;
      if (sortKey === 'sharpe') return b.sharpe - a.sharpe;
      if (sortKey === 'mdd') return b.mdd - a.mdd; // less negative first
      if (sortKey === 'updatedAt') return b.updatedAt.localeCompare(a.updatedAt);
      return b.downloads - a.downloads;
    });
  }, [strategies, search, market, factor, rebalance, minSharpe, maxMdd, sortKey]);

  const compareStrategies = useMemo(
    () => compareIds.map((id) => strategies.find((s) => s.id === id)).filter((s): s is QuantStrategy => Boolean(s)),
    [compareIds, strategies]
  );

  const toggleCompare = (strategy: QuantStrategy) => {
    setCompareIds((prev) => {
      if (prev.includes(strategy.id)) {
        return prev.filter((id) => id !== strategy.id);
      }
      if (prev.length >= 3) {
        onNotify('동시 비교는 최대 3개 전략까지 선택할 수 있습니다.');
        return prev;
      }
      return [...prev, strategy.id];
    });
  };

  const avgCagr =
    filtered.length > 0
      ? (filtered.reduce((acc, s) => acc + s.cagr, 0) / filtered.length).toFixed(1)
      : '0.0';
  const avgSharpe =
    filtered.length > 0
      ? (filtered.reduce((acc, s) => acc + s.sharpe, 0) / filtered.length).toFixed(2)
      : '0.00';

  const filterPanel = (
    <div className="space-y-7">
      <div>
        <h3 className="text-[12px] font-semibold text-[#94A0B4]">시장 유니버스</h3>
        <div className="mt-2.5 flex flex-col gap-1">
          {MARKET_OPTIONS.map((opt) => {
            const active = market === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setMarket(opt)}
                className={`flex h-9 items-center justify-between rounded-[4px] px-3 text-left text-[13px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2563EB]/18 font-medium text-[#93C5FD]'
                    : 'text-[#A8B4C6] hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <span>{opt === 'KOSPI+KOSDAQ' ? 'KOSPI · KOSDAQ 통합' : opt}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/[0.07] pt-6">
        <h3 className="text-[12px] font-semibold text-[#94A0B4]">팩터 유형</h3>
        <div className="mt-2.5 flex flex-col gap-1">
          {FACTOR_OPTIONS.map((opt) => {
            const active = factor === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setFactor(opt)}
                className={`flex h-9 items-center justify-between rounded-[4px] px-3 text-left text-[13px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2563EB]/18 font-medium text-[#93C5FD]'
                    : 'text-[#A8B4C6] hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <span>{opt}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/[0.07] pt-6">
        <h3 className="text-[12px] font-semibold text-[#94A0B4]">리밸런싱 주기</h3>
        <div className="mt-2.5 flex flex-col gap-1">
          {REBALANCE_OPTIONS.map((opt) => {
            const active = rebalance === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setRebalance(opt)}
                className={`flex h-9 items-center justify-between rounded-[4px] px-3 text-left text-[13px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2563EB]/18 font-medium text-[#93C5FD]'
                    : 'text-[#A8B4C6] hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <span>{opt}</span>
                {active && <span className="h-1.5 w-1.5 rounded-full bg-[#3B82F6]" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/[0.07] pt-6">
        <h3 className="text-[12px] font-semibold text-[#94A0B4]">최소 샤프 지수</h3>
        <div className="mt-2.5 grid grid-cols-2 gap-1.5">
          {SHARPE_OPTIONS.map((opt) => {
            const active = minSharpe === opt.value;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => setMinSharpe(opt.value)}
                className={`h-8 rounded-[4px] border text-[12px] font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#3B82F6] bg-[#2563EB]/20 text-white'
                    : 'border-white/[0.08] text-[#94A0B4] hover:border-white/[0.2] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/[0.07] pt-6">
        <h3 className="text-[12px] font-semibold text-[#94A0B4]">최대 낙폭 (MDD) 기준</h3>
        <div className="mt-2.5 flex flex-col gap-1">
          {MDD_OPTIONS.map((opt) => {
            const active = maxMdd === opt.value;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => setMaxMdd(opt.value)}
                className={`flex h-8 items-center justify-between rounded-[4px] px-3 text-left text-[12.5px] transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#2563EB]/18 font-medium text-[#93C5FD]'
                    : 'text-[#A8B4C6] hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {hasActiveFilter && (
        <button
          type="button"
          onClick={resetFilters}
          className="h-9 w-full rounded-md border border-white/[0.12] text-[12.5px] font-medium text-[#CBD5E1] transition-colors hover:border-white/[0.25] hover:text-white cursor-pointer"
        >
          필터 초기화
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#07080B] pt-16 text-[#F4F5F8]">
      {/* Header Band */}
      <div className="border-b border-white/[0.08] bg-[#0A0C11]">
        <div className="mx-auto max-w-[1280px] px-6 py-10 md:py-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-[12.5px] text-[#7E8CA1]">
                <button
                  type="button"
                  onClick={onGoHome}
                  className="transition-colors hover:text-[#F4F5F8] cursor-pointer"
                >
                  NullStock 2.0
                </button>
                <span aria-hidden="true">/</span>
                <span className="text-[#CBD5E1]">전략 카탈로그</span>
              </div>
              <h1 className="mt-3 text-[clamp(1.85rem,3vw,2.6rem)] font-bold leading-[1.18] tracking-tight text-[#F4F5F8]">
                사전 연산 전략 카탈로그
              </h1>
              <p className="mt-2.5 text-[15px] leading-[1.65] text-[#94A0B4]">
                KOSPI·KOSDAQ 편향 통제 백테스트 데이터셋을 조건별로 탐색하고 최대 3개까지 나란히 비교하세요. 항목을 클릭하면 Easy·Pro 상세 결과와 CSV·JSON·Excel·Parquet 다운로드 패널이 열립니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-8 border-t border-white/[0.08] pt-5 lg:border-t-0 lg:pt-0">
              <div>
                <p className="text-[11.5px] text-[#7E8CA1]">전체 데이터셋</p>
                <p className="mt-1 font-mono text-[20px] font-semibold text-[#F4F5F8] tabular-nums">
                  3,420+
                </p>
              </div>
              <div>
                <p className="text-[11.5px] text-[#7E8CA1]">조건 일치 평균 CAGR</p>
                <p className="mt-1 font-mono text-[20px] font-semibold text-[#34D399] tabular-nums">
                  +{avgCagr}%
                </p>
              </div>
              <div>
                <p className="text-[11.5px] text-[#7E8CA1]">조건 일치 평균 샤프</p>
                <p className="mt-1 font-mono text-[20px] font-semibold text-[#F4F5F8] tabular-nums">
                  {avgSharpe}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="mx-auto max-w-[1280px] px-6 py-8 md:py-10">
        {/* Search & Toolbar */}
        <div className="flex flex-col gap-3 border-b border-white/[0.08] pb-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 items-center gap-3">
            <label className="relative flex w-full max-w-md items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="전략명, 영문명, 코드(NS-...), 팩터 태그 검색"
                className="h-10 w-full rounded-md border border-white/[0.1] bg-[#0D1016] pl-9 pr-9 text-[13.5px] text-[#F4F5F8] placeholder:text-[#64748B] focus:border-[#3B82F6] focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="검색어 지우기"
                  className="absolute right-2.5 text-[#7E8CA1] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>

            <button
              type="button"
              onClick={() => setMobileFilterOpen((prev) => !prev)}
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#0D1016] px-3 text-[13px] font-medium text-[#CBD5E1] lg:hidden cursor-pointer whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              필터
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[12.5px] text-[#7E8CA1] tabular-nums whitespace-nowrap">
              {filtered.length}개 전략 표시 중 · 대표 큐레이션
            </span>

            <label className="sr-only" htmlFor="catalog-sort">
              정렬 기준
            </label>
            <select
              id="catalog-sort"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="h-10 rounded-md border border-white/[0.1] bg-[#0D1016] px-3 text-[13px] text-[#E2E8F0] focus:border-[#3B82F6] focus:outline-none cursor-pointer"
            >
              <option value="downloads">인기 다운로드순</option>
              <option value="cagr">연복리 (CAGR) 높은순</option>
              <option value="sharpe">샤프 지수 높은순</option>
              <option value="mdd">최대 낙폭 낮은순</option>
              <option value="updatedAt">최신 업데이트순</option>
            </select>

            <div
              role="group"
              aria-label="보기 방식"
              className="inline-flex h-10 items-center rounded-md border border-white/[0.1] bg-[#0D1016] p-1"
            >
              <button
                type="button"
                onClick={() => setLayout('table')}
                aria-label="테이블 뷰"
                aria-pressed={layout === 'table'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-[4px] transition-colors cursor-pointer ${
                  layout === 'table' ? 'bg-[#2563EB] text-white' : 'text-[#8C99AE] hover:text-white'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setLayout('grid')}
                aria-label="카드 그리드 뷰"
                aria-pressed={layout === 'grid'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-[4px] transition-colors cursor-pointer ${
                  layout === 'grid' ? 'bg-[#2563EB] text-white' : 'text-[#8C99AE] hover:text-white'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile filter collapsible */}
        {mobileFilterOpen && (
          <div className="mt-4 rounded-lg border border-white/[0.08] bg-[#0D1016] p-5 lg:hidden">
            {filterPanel}
          </div>
        )}

        {/* Two-column workspace */}
        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[232px_1fr]">
          {/* Left Filter Rail */}
          <aside aria-label="전략 필터" className="hidden lg:block">
            <div className="sticky top-24">
              {filterPanel}
              <div className="mt-8 border-t border-white/[0.07] pt-6">
                <p className="text-[12.5px] leading-[1.6] text-[#7E8CA1]">
                  원하는 조건 조합이 카탈로그에 없나요?
                </p>
                <button
                  type="button"
                  onClick={() => onOpenRequest(search.trim() || undefined)}
                  className="mt-2.5 inline-flex items-center gap-1 text-[13px] font-medium text-[#60A5FA] transition-colors hover:text-[#93C5FD] cursor-pointer"
                >
                  신규 전략 자동 요청
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </aside>

          {/* Main Results */}
          <div className="min-w-0">
            {filtered.length === 0 ? (
              <div className="rounded-lg border border-white/[0.08] bg-[#0D1016] px-6 py-20 text-center">
                <h2 className="text-[18px] font-semibold text-[#F4F5F8]">
                  조건에 맞는 전략이 없습니다
                </h2>
                <p className="mx-auto mt-2 max-w-md text-[14px] leading-[1.6] text-[#8C99AE]">
                  필터를 완화해 다시 탐색하거나, 현재 검색어 그대로 자동 백테스트 파이프라인에 신규 전략을 요청해 공용 카탈로그에 추가할 수 있습니다.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="h-10 rounded-md border border-white/[0.14] px-4 text-[13.5px] font-medium text-[#E2E8F0] hover:border-white/[0.28] cursor-pointer"
                  >
                    필터 초기화
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRequest(search.trim() || undefined)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#2563EB] px-5 text-[13.5px] font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
                  >
                    이 조건으로 전략 요청하기
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : layout === 'table' ? (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[840px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-[12px] font-medium text-[#7E8CA1]">
                      <th className="w-10 py-3 pr-2">
                        <span className="sr-only">비교 선택</span>
                      </th>
                      <th className="py-3 pr-4">전략명 및 스펙</th>
                      <th className="py-3 px-3 text-center">6년 추이</th>
                      <th className="py-3 px-3 text-right">연복리</th>
                      <th className="py-3 px-3 text-right">샤프</th>
                      <th className="py-3 px-3 text-right">MDD</th>
                      <th className="py-3 px-3 text-right">승률</th>
                      <th className="py-3 px-3 text-right">다운로드</th>
                      <th className="py-3 pl-3 text-right">보기</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-[13.5px]">
                    {filtered.map((item) => {
                      const checked = compareIds.includes(item.id);
                      return (
                        <tr
                          key={item.id}
                          onClick={() => setActiveStrategy(item)}
                          className={`group cursor-pointer transition-colors duration-150 ${
                            checked ? 'bg-[#3B82F6]/[0.07]' : 'hover:bg-white/[0.025]'
                          }`}
                        >
                          <td
                            className="py-4 pr-2"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleCompare(item)}
                              aria-label={`${item.name} 비교 선택`}
                              className="h-4 w-4 rounded-[3px] border border-white/[0.2] bg-[#07080B] accent-[#2563EB] cursor-pointer"
                            />
                          </td>
                          <td className="py-4 pr-4">
                            <div className="font-semibold text-[#F4F5F8] group-hover:text-white">
                              {item.name}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] text-[#7E8CA1]">
                              <span className="font-mono tabular-nums">{item.code}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.market}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.category}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.rebalance}</span>
                            </div>
                          </td>
                          <td className="py-4 px-3">
                            <div className="flex justify-center">
                              <MiniSparkline data={item.equityCurve} />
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
                          <td className="py-4 px-3 text-right font-mono text-[#8C99AE] tabular-nums whitespace-nowrap">
                            {item.downloads.toLocaleString('ko-KR')}
                          </td>
                          <td className="py-4 pl-3 text-right">
                            <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#60A5FA] whitespace-nowrap group-hover:text-[#93C5FD]">
                              열기
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {filtered.map((item) => {
                  const checked = compareIds.includes(item.id);
                  return (
                    <article
                      key={item.id}
                      onClick={() => setActiveStrategy(item)}
                      className={`group flex cursor-pointer flex-col justify-between rounded-lg border p-6 transition-colors duration-150 ${
                        checked
                          ? 'border-[#3B82F6]/60 bg-[#3B82F6]/[0.05]'
                          : 'border-white/[0.08] bg-[#0D1016] hover:border-white/[0.18]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#7E8CA1]">
                            <span className="font-mono text-[#A1AEC2] tabular-nums">{item.code}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.market}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.category}</span>
                          </div>
                          <MiniSparkline data={item.equityCurve} width={88} height={24} />
                        </div>

                        <h2 className="mt-2.5 text-[16.5px] font-semibold leading-snug text-[#F4F5F8] group-hover:text-white">
                          {item.name}
                        </h2>
                        <p className="mt-2 line-clamp-2 text-[13.5px] leading-[1.6] text-[#94A0B4]">
                          {item.easySummary.headline}
                        </p>
                      </div>

                      <div className="mt-6">
                        <div className="grid grid-cols-3 gap-4 border-y border-white/[0.07] py-3.5 font-mono tabular-nums">
                          <div>
                            <p className="font-sans text-[11px] text-[#7E8CA1]">CAGR</p>
                            <p className="mt-0.5 text-[15px] font-semibold text-[#34D399]">
                              +{item.cagr.toFixed(1)}%
                            </p>
                          </div>
                          <div>
                            <p className="font-sans text-[11px] text-[#7E8CA1]">Sharpe</p>
                            <p className="mt-0.5 text-[15px] font-semibold text-[#F4F5F8]">
                              {item.sharpe.toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <p className="font-sans text-[11px] text-[#7E8CA1]">MDD</p>
                            <p className="mt-0.5 text-[15px] font-semibold text-[#FB7185]">
                              {item.mdd.toFixed(1)}%
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between text-[12.5px]">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCompare(item);
                            }}
                            className={`font-medium transition-colors cursor-pointer ${
                              checked ? 'text-[#93C5FD]' : 'text-[#8C99AE] hover:text-white'
                            }`}
                          >
                            {checked ? '비교함 담김 ✓' : '비교함 담기'}
                          </button>

                          <span className="inline-flex items-center gap-1 font-medium text-[#60A5FA] group-hover:text-[#93C5FD]">
                            상세 · 다운로드
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Bottom request prompt */}
            <div className="mt-12 flex flex-col justify-between gap-4 border-t border-white/[0.08] pt-8 sm:flex-row sm:items-center">
              <div>
                <p className="text-[14.5px] font-medium text-[#E2E8F0]">
                  목록에 없는 전략 조합이 필요하신가요?
                </p>
                <p className="mt-1 text-[13px] text-[#7E8CA1]">
                  한 번 요청하면 편향 통제 연산 후 공용 카탈로그에 자동 공개되고 이메일로 알려드립니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenRequest(search.trim() || undefined)}
                className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#2563EB] px-4 text-[13.5px] font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#3B82F6] cursor-pointer"
              >
                신규 전략 요청하기
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Sticky Comparison Bar */}
      {compareStrategies.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/[0.12] bg-[#0D1016]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-6 py-3">
            <div className="flex flex-wrap items-center gap-3 text-[12.5px]">
              <span className="font-medium text-[#CBD5E1] whitespace-nowrap">
                비교 선택 ({compareStrategies.length}/3)
              </span>
              <span className="text-[#475569]" aria-hidden="true">|</span>
              {compareStrategies.map((s) => (
                <span key={s.id} className="inline-flex items-center gap-1.5 text-[#E2E8F0]">
                  <span className="max-w-[140px] truncate">{s.name}</span>
                  <button
                    type="button"
                    onClick={() => toggleCompare(s)}
                    aria-label={`${s.name} 제거`}
                    className="text-[#7E8CA1] hover:text-white cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setCompareIds([])}
                className="text-[12.5px] text-[#8C99AE] hover:text-white cursor-pointer"
              >
                비우기
              </button>
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex h-9 items-center rounded-md bg-[#2563EB] px-4 text-[13px] font-medium text-white whitespace-nowrap hover:bg-[#3B82F6] cursor-pointer"
              >
                나란히 비교하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Slide-Over Drawer */}
      <StrategyDetailDrawer
        strategy={activeStrategy}
        onClose={() => setActiveStrategy(null)}
        onNotify={onNotify}
        isCompared={activeStrategy ? compareIds.includes(activeStrategy.id) : false}
        onToggleCompare={toggleCompare}
      />

      {/* Side-by-Side Comparison Modal */}
      <CompareModal
        open={compareOpen}
        strategies={compareStrategies}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => setCompareIds((prev) => prev.filter((item) => item !== id))}
        onOpenDetail={(s) => setActiveStrategy(s)}
      />
    </div>
  );
}
