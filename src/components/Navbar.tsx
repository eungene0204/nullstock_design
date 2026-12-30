import { useState } from 'react';
import {
  Activity,
  BarChart3,
  ChevronsLeft,
  ChevronsRight,
  Download,
  GitBranch,
  Home,
  LayoutGrid,
  Menu,
  SlidersHorizontal,
  X,
} from 'lucide-react';

export type AppPage = 'home' | 'catalog' | 'detail';

interface NavbarProps {
  activePage: AppPage;
  activeSection?: string;
  expanded: boolean;
  onToggleExpand: () => void;
  onNavigatePage: (page: AppPage, sectionId?: string) => void;
  onOpenRequest: () => void;
}

const RAIL_ITEMS: {
  key: string;
  label: string;
  shortLabel: string;
  page: AppPage;
  sectionId?: string;
  icon: typeof Home;
}[] = [
  { key: 'home', label: '홈', shortLabel: '홈', page: 'home', icon: Home },
  {
    key: 'catalog',
    label: '백테스트 결과 데이터',
    shortLabel: '결과 데이터',
    page: 'catalog',
    icon: LayoutGrid,
  },
  {
    key: 'why-backtest',
    label: '왜 백테스트인가',
    shortLabel: '검증 이유',
    page: 'home',
    sectionId: 'why-backtest',
    icon: Activity,
  },
  {
    key: 'disclosure',
    label: '결과 뷰어',
    shortLabel: '결과 뷰어',
    page: 'home',
    sectionId: 'disclosure',
    icon: BarChart3,
  },
  {
    key: 'pipeline',
    label: '자동 파이프라인',
    shortLabel: '파이프라인',
    page: 'home',
    sectionId: 'pipeline',
    icon: GitBranch,
  },
  {
    key: 'export',
    label: '데이터 내보내기',
    shortLabel: '내보내기',
    page: 'home',
    sectionId: 'export',
    icon: Download,
  },
  {
    key: 'custom-lab',
    label: 'Custom Lab',
    shortLabel: 'Custom Lab',
    page: 'home',
    sectionId: 'custom-lab',
    icon: SlidersHorizontal,
  },
];

export function Navbar({
  activePage,
  activeSection,
  expanded,
  onToggleExpand,
  onNavigatePage,
  onOpenRequest,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLink = (page: AppPage, sectionId?: string) => {
    setMenuOpen(false);
    onNavigatePage(page, sectionId);
  };

  const isItemActive = (item: (typeof RAIL_ITEMS)[number]) => {
    if (item.key === 'catalog') return activePage === 'catalog' || activePage === 'detail';
    if (item.key === 'home') return activePage === 'home' && !activeSection;
    return activePage === 'home' && activeSection === item.sectionId;
  };

  return (
    <>
      {/* Desktop Left Vertical Side Rail */}
      <aside
        aria-label="사이드 내비게이션"
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-white/[0.08] bg-[#0B0C0F] transition-[width] duration-200 lg:flex ${
          expanded ? 'w-[220px]' : 'w-[56px]'
        }`}
      >
        {/* Brand mark */}
        <div className="flex h-12 shrink-0 items-center border-b border-white/[0.08] px-3">
          <button
            type="button"
            onClick={() => handleLink('home')}
            className="flex min-w-0 items-center gap-2.5 text-left cursor-pointer"
            title="NullStock 2.0 홈"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] border border-white/25 bg-[#17191E] font-mono text-[13px] font-semibold text-white">
              N
            </span>
            {expanded && (
              <span className="truncate text-[14px] font-bold tracking-tight text-[#F2F3F5] whitespace-nowrap">
                NullStock 2.0
              </span>
            )}
          </button>
        </div>

        {/* Collapse / Expand toggle */}
        <div className="flex h-9 shrink-0 items-center border-b border-white/[0.06] px-2.5">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? '사이드 메뉴 접기' : '사이드 메뉴 펼치기'}
            className={`flex h-6 items-center gap-2 rounded-[4px] text-[#7E848E] transition-colors hover:bg-white/[0.05] hover:text-[#F2F3F5] cursor-pointer ${
              expanded ? 'w-full px-1.5 text-[11.5px] font-mono' : 'mx-auto w-7 justify-center'
            }`}
          >
            {expanded ? (
              <>
                <ChevronsLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">메뉴 접기</span>
              </>
            ) : (
              <ChevronsRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 py-3">
          {RAIL_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            return (
              <button
                key={item.key}
                type="button"
                title={item.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => handleLink(item.page, item.sectionId)}
                className={`group flex h-9 items-center rounded-[5px] border transition-colors duration-150 cursor-pointer ${
                  expanded ? 'gap-2.5 px-2.5 text-left' : 'justify-center px-0'
                } ${
                  active
                    ? 'border-white/70 bg-[#17191E] text-white'
                    : 'border-transparent text-[#8A9099] hover:bg-white/[0.04] hover:text-[#F2F3F5]'
                }`}
              >
                <Icon className="h-[17px] w-[17px] shrink-0" aria-hidden="true" />
                {expanded && (
                  <span
                    className={`truncate text-[12.5px] font-medium whitespace-nowrap ${
                      active ? 'text-[#F2F3F5]' : 'text-[#A1A6AF] group-hover:text-[#F2F3F5]'
                    }`}
                  >
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom quick dataset link */}
        <div className="shrink-0 border-t border-white/[0.08] p-2">
          <button
            type="button"
            title="백테스트 결과 데이터 열기"
            onClick={() => handleLink('catalog')}
            className={`flex h-9 w-full items-center rounded-[5px] border border-white/20 bg-[#17191E] text-white transition-colors hover:border-white/45 hover:bg-[#22252D] cursor-pointer ${
              expanded ? 'justify-center gap-2 px-3 text-[12px] font-semibold' : 'justify-center'
            }`}
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            {expanded && <span className="truncate whitespace-nowrap">데이터 내려받기</span>}
          </button>
        </div>
      </aside>

      {/* Mobile-only compact header for drawer trigger */}
      <header className="fixed inset-x-0 top-0 z-30 h-12 border-b border-white/[0.08] bg-[#0B0C0F]/95 backdrop-blur-md lg:hidden">
        <div className="flex h-full items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={menuOpen}
              className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-white/[0.1] text-[#F2F3F5] cursor-pointer"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => handleLink('home')}
              className="text-[14px] font-bold tracking-tight text-[#F2F3F5] whitespace-nowrap cursor-pointer"
            >
              NullStock 2.0
            </button>
          </div>
          <button
            type="button"
            onClick={onOpenRequest}
            className="inline-flex h-8 items-center justify-center rounded-[4px] bg-[#3A4FD1] px-3 text-[12px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#4D62DF] cursor-pointer"
          >
            전략 요청하기
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#050608]/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMenuOpen(false)}
        >
          <aside
            className="flex h-full w-[260px] flex-col border-r border-white/[0.1] bg-[#0B0C0F]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-12 items-center justify-between border-b border-white/[0.08] px-4">
              <span className="text-[14px] font-bold text-[#F2F3F5]">NullStock 2.0</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="메뉴 닫기"
                className="flex h-8 w-8 items-center justify-center rounded-[4px] text-[#8A9099] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex flex-1 flex-col gap-1 p-3">
              {RAIL_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item);
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleLink(item.page, item.sectionId)}
                    className={`flex min-h-[42px] items-center gap-3 rounded-[4px] border px-3 text-left text-[13.5px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'border-white/60 bg-[#17191E] text-white'
                        : 'border-transparent text-[#A1A6AF] hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className={active ? 'text-[#F2F3F5]' : ''}>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="border-t border-white/[0.08] p-3">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenRequest();
                }}
                className="flex min-h-[42px] w-full items-center justify-center rounded-[4px] bg-[#3A4FD1] px-4 text-[13.5px] font-semibold text-white hover:bg-[#4D62DF] cursor-pointer"
              >
                전략 요청하기
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
