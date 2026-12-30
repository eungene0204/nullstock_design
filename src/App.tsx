import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { STRATEGIES, type CatalogFilter, type QuantStrategy } from './data/strategies';
import { Navbar, type AppPage } from './components/Navbar';
import { CatalogSection } from './components/CatalogSection';
import { ResultViewerSection } from './components/ResultViewerSection';
import { PipelineSection } from './components/PipelineSection';
import { ExportSection } from './components/ExportSection';
import { RequestStrategyModal } from './components/RequestStrategyModal';
import { Footer } from './components/Footer';
import { CatalogPage } from './pages/CatalogPage';
import { StrategyDetailPage } from './pages/StrategyDetailPage';
import { WhyBacktestSection } from './components/WhyBacktestSection';

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('home');
  const [activeSection, setActiveSection] = useState<string | undefined>(undefined);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [selectedStrategy, setSelectedStrategy] = useState<QuantStrategy>(STRATEGIES[3]); // 4-factor flagship
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'easy' | 'pro'>('easy');
  const [activeFilter, setActiveFilter] = useState<CatalogFilter>('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [catalogSearchSeed, setCatalogSearchSeed] = useState('');
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestPrefill, setRequestPrefill] = useState<string | undefined>(undefined);
  const [toast, setToast] = useState<string | null>(null);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3200);
  };

  const openRequestModal = (prefill?: string) => {
    setRequestPrefill(prefill);
    setRequestOpen(true);
  };

  const handleNavigatePage = (page: AppPage, sectionId?: string) => {
    setActivePage(page);
    setActiveSection(sectionId);
    if (sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const filteredPreviewStrategies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STRATEGIES.slice(0, 6).filter((item) => {
      const matchesFilter =
        activeFilter === '전체' ||
        item.market === activeFilter ||
        (activeFilter === 'KOSPI' && item.market === 'KOSPI+KOSDAQ') ||
        (activeFilter === 'KOSDAQ' && item.market === 'KOSPI+KOSDAQ') ||
        item.category === activeFilter;

      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.englishName.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, searchQuery]);

  const handleToggleCompare = (strategy: QuantStrategy) => {
    setCompareIds((prev) => {
      if (prev.includes(strategy.id)) {
        return prev.filter((id) => id !== strategy.id);
      }
      if (prev.length >= 3) {
        notify('동시 비교는 최대 3개 전략까지 선택할 수 있습니다.');
        return prev;
      }
      return [...prev, strategy.id];
    });
  };

  const handleOpenDetailPage = (strategy: QuantStrategy) => {
    setSelectedStrategy(strategy);
    setActivePage('detail');
    setActiveSection(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToExport = () => {
    const el = document.getElementById('export');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#08090B] text-[#F2F3F5]">
      <Navbar
        activePage={activePage}
        activeSection={activeSection}
        expanded={sidebarExpanded}
        onToggleExpand={() => setSidebarExpanded((prev) => !prev)}
        onNavigatePage={handleNavigatePage}
        onOpenRequest={() => openRequestModal()}
      />

      <div
        className={`pt-12 lg:pt-0 transition-[padding] duration-200 ${
          sidebarExpanded ? 'lg:pl-[220px]' : 'lg:pl-[56px]'
        }`}
      >
        {activePage === 'detail' ? (
          <main>
            <StrategyDetailPage
              strategy={selectedStrategy}
              allStrategies={STRATEGIES}
              onBackToCatalog={() => handleNavigatePage('catalog')}
              onSelectStrategy={handleOpenDetailPage}
              onNotify={notify}
              isCompared={compareIds.includes(selectedStrategy.id)}
              onToggleCompare={handleToggleCompare}
            />
          </main>
        ) : activePage === 'catalog' ? (
          <main>
            <CatalogPage
              strategies={STRATEGIES}
              initialSearch={catalogSearchSeed}
              compareIds={compareIds}
              onToggleCompare={handleToggleCompare}
              onClearCompare={() => setCompareIds([])}
              onOpenStrategy={handleOpenDetailPage}
              onGoHome={() => handleNavigatePage('home')}
              onOpenRequest={openRequestModal}
              onNotify={notify}
            />
          </main>
        ) : (
          <main>
            {/* Hero Section */}
            <section className="relative overflow-hidden py-16 md:py-24">
              <div className="pointer-events-none absolute inset-0">
                <img
                  src="/src/assets/images/hero_quant_infrastructure_1798610040119.jpg"
                  alt="서울 여의도 금융지구 야경"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center opacity-35 grayscale contrast-110"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#08090B]/80 via-[#08090B]/88 to-[#08090B]" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#08090B] via-[#08090B]/85 to-transparent" />
              </div>

              <div className="relative mx-auto max-w-[1280px] px-5 md:px-8">
                <div className="max-w-[980px]">
                  <h1 className="text-[clamp(1.7rem,3.6vw,3.15rem)] font-bold leading-[1.22] tracking-[-0.025em] text-[#F2F3F5] break-keep">
                    검증된 수천 개의 백테스트 결과 데이터,
                    <br />
                    즉시 다운로드·활용하세요.
                  </h1>

                  <p className="mt-5 max-w-[620px] text-[15.5px] leading-[1.7] text-[#A1A6AF]">
                    NullStock 2.0은 수천 개의 표준화 전략을 편향 통제 환경에서 미리 백테스트해 제공합니다. 백테스트 결과 데이터를 둘러보고 성과를 한눈에 확인한 뒤 CSV, JSON, Excel, Parquet 파일로 즉시 내려받으세요.
                  </p>

                  <div className="mt-8 flex flex-wrap items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => handleNavigatePage('catalog')}
                      className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-[#3A4FD1] px-5 text-[14px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#4D62DF] cursor-pointer"
                    >
                      백테스트 결과 데이터 둘러보기
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openRequestModal()}
                      className="inline-flex h-11 items-center gap-1.5 rounded-[4px] border border-white/[0.12] bg-[#0F1114] px-5 text-[14px] font-medium text-[#D1D5DB] whitespace-nowrap shrink-0 transition-colors hover:border-[#3A4FD1]/55 hover:text-[#7B8FF5] cursor-pointer"
                    >
                      없는 전략 자동 요청하기
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Seamless 4-column terminal KPI strip */}
                <div className="mt-14 grid grid-cols-2 gap-x-6 gap-y-6 pt-2 lg:grid-cols-4">
                  {[
                    {
                      kicker: 'DATASETS · 2010–2025',
                      value: '3,420+',
                      sub: '백테스트 결과 데이터셋',
                      bar: 'bg-[#3A4FD1]',
                    },
                    {
                      kicker: 'UNIVERSE · SURVIVORSHIP-FREE',
                      value: '2,640종목',
                      sub: 'KOSPI·KOSDAQ 상장폐지 포함',
                      bar: 'bg-[#34D399]',
                    },
                    {
                      kicker: 'EXPORT FORMATS',
                      value: '4종 포맷',
                      sub: 'CSV · JSON · Excel · Parquet',
                      bar: 'bg-[#9BA9F8]',
                    },
                    {
                      kicker: 'AUTO PIPELINE SLA',
                      value: '평균 4분 20초',
                      sub: '신규 요청 검증·연산·이메일 알림',
                      bar: 'bg-[#8A9099]',
                    },
                  ].map((item) => (
                    <div key={item.kicker}>
                      <p className="font-mono text-[10.5px] tracking-[0.04em] text-[#7E848E]">
                        {item.kicker}
                      </p>
                      <div className="mt-2 flex items-center gap-2.5">
                        <span className={`h-4 w-[2.5px] shrink-0 rounded-[1px] ${item.bar}`} aria-hidden="true" />
                        <p className="font-mono text-[22px] font-semibold tracking-tight text-[#F2F3F5] tabular-nums">
                          {item.value}
                        </p>
                      </div>
                      <p className="mt-1.5 text-[12px] text-[#8A9099]">{item.sub}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Why Backtesting Matters */}
            <WhyBacktestSection
              onScrollToCatalog={() => {
                const el = document.getElementById('catalog');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />

            {/* Interactive Catalog Preview */}
            <CatalogSection
              strategies={filteredPreviewStrategies}
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              selectedId={selectedStrategy.id}
              onSelectStrategy={handleOpenDetailPage}
              onOpenFullCatalog={() => handleNavigatePage('catalog')}
            />

            {/* Two-Tier Result Viewer (Easy View / Pro View) */}
            <ResultViewerSection
              strategies={STRATEGIES}
              strategy={selectedStrategy}
              onSelectStrategy={setSelectedStrategy}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onJumpToExport={handleJumpToExport}
              onOpenFullPage={handleOpenDetailPage}
            />

            {/* Automated Request Pipeline & Secondary Custom Lab */}
            <PipelineSection onOpenRequest={() => openRequestModal()} />

            {/* Multi-Format Export & Bias-Control Infrastructure */}
            <ExportSection strategy={selectedStrategy} onNotify={notify} />

            {/* Closing Conversion CTA */}
            <section className="bg-[#0B0C0F] py-20">
              <div className="mx-auto max-w-[1280px] px-5 text-center md:px-8">
                <h2 className="mx-auto max-w-2xl text-[clamp(1.65rem,2.8vw,2.4rem)] font-bold leading-[1.2] tracking-tight text-[#F2F3F5]">
                  백테스트를 기다리는 시간 대신, 전략 검증과 인사이트에 집중하세요
                </h2>
                <p className="mx-auto mt-3.5 max-w-xl text-[14.5px] leading-[1.65] text-[#8A9099]">
                  리서치 팀, 퀀트 콘텐츠 제작자, AI 데이터 파이프라인 모두에게 표준화된 한국 주식 백테스트 결과를 제공합니다.
                </p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => openRequestModal()}
                    className="inline-flex h-11 items-center gap-2 rounded-[4px] bg-[#3A4FD1] px-6 text-[14px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#4D62DF] cursor-pointer"
                  >
                    전략 요청하기
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigatePage('catalog')}
                    className="inline-flex h-11 items-center rounded-[4px] border border-white/[0.12] bg-[#0F1114] px-6 text-[14px] font-medium text-[#D1D5DB] whitespace-nowrap shrink-0 transition-colors hover:border-[#3A4FD1]/55 hover:text-[#7B8FF5] cursor-pointer"
                  >
                    전체 백테스트 결과 데이터 열기
                  </button>
                </div>
              </div>
            </section>
          </main>
        )}

        <Footer onNavigatePage={handleNavigatePage} />
      </div>

      <RequestStrategyModal
        open={requestOpen}
        initialQuery={requestPrefill}
        onClose={() => setRequestOpen(false)}
        onSelectExisting={handleOpenDetailPage}
        onNotify={notify}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 rounded-[4px] border border-[#3A4FD1]/35 bg-[#121418] px-4 py-3 text-[12.5px] font-medium text-[#F2F3F5] shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
