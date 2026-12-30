import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenRequest: () => void;
}

const NAV_LINKS = [
  { href: '#catalog', label: '카탈로그' },
  { href: '#disclosure', label: '결과 뷰어' },
  { href: '#pipeline', label: '자동 파이프라인' },
  { href: '#export', label: '데이터 내보내기' },
  { href: '#custom-lab', label: 'Custom Lab' },
];

export function Navbar({ onOpenRequest }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-200 ${
        scrolled || menuOpen
          ? 'bg-[#07080B]/92 backdrop-blur-md border-b border-white/[0.08]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
        <a
          href="#top"
          className="text-[17px] font-bold tracking-tight text-[#F4F5F8] whitespace-nowrap shrink-0"
        >
          NullStock 2.0
        </a>

        <nav
          aria-label="주요 메뉴"
          className="hidden md:flex items-center gap-7 text-[13.5px] font-medium text-[#A1AEC2]"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#F4F5F8]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenRequest}
            className="hidden sm:inline-flex items-center justify-center rounded-md bg-[#2563EB] px-4 py-2 text-[13px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#3B82F6] cursor-pointer"
          >
            전략 요청하기
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? '메뉴 닫기' : '메뉴 열기'}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/[0.1] text-[#F4F5F8] md:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-white/[0.08] bg-[#07080B] px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[44px] items-center text-[15px] font-medium text-[#CBD5E1] transition-colors hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenRequest();
              }}
              className="mt-3 flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#2563EB] px-4 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#3B82F6] cursor-pointer"
            >
              전략 요청하기
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
