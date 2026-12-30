export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#07080B] py-14">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <a href="#top" className="text-[17px] font-bold tracking-tight text-[#F4F5F8]">
              NullStock 2.0
            </a>
            <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#7E8CA1]">
              한국 주식(KOSPI·KOSDAQ) 정량 백테스트 결과 데이터 인프라 플랫폼. 서울 여의도 데이터 리서치 기준.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-14 gap-y-3 text-[13px] text-[#8C99AE]">
            <a href="#catalog" className="transition-colors hover:text-[#F4F5F8]">전략 카탈로그</a>
            <a href="#export" className="transition-colors hover:text-[#F4F5F8]">다중 포맷 내보내기</a>
            <a href="#disclosure" className="transition-colors hover:text-[#F4F5F8]">Easy · Pro 뷰어</a>
            <a href="#custom-lab" className="transition-colors hover:text-[#F4F5F8]">Custom Lab</a>
            <a href="#pipeline" className="transition-colors hover:text-[#F4F5F8]">자동 요청 파이프라인</a>
            <a href="mailto:data@nullstock.io" className="transition-colors hover:text-[#F4F5F8]">
              data@nullstock.io
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.07] pt-6 text-[12px] text-[#64748B] md:flex-row md:items-center md:justify-between">
          <p>
            본 페이지의 시뮬레이션 및 카탈로그 수치는 과거 데이터 기반 예시이며 투자 자문이나 미래 수익을 보장하지 않습니다.
          </p>
          <p className="whitespace-nowrap shrink-0">© 2026 NullStock. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
