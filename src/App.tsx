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

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>('catalog');
  const [selectedStrategy, setSelectedStrategy] = useState<QuantStrategy>(STRATEGIES[3]); // 4-factor flagship
  const [viewMode, setViewMode] = useState<'easy' | 'pro'>('easy');
  const [activeFilter, setActiveFilter] = useState<CatalogFilter>('전체');
  const [searchQuery, setSearchQuery] = useState('');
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

  const handleSelectAndScroll = (strategy: QuantStrategy) => {
    setSelectedStrategy(strategy);
    setActivePage('home');
    window.setTimeout(() => {
      const el = document.getElementById('disclosure');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleJumpToExport = () => {
    const el = document.getElementById('export');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#07080B] text-[#F4F5F8]">
      <Navbar
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        onOpenRequest={() => openRequestModal()}
      />

      {activePage === 'catalog' ? (
        <main>
          <CatalogPage
            strategies={STRATEGIES}
            onGoHome={() => handleNavigatePage('home')}
            onOpenRequest={openRequestModal}
            onNotify={notify}
          />
        </main>
      ) : (
        <main>
          {/* Hero Section */}
          <section className="relative overflow-hidden pt-28 pb-16 md:pt-36 md:pb-20">
            <div className="pointer-events-none absolute inset-0">
              <img
                src="/src/assets/images/hero_quant_infrastructure_1798610040119.jpg"
                alt="서울 여의도 금융지구 야경"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#07080B]/75 via-[#07080B]/82 to-[#07080B]" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#07080B] via-[#07080B]/75 to-transparent" />
            </div>

            <div className="relative mx-auto max-w-[1200px] px-6">
              <div className="max-w-[740px]">
                <p className="text-[13.5px] font-medium text-[#60A5FA]">
                  KOSPI · KOSDAQ 정량 백테스트 데이터 인프라
                </p>

                <h1 className="mt-4 text-[clamp(2.2rem,4.3vw,3.7rem)] font-bold leading-[1.14] tracking-[-0.025em] text-[#F4F5F8]">
                  검증된 한국 주식 퀀트 데이터, 기다리지 않고 바로 꺼내 쓰세요.
                </h1>

                <p className="mt-6 max-w-[600px] text-[16.5px] leading-[1.7] text-[#A8B4C6]">
                  NullStock 2.0은 수천 개의 표준화 전략을 편향 통제 환경에서 사전 연산해 제공합니다. 카탈로그를 탐색해 성과를 한눈에 읽고 CSV, JSON, Excel, Parquet 포맷으로 즉시 내려받으세요.
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => handleNavigatePage('catalog')}
                    className="inline-flex h-12 items-center gap-2 rounded-md bg-[#2563EB] px-6 text-[14.5px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#3B82F6] cursor-pointer"
                  >
                    카탈로그 탐색하기
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openRequestModal()}
                    className="inline-flex h-12 items-center gap-1.5 text-[14.5px] font-medium text-[#CBD5E1] whitespace-nowrap shrink-0 transition-colors hover:text-white cursor-pointer"
                  >
                    없는 전략 자동 요청하기
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Full-width 4-column institutional proof strip */}
              <div className="mt-16 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/[0.12] pt-8 md:mt-20 lg:grid-cols-4">
                <div>
                  <p className="font-mono text-[26px] font-semibold tracking-tight text-[#F4F5F8] tabular-nums">
                    3,420+
                  </p>
                  <p className="mt-1.5 text-[13px] text-[#94A0B4]">
                    사전 연산 완료 전략 데이터셋 (2010–2025)
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[26px] font-semibold tracking-tight text-[#F4F5F8] tabular-nums">
                    2,640종목
                  </p>
                  <p className="mt-1.5 text-[13px] text-[#94A0B4]">
                    KOSPI·KOSDAQ 상장폐지 종목 포함 유니버스
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[26px] font-semibold tracking-tight text-[#F4F5F8] tabular-nums">
                    4종 포맷
                  </p>
                  <p className="mt-1.5 text-[13px] text-[#94A0B4]">
                    CSV · JSON · Excel · Parquet 즉시 내보내기
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[26px] font-semibold tracking-tight text-[#F4F5F8] tabular-nums">
                    평균 4분 20초
                  </p>
                  <p className="mt-1.5 text-[13px] text-[#94A0B4]">
                    신규 요청 자동 검증·연산 및 이메일 알림
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Catalog Preview */}
          <CatalogSection
            strategies={filteredPreviewStrategies}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedId={selectedStrategy.id}
            onSelectStrategy={handleSelectAndScroll}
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
          />

          {/* Automated Request Pipeline & Secondary Custom Lab */}
          <PipelineSection onOpenRequest={() => openRequestModal()} />

          {/* Multi-Format Export & Bias-Control Infrastructure */}
          <ExportSection strategy={selectedStrategy} onNotify={notify} />

          {/* Closing Conversion CTA */}
          <section className="border-t border-white/[0.08] py-24">
            <div className="mx-auto max-w-[1200px] px-6 text-center">
              <h2 className="mx-auto max-w-2xl text-[clamp(1.75rem,3vw,2.6rem)] font-bold leading-[1.2] tracking-tight text-[#F4F5F8]">
                백테스트를 기다리는 시간 대신, 전략 검증과 인사이트에 집중하세요
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-[15.5px] leading-[1.65] text-[#94A0B4]">
                리서치 팀, 퀀트 콘텐츠 제작자, AI 데이터 파이프라인 모두에게 표준화된 한국 주식 백테스트 결과를 제공합니다.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => openRequestModal()}
                  className="inline-flex h-12 items-center gap-2 rounded-md bg-[#2563EB] px-6 text-[14.5px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#3B82F6] cursor-pointer"
                >
                  전략 요청하기
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleNavigatePage('catalog')}
                  className="inline-flex h-12 items-center rounded-md border border-white/[0.14] px-6 text-[14.5px] font-medium text-[#E2E8F0] whitespace-nowrap shrink-0 transition-colors hover:border-white/[0.28] hover:text-white cursor-pointer"
                >
                  전체 카탈로그 열기
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      <Footer onNavigatePage={handleNavigatePage} />

      <RequestStrategyModal
        open={requestOpen}
        initialQuery={requestPrefill}
        onClose={() => setRequestOpen(false)}
        onSelectExisting={handleSelectAndScroll}
        onNotify={notify}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-50 rounded-md border border-white/[0.14] bg-[#121620] px-4 py-3 text-[13px] font-medium text-[#F4F5F8] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
