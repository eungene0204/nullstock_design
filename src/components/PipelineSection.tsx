import { ArrowRight } from 'lucide-react';

interface PipelineSectionProps {
  onOpenRequest: () => void;
}

const PIPELINE_STEPS = [
  {
    index: '01',
    title: '전략 조건 자동 검증',
    description:
      '요청하신 시장 범위(KOSPI·KOSDAQ), 팩터 정의, 리밸런싱 주기, 거래 비용 파라미터의 논리적 정합성과 최소 데이터 충족 여부를 즉시 확인합니다.',
  },
  {
    index: '02',
    title: '기존 데이터 중복 탐색',
    description:
      '이미 검증된 3,420+ 백테스트 결과 데이터와 핵심 규칙·유니버스 유사도를 대조해 동일한 전략이면 기다림 없이 기존 결과 링크를 바로 안내합니다.',
  },
  {
    index: '03',
    title: '편향 통제 백그라운드 연산',
    description:
      '중복이 없는 신규 전략은 백그라운드 분산 워커로 전달됩니다. 상장폐지 종목, 권리락, 공시 시차, 슬리피지를 반영해 평균 4분 내로 계산을 마칩니다.',
  },
  {
    index: '04',
    title: '공개 데이터셋 등록 및 이메일 알림',
    description:
      '연산과 워크포워드 검증이 끝난 데이터셋은 모든 사용자가 재사용할 수 있도록 공개 목록에 등록되며, 완료 즉시 이메일로 다운로드 링크를 발송합니다.',
  },
];

export function PipelineSection({ onOpenRequest }: PipelineSectionProps) {
  return (
    <section id="pipeline" className="bg-[#08090B] py-20 md:py-24">
      <div className="mx-auto max-w-[1280px] px-5 md:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          {/* Editorial visual */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-7">
            <div>
              <p className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#7B8FF5]">
                AUTO REQUEST PIPELINE
              </p>
              <h2 className="mt-2.5 text-[clamp(1.6rem,2.6vw,2.2rem)] font-bold leading-[1.2] tracking-tight text-[#F2F3F5]">
                찾는 전략이 없다면 한 번만 요청하세요
              </h2>
              <p className="mt-3 text-[14.5px] leading-[1.65] text-[#8A9099]">
                요청된 전략은 검증부터 연산, 공개 데이터셋 등록, 완료 알림까지 전 과정이 자동으로 처리되어 플랫폼의 데이터 자산으로 계속 축적됩니다.
              </p>
            </div>

            <div className="relative overflow-hidden rounded-[4px] bg-[#0B0C0F] aspect-[4/3]">
              <img
                src="/src/assets/images/research_desk_editorial_1798610040237.jpg"
                alt="NullStock 정량 리서치 환경"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover grayscale contrast-110 opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08090B]/90 via-[#08090B]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <p className="text-[12px] text-[#D1D5DB]">
                  한 번 계산된 전략은 다시 돌리지 않고 모두의 표준 데이터셋이 됩니다.
                </p>
              </div>
            </div>
          </div>

          {/* 4-step open sequence */}
          <div className="lg:col-span-7 flex flex-col justify-between lg:pl-6">
            <div className="space-y-1">
              {PIPELINE_STEPS.map((step) => (
                <div
                  key={step.index}
                  className="grid grid-cols-1 gap-2 py-5 sm:grid-cols-[44px_1fr] sm:gap-3"
                >
                  <span className="font-mono text-[12.5px] font-semibold text-white tabular-nums">
                    {step.index}
                  </span>
                  <div>
                    <h3 className="text-[15.5px] font-semibold tracking-tight text-[#F2F3F5]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#8A9099]">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[12.5px] text-[#7E848E]">
                검증 및 중복 확인 흐름을 직접 시뮬레이션해 볼 수 있습니다.
              </p>
              <button
                type="button"
                onClick={onOpenRequest}
                className="inline-flex h-9 items-center gap-2 rounded-[4px] bg-[#3A4FD1] px-4 text-[12.5px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#4D62DF] cursor-pointer"
              >
                전략 요청 파이프라인 체험
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Secondary Custom Lab note */}
        <div
          id="custom-lab"
          className="mt-16 flex flex-col justify-between gap-5 pt-4 md:flex-row md:items-center"
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.04em] text-[#8A9099]">
              CUSTOM LAB · 보조 기능
            </p>
            <h3 className="mt-1.5 text-[18px] font-semibold tracking-tight text-[#F2F3F5]">
              특수한 매매 규칙이 필요한 경우, 기존 노코드 백테스트 빌더를 그대로 사용하세요
            </h3>
            <p className="mt-1.5 text-[13.5px] leading-[1.65] text-[#8A9099]">
              공개 데이터셋으로 풀기 어려운 비공개 조건식, 개별 종목군 필터, 세부 비중 제약은 보조 메뉴인 Custom Lab에서 코드 작성 없이 직접 실험할 수 있습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRequest}
            className="inline-flex h-9 items-center justify-center rounded-[4px] border border-white/[0.12] bg-[#14171C] px-4 text-[12.5px] font-medium text-[#E5E7EB] whitespace-nowrap shrink-0 transition-colors hover:border-[#3A4FD1]/55 hover:text-[#7B8FF5] cursor-pointer"
          >
            Custom Lab 조건 요청
          </button>
        </div>
      </div>
    </section>
  );
}
