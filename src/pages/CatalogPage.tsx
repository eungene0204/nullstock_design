import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  LayoutGrid,
  List,
  RotateCcw,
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
import { CompareModal } from '../components/CompareModal';
import { FormatDownloadButton } from '../components/FormatDownloadMenu';

interface CatalogPageProps {
  strategies: QuantStrategy[];
  initialSearch?: string;
  compareIds: string[];
  onToggleCompare: (strategy: QuantStrategy) => void;
  onClearCompare: () => void;
  onOpenStrategy: (strategy: QuantStrategy) => void;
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
  initialSearch = '',
  compareIds,
  onToggleCompare,
  onClearCompare,
  onOpenStrategy,
  onGoHome,
  onOpenRequest,
  onNotify,
}: CatalogPageProps) {
  const [search, setSearch] = useState(initialSearch);
  const [market, setMarket] = useState<'전체' | MarketScope>('전체');
  const [factor, setFactor] = useState<'전체' | FactorCategory>('전체');
  const [rebalance, setRebalance] = useState<RebalanceOption>('전체');
  const [minSharpe, setMinSharpe] = useState(0);
  const [maxMdd, setMaxMdd] = useState(-100);
  const [sortKey, setSortKey] = useState<SortKey>('downloads');
  const [layout, setLayout] = useState<ViewLayout>('table');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  useEffect(() => {
    if (initialSearch) setSearch(initialSearch);
  }, [initialSearch]);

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

  const matchesMarket = (s: QuantStrategy, target: '전체' | MarketScope) => {
    if (target === '전체') return true;
    if (target === 'KOSPI') return s.market === 'KOSPI' || s.market === 'KOSPI+KOSDAQ';
    if (target === 'KOSDAQ') return s.market === 'KOSDAQ' || s.market === 'KOSPI+KOSDAQ';
    return s.market === 'KOSPI+KOSDAQ';
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = strategies.filter((s) => {
      if (!matchesMarket(s, market)) return false;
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
      if (sortKey === 'mdd') return b.mdd - a.mdd;
      if (sortKey === 'updatedAt') return b.updatedAt.localeCompare(a.updatedAt);
      return b.downloads - a.downloads;
    });
  }, [strategies, search, market, factor, rebalance, minSharpe, maxMdd, sortKey]);

  const compareStrategies = useMemo(
    () =>
      compareIds
        .map((id) => strategies.find((s) => s.id === id))
        .filter((s): s is QuantStrategy => Boolean(s)),
    [compareIds, strategies]
  );

  const avgCagr =
    filtered.length > 0
      ? (filtered.reduce((acc, s) => acc + s.cagr, 0) / filtered.length).toFixed(1)
      : '0.0';
  const avgSharpe =
    filtered.length > 0
      ? (filtered.reduce((acc, s) => acc + s.sharpe, 0) / filtered.length).toFixed(2)
      : '0.00';

  const activeFilterCount =
    (market !== '전체' ? 1 : 0) +
    (factor !== '전체' ? 1 : 0) +
    (rebalance !== '전체' ? 1 : 0) +
    (minSharpe > 0 ? 1 : 0) +
    (maxMdd > -100 ? 1 : 0);

  const facetCounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const matchesSearch = (s: QuantStrategy) => {
      if (!q) return true;
      const hay = `${s.name} ${s.englishName} ${s.code} ${s.market} ${s.category} ${s.tags.join(' ')}`.toLowerCase();
      return hay.includes(q);
    };

    const markets: Record<string, number> = {};
    for (const opt of MARKET_OPTIONS) {
      markets[opt] = strategies.filter(
        (s) =>
          matchesSearch(s) &&
          matchesMarket(s, opt) &&
          (factor === '전체' || s.category === factor) &&
          (rebalance === '전체' || s.rebalance === rebalance) &&
          s.sharpe >= minSharpe &&
          s.mdd >= maxMdd
      ).length;
    }

    const factors: Record<string, number> = {};
    for (const opt of FACTOR_OPTIONS) {
      factors[opt] = strategies.filter(
        (s) =>
          matchesSearch(s) &&
          matchesMarket(s, market) &&
          (opt === '전체' || s.category === opt) &&
          (rebalance === '전체' || s.rebalance === rebalance) &&
          s.sharpe >= minSharpe &&
          s.mdd >= maxMdd
      ).length;
    }

    const mdds: Record<number, number> = {};
    for (const opt of MDD_OPTIONS) {
      mdds[opt.value] = strategies.filter(
        (s) =>
          matchesSearch(s) &&
          matchesMarket(s, market) &&
          (factor === '전체' || s.category === factor) &&
          (rebalance === '전체' || s.rebalance === rebalance) &&
          s.sharpe >= minSharpe &&
          s.mdd >= opt.value
      ).length;
    }

    return { markets, factors, mdds };
  }, [strategies, search, market, factor, rebalance, minSharpe, maxMdd]);

  const rebalanceShortLabel = (opt: RebalanceOption) =>
    opt === '전체' ? '전체' : opt.replace(' 리밸런싱', '');

  const renderRadioRow = (
    key: string | number,
    label: string,
    active: boolean,
    count: number,
    onClick: () => void
  ) => (
    <button
      key={key}
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onClick}
      className={`group flex h-[32px] w-full items-center justify-between gap-2 rounded-[4px] px-2 text-left text-[12.5px] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3A4FD1]/60 ${
        active
          ? 'bg-[#11152B] font-medium text-[#F2F3F5]'
          : 'text-[#8A9099] hover:bg-white/[0.03] hover:text-[#E5E7EB]'
      }`}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <span
          aria-hidden="true"
          className={`h-3.5 w-3.5 shrink-0 rounded-full transition-all duration-150 ${
            active
              ? 'border-[4.5px] border-[#3A4FD1] bg-[#0B0C0F]'
              : 'border border-white/[0.2] bg-[#08090B] group-hover:border-white/[0.38]'
          }`}
        />
        <span className="truncate whitespace-nowrap">{label}</span>
      </span>
      <span
        className={`shrink-0 font-mono text-[11px] tabular-nums transition-colors ${
          active
            ? 'text-[#7B8FF5]'
            : count === 0
              ? 'text-[#4B525C]'
              : 'text-[#686E78] group-hover:text-[#A1A6AF]'
        }`}
      >
        {count}
      </span>
    </button>
  );

  const filterPanel = (
    <div className="space-y-5">
      <div className="flex items-center justify-between pb-1">
        <div className="flex items-center gap-2">
          <h2 className="font-mono text-[11px] font-semibold tracking-[0.04em] text-[#E5E7EB]">
            조건 필터
          </h2>
          {activeFilterCount > 0 && (
            <span className="font-mono text-[11px] font-semibold text-[#7B8FF5] tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </div>
        {hasActiveFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#7E848E] transition-colors hover:text-[#7B8FF5] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            초기화
          </button>
        )}
      </div>

      <div>
        <h3 className="font-mono text-[10.5px] font-medium tracking-[0.03em] text-[#7E848E]">
          시장 유니버스
        </h3>
        <div role="radiogroup" aria-label="시장 유니버스" className="mt-2 flex flex-col gap-0.5">
          {MARKET_OPTIONS.map((opt) =>
            renderRadioRow(
              opt,
              opt === 'KOSPI+KOSDAQ' ? 'KOSPI · KOSDAQ 통합' : opt,
              market === opt,
              facetCounts.markets[opt] ?? 0,
              () => setMarket(opt)
            )
          )}
        </div>
      </div>

      <div className="pt-2">
        <h3 className="font-mono text-[10.5px] font-medium tracking-[0.03em] text-[#7E848E]">
          팩터 유형
        </h3>
        <div role="radiogroup" aria-label="팩터 유형" className="mt-2 flex flex-col gap-0.5">
          {FACTOR_OPTIONS.map((opt) =>
            renderRadioRow(
              opt,
              opt,
              factor === opt,
              facetCounts.factors[opt] ?? 0,
              () => setFactor(opt)
            )
          )}
        </div>
      </div>

      <div className="pt-2">
        <h3 className="font-mono text-[10.5px] font-medium tracking-[0.03em] text-[#7E848E]">
          리밸런싱 주기
        </h3>
        <div
          role="radiogroup"
          aria-label="리밸런싱 주기"
          className="mt-2 grid grid-cols-4 gap-0.5 rounded-[4px] border border-white/[0.08] bg-[#08090B] p-0.5"
        >
          {REBALANCE_OPTIONS.map((opt) => {
            const active = rebalance === opt;
            return (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setRebalance(opt)}
                className={`h-7 rounded-[3px] font-mono text-[11.5px] whitespace-nowrap transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3A4FD1]/60 ${
                  active
                    ? 'bg-[#1B1E24] font-semibold text-white ring-1 ring-inset ring-white/30'
                    : 'text-[#8A9099] hover:bg-white/[0.03] hover:text-[#E5E7EB]'
                }`}
              >
                {rebalanceShortLabel(opt)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2">
        <h3 className="font-mono text-[10.5px] font-medium tracking-[0.03em] text-[#7E848E]">
          최소 샤프 지수
        </h3>
        <div
          role="radiogroup"
          aria-label="최소 샤프 지수"
          className="mt-2 grid grid-cols-2 gap-0.5 rounded-[4px] border border-white/[0.08] bg-[#08090B] p-0.5"
        >
          {SHARPE_OPTIONS.map((opt) => {
            const active = minSharpe === opt.value;
            return (
              <button
                key={opt.label}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setMinSharpe(opt.value)}
                className={`h-7 rounded-[3px] font-mono text-[11.5px] tabular-nums whitespace-nowrap transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3A4FD1]/60 ${
                  active
                    ? 'bg-[#1B1E24] font-semibold text-white ring-1 ring-inset ring-white/30'
                    : 'text-[#8A9099] hover:bg-white/[0.03] hover:text-[#E5E7EB]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2">
        <h3 className="font-mono text-[10.5px] font-medium tracking-[0.03em] text-[#7E848E]">
          최대 낙폭 (MDD) 기준
        </h3>
        <div role="radiogroup" aria-label="최대 낙폭 기준" className="mt-2 flex flex-col gap-0.5">
          {MDD_OPTIONS.map((opt) =>
            renderRadioRow(
              opt.label,
              opt.label,
              maxMdd === opt.value,
              facetCounts.mdds[opt.value] ?? 0,
              () => setMaxMdd(opt.value)
            )
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#08090B] text-[#F2F3F5]">
      {/* Terminal Header Band */}
      <div className="bg-[#0B0C0F]">
        <div className="mx-auto max-w-[1440px] px-4 py-7 md:px-6 md:py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 font-mono text-[11px] text-[#7E848E]">
                <button
                  type="button"
                  onClick={onGoHome}
                  className="transition-colors hover:text-[#7B8FF5] cursor-pointer"
                >
                  NullStock 2.0
                </button>
                <span aria-hidden="true">/</span>
                <span className="text-[#D1D5DB]">백테스트 결과 데이터</span>
              </div>
              <h1 className="mt-2.5 text-[clamp(1.65rem,2.6vw,2.2rem)] font-bold leading-[1.2] tracking-tight text-[#F2F3F5]">
                백테스트 결과 데이터
              </h1>
              <p className="mt-2 text-[14px] leading-[1.6] text-[#8A9099]">
                KOSPI·KOSDAQ 편향 통제 백테스트 데이터셋을 조건별로 탐색하고 최대 3개까지 나란히 비교하세요. 행을 클릭하면 상세 검증 리포트가 열립니다.
              </p>
            </div>

            <div className="flex flex-col gap-2 lg:items-end">
              <p className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#7B8FF5]">
                IMMEDIATE EXPORT · 4 FORMATS
              </p>
              <div className="flex flex-wrap items-center gap-2 font-mono text-[13px] font-semibold text-[#F2F3F5]">
                <span>CSV</span>
                <span className="text-[#4B525C]" aria-hidden="true">·</span>
                <span>Excel</span>
                <span className="text-[#4B525C]" aria-hidden="true">·</span>
                <span>JSON</span>
                <span className="text-[#4B525C]" aria-hidden="true">·</span>
                <span>Parquet</span>
              </div>
              <p className="text-[11.5px] text-[#7E848E]">
                시계열 수익률 · 월별 히트맵 · 체결 원장 포함
              </p>
            </div>
          </div>

          {/* Open hairline 4-column summary strip */}
          <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 lg:grid-cols-4">
            <div>
              <p className="font-mono text-[10px] tracking-[0.04em] text-[#7E848E]">TOTAL DATASETS</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="h-3.5 w-[2.5px] rounded-[1px] bg-[#3A4FD1]" aria-hidden="true" />
                <p className="font-mono text-[19px] font-semibold text-[#F2F3F5] tabular-nums">3,420+</p>
              </div>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.04em] text-[#7E848E]">MATCHED VIEW</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="h-3.5 w-[2.5px] rounded-[1px] bg-[#8A9099]" aria-hidden="true" />
                <p className="font-mono text-[19px] font-semibold text-[#F2F3F5] tabular-nums">
                  {filtered.length}건
                </p>
              </div>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.04em] text-[#7E848E]">AVG CAGR</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="h-3.5 w-[2.5px] rounded-[1px] bg-[#34D399]" aria-hidden="true" />
                <p className="font-mono text-[19px] font-semibold text-[#34D399] tabular-nums">
                  +{avgCagr}%
                </p>
              </div>
            </div>
            <div>
              <p className="font-mono text-[10px] tracking-[0.04em] text-[#7E848E]">AVG SHARPE</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="h-3.5 w-[2.5px] rounded-[1px] bg-[#9BA9F8]" aria-hidden="true" />
                <p className="font-mono text-[19px] font-semibold text-[#F2F3F5] tabular-nums">
                  {avgSharpe}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="mx-auto max-w-[1440px] px-4 py-6 md:px-6">
        {/* Search & Toolbar */}
        <div className="flex flex-col gap-3 pb-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 items-center gap-2.5">
            <label className="relative flex w-full max-w-md items-center">
              <Search
                className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#686E78]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="전략명, 영문명, 코드(NS-...), 팩터 태그 검색"
                className="h-8 w-full rounded-[4px] border border-white/[0.09] bg-[#08090B] pl-8 pr-8 text-[12.5px] text-[#F2F3F5] placeholder:text-[#686E78] focus:border-[#3A4FD1]/60 focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="검색어 지우기"
                  className="absolute right-2 text-[#7E848E] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>

            <button
              type="button"
              onClick={() => setMobileFilterOpen((prev) => !prev)}
              className="inline-flex h-8 items-center gap-1.5 rounded-[4px] border border-white/[0.1] bg-[#121418] px-3 text-[12px] font-medium text-[#D1D5DB] lg:hidden cursor-pointer whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              필터
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-[11.5px] text-[#7E848E] tabular-nums whitespace-nowrap">
              {filtered.length}개 전략 · 대표 큐레이션
            </span>

            <label className="sr-only" htmlFor="catalog-sort">
              정렬 기준
            </label>
            <select
              id="catalog-sort"
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="h-8 rounded-[4px] border border-white/[0.1] bg-[#08090B] pl-3 pr-9 text-[12px] text-[#E5E7EB] focus:border-[#3A4FD1]/60 focus:outline-none cursor-pointer"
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
              className="inline-flex h-8 items-center rounded-[4px] border border-white/[0.1] bg-[#08090B] p-0.5"
            >
              <button
                type="button"
                onClick={() => setLayout('table')}
                aria-label="테이블 뷰"
                aria-pressed={layout === 'table'}
                className={`inline-flex h-6.5 w-7 items-center justify-center rounded-[3px] transition-colors cursor-pointer ${
                  layout === 'table'
                    ? 'bg-[#1B1E24] text-white ring-1 ring-inset ring-white/30'
                    : 'text-[#8A9099] hover:text-white'
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setLayout('grid')}
                aria-label="카드 그리드 뷰"
                aria-pressed={layout === 'grid'}
                className={`inline-flex h-6.5 w-7 items-center justify-center rounded-[3px] transition-colors cursor-pointer ${
                  layout === 'grid'
                    ? 'bg-[#1B1E24] text-white ring-1 ring-inset ring-white/30'
                    : 'text-[#8A9099] hover:text-white'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Mobile filter collapsible */}
        {mobileFilterOpen && (
          <div className="py-5 lg:hidden">
            {filterPanel}
          </div>
        )}

        {/* Two-column workspace */}
        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-[232px_1fr]">
          {/* Open Left Filter Rail */}
          <aside aria-label="전략 필터" className="hidden lg:block">
            <div className="sticky top-6">
              {filterPanel}
              <div className="mt-6 pt-2">
                <p className="text-[12px] leading-[1.55] text-[#7E848E]">
                  원하는 조건 조합이 목록에 없나요?
                </p>
                <button
                  type="button"
                  onClick={() => onOpenRequest(search.trim() || undefined)}
                  className="mt-2 inline-flex items-center gap-1 text-[12px] font-semibold text-[#7B8FF5] transition-colors hover:text-[#9BA9F8] cursor-pointer"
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
              <div className="px-4 py-20 text-center">
                <h2 className="text-[17px] font-semibold text-[#F2F3F5]">
                  조건에 맞는 전략이 없습니다
                </h2>
                <p className="mx-auto mt-2 max-w-md text-[13.5px] leading-[1.6] text-[#8A9099]">
                  필터를 완화해 다시 탐색하거나, 현재 검색어 그대로 자동 백테스트 파이프라인에 신규 전략을 요청해 공개 데이터셋에 추가할 수 있습니다.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="h-9 rounded-[4px] border border-white/[0.12] bg-[#14171C] px-4 text-[13px] font-medium text-[#E5E7EB] hover:border-white/[0.26] cursor-pointer"
                  >
                    필터 초기화
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenRequest(search.trim() || undefined)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-[4px] bg-[#3A4FD1] px-4 text-[13px] font-semibold text-white hover:bg-[#4D62DF] cursor-pointer"
                  >
                    이 조건으로 전략 요청하기
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : layout === 'table' ? (
              <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-white/[0.08] font-mono text-[10.5px] tracking-[0.03em] text-[#7E848E]">
                        <th className="w-10 py-3 pr-2">
                          <span className="sr-only">비교 선택</span>
                        </th>
                        <th className="py-3 pr-4 font-medium">전략명 및 스펙</th>
                        <th className="py-3 px-3 text-center font-medium">6년 추이</th>
                        <th className="py-3 px-3 text-right font-medium">CAGR</th>
                        <th className="py-3 px-3 text-right font-medium">SHARPE</th>
                        <th className="py-3 px-3 text-right font-medium">MDD</th>
                        <th className="py-3 px-3 text-right font-medium">WIN</th>
                        <th className="py-3 px-3 text-right font-medium">DOWN</th>
                        <th className="py-3 pl-3 text-right font-medium">EXPORT</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-[13px]">
                      {filtered.map((item) => {
                        const checked = compareIds.includes(item.id);
                        return (
                          <tr
                            key={item.id}
                            onClick={() => onOpenStrategy(item)}
                            className={`group cursor-pointer transition-colors duration-150 ${
                              checked ? 'bg-[#3A4FD1]/[0.06]' : 'hover:bg-white/[0.025]'
                            }`}
                          >
                            <td
                              className="py-3.5 pr-2"
                              onClick={(e) => {
                                e.stopPropagation();
                              }}
                            >
                              <button
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                aria-label={`${item.name} 비교 선택`}
                                onClick={() => onToggleCompare(item)}
                                className={`flex h-4 w-4 items-center justify-center rounded-[3px] border transition-colors cursor-pointer ${
                                  checked
                                    ? 'border-[#3A4FD1] bg-[#3A4FD1] text-white'
                                    : 'border-[#3A3F48] bg-[#14171C] hover:border-[#3A4FD1]/70'
                                }`}
                              >
                                {checked && <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />}
                              </button>
                            </td>
                            <td className="py-3.5 pr-4">
                              <div className="font-semibold text-[#F2F3F5] group-hover:text-white">
                                {item.name}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11.5px] text-[#7E848E]">
                                <span className="font-mono tabular-nums text-[#A1A6AF]">{item.code}</span>
                                <span aria-hidden="true">·</span>
                                <span>{item.market}</span>
                                <span aria-hidden="true">·</span>
                                <span>{item.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>{item.rebalance}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono text-[10.5px] text-[#8A9099]">
                                  CSV/XLSX/JSON/Parquet
                                </span>
                              </div>
                            </td>
                            <td className="py-3.5 px-3">
                              <div className="flex justify-center">
                                <MiniSparkline data={item.equityCurve} />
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
                            <td className="py-3.5 px-3 text-right font-mono text-[#7E848E] tabular-nums whitespace-nowrap">
                              {item.downloads.toLocaleString('ko-KR')}
                            </td>
                            <td
                              className="py-3.5 pl-3 text-right"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center justify-end">
                                <FormatDownloadButton
                                  strategy={item}
                                  onNotify={onNotify}
                                  variant="solid"
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-10 gap-y-2 md:grid-cols-2">
                {filtered.map((item) => {
                  const checked = compareIds.includes(item.id);
                  return (
                    <article
                      key={item.id}
                      onClick={() => onOpenStrategy(item)}
                      className={`group flex cursor-pointer flex-col justify-between py-6 transition-colors duration-150 ${
                        checked ? 'bg-[#11152B]/60 px-3 -mx-3 rounded-[4px]' : ''
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-[#7E848E]">
                            <span className="text-[#7B8FF5] tabular-nums">{item.code}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.market}</span>
                            <span aria-hidden="true">·</span>
                            <span>{item.category}</span>
                          </div>
                          <MiniSparkline data={item.equityCurve} width={88} height={24} />
                        </div>

                        <h2 className="mt-2.5 text-[15.5px] font-semibold leading-snug text-[#F2F3F5] group-hover:text-white">
                          {item.name}
                        </h2>
                        <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.6] text-[#8A9099]">
                          {item.easySummary.headline}
                        </p>
                      </div>

                      <div className="mt-5">
                        <div className="grid grid-cols-3 gap-3 py-2 font-mono tabular-nums">
                          <div>
                            <p className="text-[10px] text-[#7E848E]">CAGR</p>
                            <p className="mt-0.5 text-[14.5px] font-semibold text-[#34D399]">
                              +{item.cagr.toFixed(1)}%
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#7E848E]">SHARPE</p>
                            <p className="mt-0.5 text-[14.5px] font-semibold text-[#F2F3F5]">
                              {item.sharpe.toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] text-[#7E848E]">MDD</p>
                            <p className="mt-0.5 text-[14.5px] font-semibold text-[#E05252]">
                              {item.mdd.toFixed(1)}%
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12px]">
                          <div className="flex items-center gap-4">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleCompare(item);
                              }}
                              className={`font-medium transition-colors cursor-pointer ${
                                checked ? 'text-[#7B8FF5]' : 'text-[#8A9099] hover:text-white'
                              }`}
                            >
                              {checked ? '비교함 담김 ✓' : '비교 담기'}
                            </button>
                            <span className="inline-flex items-center gap-0.5 text-[#8A9099] group-hover:text-[#F2F3F5]">
                              상세
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </div>

                          <FormatDownloadButton
                            strategy={item}
                            onNotify={onNotify}
                            variant="solid"
                            label="파일 다운로드"
                          />
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Bottom request prompt */}
            <div className="mt-14 flex flex-col justify-between gap-4 pt-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-[14px] font-semibold text-[#F2F3F5]">
                  목록에 없는 전략 조합이 필요하신가요?
                </p>
                <p className="mt-0.5 text-[12.5px] text-[#7E848E]">
                  한 번 요청하면 편향 통제 연산 후 모든 사용자가 쓸 수 있도록 공개되고 이메일로 알려드립니다.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenRequest(search.trim() || undefined)}
                className="inline-flex h-9 items-center gap-1.5 rounded-[4px] bg-[#3A4FD1] px-4 text-[12.5px] font-semibold text-white whitespace-nowrap shrink-0 hover:bg-[#4D62DF] cursor-pointer"
              >
                신규 전략 요청하기
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Sticky Comparison Bar */}
      {compareStrategies.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#3A4FD1]/30 bg-[#0B0C0F]/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-2.5 lg:pl-[76px]">
            <div className="flex flex-wrap items-center gap-3 text-[12px]">
              <span className="font-mono font-semibold text-[#7B8FF5] whitespace-nowrap">
                COMPARE ({compareStrategies.length}/3)
              </span>
              <span className="text-[#4B525C]" aria-hidden="true">|</span>
              {compareStrategies.map((s) => (
                <span key={s.id} className="inline-flex items-center gap-1.5 text-[#E5E7EB]">
                  <span className="max-w-[150px] truncate">{s.name}</span>
                  <button
                    type="button"
                    onClick={() => onToggleCompare(s)}
                    aria-label={`${s.name} 제거`}
                    className="text-[#7E848E] hover:text-white cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onClearCompare}
                className="text-[12px] text-[#8A9099] hover:text-white cursor-pointer"
              >
                비우기
              </button>
              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className="inline-flex h-8 items-center rounded-[4px] bg-[#3A4FD1] px-3.5 text-[12px] font-semibold text-white whitespace-nowrap hover:bg-[#4D62DF] cursor-pointer"
              >
                나란히 비교하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      <CompareModal
        open={compareOpen}
        strategies={compareStrategies}
        onClose={() => setCompareOpen(false)}
        onRemove={(id) => {
          const found = strategies.find((s) => s.id === id);
          if (found) onToggleCompare(found);
        }}
        onOpenDetail={(s) => onOpenStrategy(s)}
      />
    </div>
  );
}
