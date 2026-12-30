import type { AppPage } from './Navbar';

interface FooterProps {
  onNavigatePage: (page: AppPage, sectionId?: string) => void;
}

export function Footer({ onNavigatePage }: FooterProps) {
  return (
    <footer className="bg-[#08090B] py-12">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <button
              type="button"
              onClick={() => onNavigatePage('home')}
              className="text-[15.5px] font-bold tracking-tight text-[#F2F3F5] cursor-pointer"
            >
              NullStock 2.0
            </button>
            <p className="mt-2 text-[13px] leading-[1.6] text-[#7E848E]">
              한국 주식(KOSPI·KOSDAQ) 정량 백테스트 결과 데이터 인프라 플랫폼. 서울 여의도 데이터 리서치 기준.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-12 gap-y-2.5 text-left text-[12.5px] text-[#8A9099]">
            <button type="button" onClick={() => onNavigatePage('catalog')} className="text-left transition-colors hover:text-[#7B8FF5] cursor-pointer">
              백테스트 결과 데이터
            </button>
            <button type="button" onClick={() => onNavigatePage('home', 'export')} className="text-left transition-colors hover:text-[#7B8FF5] cursor-pointer">
              다중 포맷 내보내기
            </button>
            <button type="button" onClick={() => onNavigatePage('home', 'disclosure')} className="text-left transition-colors hover:text-[#7B8FF5] cursor-pointer">
              Easy · Pro 뷰어
            </button>
            <button type="button" onClick={() => onNavigatePage('home', 'custom-lab')} className="text-left transition-colors hover:text-[#7B8FF5] cursor-pointer">
              Custom Lab
            </button>
            <button type="button" onClick={() => onNavigatePage('home', 'pipeline')} className="text-left transition-colors hover:text-[#7B8FF5] cursor-pointer">
              자동 요청 파이프라인
            </button>
            <a href="mailto:data@nullstock.io" className="transition-colors hover:text-[#7B8FF5]">
              data@nullstock.io
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 pt-2 text-[11.5px] text-[#686E78] md:flex-row md:items-center md:justify-between">
          <p>
            본 페이지의 시뮬레이션 및 백테스트 결과 데이터 수치는 과거 데이터 기반 예시이며 투자 자문이나 미래 수익을 보장하지 않습니다.
          </p>
          <p className="font-mono whitespace-nowrap shrink-0">© 2026 NullStock. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
