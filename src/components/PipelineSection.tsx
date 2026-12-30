import { ArrowRight } from 'lucide-react';

interface PipelineSectionProps {
  onOpenRequest: () => void;
}

const PIPELINE_STEPS = [
  {
    index: '01.',
    title: '전략 조건 자동 검증',
    description:
      '요청하신 시장 범위(KOSPI·KOSDAQ), 팩터 정의, 리밸런싱 주기, 거래 비용 파라미터의 논리적 정합성과 최소 데이터 충족 여부를 즉시 확인합니다.',
  },
  {
    index: '02.',
    title: '카탈로그 중복 탐색',
    description:
      '기존 3,420+ 사전 연산 전략과 핵심 규칙·유니버스 유사도를 대조해 이미 존재하는 전략이면 기다림 없이 기존 결과 링크를 바로 안내합니다.',
  },
  {
    index: '03.',
    title: '편향 통제 백그라운드 연산',
    description:
      '중복이 없는 신규 전략은 백그라운드 분산 워커로 전달됩니다. 상장폐지 종목, 권리락, 공시 시차, 슬리피지를 반영해 평균 4분 내로 계산을 마칩니다.',
  },
  {
    index: '04.',
    title: '공용 카탈로그 배포 및 이메일 알림',
    description:
      '연산과 워크포워드 검증이 끝난 데이터셋은 모든 사용자가 재사용할 수 있도록 공용 카탈로그에 등록되며, 완료 즉시 이메일로 다운로드 링크를 발송합니다.',
  },
];

export function PipelineSection({ onOpenRequest }: PipelineSectionProps) {
  return (
    <section id="pipeline" className="border-t border-white/[0.07] py-24 md:py-28">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          {/* Editorial visual */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="text-[13px] font-medium text-[#60A5FA]">자동 요청 파이프라인</p>
              <h2 className="mt-2.5 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.2] tracking-tight text-[#F4F5F8]">
                찾는 전략이 없다면 한 번만 요청하세요
              </h2>
              <p className="mt-3 text-[15.5px] leading-[1.65] text-[#94A0B4]">
                요청된 전략은 검증부터 연산, 공용 카탈로그 게시, 완료 알림까지 전 과정이 자동으로 처리되어 플랫폼의 데이터 자산으로 계속 축적됩니다.
              </p>
            </div>

            <div className="relative mt-8 overflow-hidden rounded-lg border border-white/[0.08] bg-[#0D1016] aspect-[4/3]">
              <img
                src="/src/assets/images/research_desk_editorial_1798610040237.jpg"
                alt="NullStock 정량 리서치 환경"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07080B]/85 via-[#07080B]/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <p className="text-[12px] text-[#CBD5E1]">
                  한 번 계산된 전략은 다시 돌리지 않고 모두의 표준 데이터셋이 됩니다.
                </p>
              </div>
            </div>
          </div>

          {/* 4-step editorial sequence */}
          <div className="lg:col-span-7 flex flex-col justify-between lg:pl-6">
            <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {PIPELINE_STEPS.map((step) => (
                <div key={step.index} className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-[56px_1fr] sm:gap-4">
                  <span className="font-mono text-[14px] font-medium text-[#60A5FA] tabular-nums">
                    {step.index}
                  </span>
                  <div>
                    <h3 className="text-[17px] font-semibold tracking-tight text-[#F4F5F8]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.68] text-[#94A0B4]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[13.5px] text-[#7E8CA1]">
                검증 및 중복 확인 흐름을 직접 시뮬레이션해 볼 수 있습니다.
              </p>
              <button
                type="button"
                onClick={onOpenRequest}
                className="inline-flex items-center gap-2 rounded-md bg-[#2563EB] px-5 py-2.5 text-[13.5px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#3B82F6] cursor-pointer"
              >
                전략 요청 파이프라인 체험
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Custom Lab note */}
        <div
          id="custom-lab"
          className="mt-20 flex flex-col justify-between gap-6 border-t border-white/[0.08] pt-12 md:flex-row md:items-center"
        >
          <div className="max-w-2xl">
            <p className="text-[12.5px] font-medium text-[#8C99AE]">보조 기능 · Custom Lab</p>
            <h3 className="mt-1.5 text-[20px] font-semibold tracking-tight text-[#F4F5F8]">
              특수한 매매 규칙이 필요한 경우, 기존 노코드 백테스트 빌더를 그대로 사용하세요
            </h3>
            <p className="mt-2 text-[14.5px] leading-[1.65] text-[#94A0B4]">
              공용 카탈로그로 풀기 어려운 비공개 조건식, 개별 종목군 필터, 세부 비중 제약은 보조 메뉴인 Custom Lab에서 코드 작성 없이 직접 실험할 수 있습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRequest}
            className="inline-flex h-10 items-center justify-center rounded-md border border-white/[0.14] px-5 text-[13.5px] font-medium text-[#E2E8F0] whitespace-nowrap shrink-0 transition-colors hover:border-white/[0.28] hover:text-white cursor-pointer"
          >
            Custom Lab 조건 요청
          </button>
        </div>
      </div>
    </section>
  );
}
